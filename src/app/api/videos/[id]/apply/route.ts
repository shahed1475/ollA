import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { promises as fs } from "node:fs";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getR2Client } from "@/lib/r2";

export const runtime = "nodejs";

async function runFfmpeg(
  inputPath: string,
  outputPath: string,
  startSeconds: number,
  durationSeconds: number
) {
  await fs.mkdir(path.dirname(outputPath), { recursive: true });

  return new Promise<void>((resolve, reject) => {
    const ffmpeg = spawn(
      "ffmpeg",
      [
        "-y",
        "-ss",
        String(startSeconds),
        "-t",
        String(durationSeconds),
        "-i",
        inputPath,
        "-c",
        "copy",
        outputPath,
      ],
      { stdio: "ignore" }
    );

    ffmpeg.on("error", reject);
    ffmpeg.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error("FFmpeg failed."));
    });
  });
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;

  if (!email) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const editId =
    body && typeof body.editId === "string" ? body.editId : null;

  const video = await prisma.video.findFirst({
    where: {
      id: params.id,
      project: { user: { email } },
    },
    select: { id: true, projectId: true, sourceUrl: true, r2Key: true },
  });

  if (!video) {
    return NextResponse.json({ error: "Video not found." }, { status: 404 });
  }

  const edit = await prisma.editAction.findFirst({
    where: {
      id: editId ?? undefined,
      videoId: video.id,
      type: "TRIM",
      status: "QUEUED",
    },
    orderBy: { createdAt: "desc" },
  });

  if (!edit) {
    return NextResponse.json(
      { error: "No queued trim edits found." },
      { status: 400 }
    );
  }

  const durationSeconds = edit.endSeconds - edit.startSeconds;
  if (durationSeconds <= 0) {
    await prisma.editAction.update({
      where: { id: edit.id },
      data: { status: "FAILED" },
    });
    return NextResponse.json(
      { error: "Invalid trim range." },
      { status: 400 }
    );
  }

  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) {
    return NextResponse.json(
      { error: "Missing R2_BUCKET_NAME configuration." },
      { status: 500 }
    );
  }

  const publicBase = process.env.R2_PUBLIC_BASE_URL || process.env.R2_ENDPOINT;
  if (!publicBase) {
    return NextResponse.json(
      { error: "Missing R2_PUBLIC_BASE_URL configuration." },
      { status: 500 }
    );
  }

  const client = getR2Client();
  const inputPath = path.join(tmpdir(), `promptos-input-${video.id}.mp4`);
  const outputPath = path.join(tmpdir(), `promptos-output-${edit.id}.mp4`);
  const outputKey = `renders/${video.projectId}/${video.id}-${edit.id}.mp4`;

  try {
    let inputUrl = video.sourceUrl;
    if (video.r2Key) {
      inputUrl = await getSignedUrl(
        client,
        new GetObjectCommand({ Bucket: bucket, Key: video.r2Key }),
        { expiresIn: 60 * 10 }
      );
    }

    const response = await fetch(inputUrl);
    if (!response.ok) {
      throw new Error("Failed to download source video.");
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    await fs.writeFile(inputPath, buffer);

    await runFfmpeg(inputPath, outputPath, edit.startSeconds, durationSeconds);

    const outputBuffer = await fs.readFile(outputPath);
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: outputKey,
        Body: outputBuffer,
        ContentType: "video/mp4",
      })
    );

    const publicUrl = `${publicBase.replace(/\/$/, "")}/${bucket}/${outputKey}`;

    await prisma.video.update({
      where: { id: video.id },
      data: {
        sourceUrl: publicUrl,
        r2Key: outputKey,
        status: "ready",
      },
    });

    await prisma.editAction.update({
      where: { id: edit.id },
      data: { status: "APPLIED" },
    });

    return NextResponse.json({ ok: true, sourceUrl: publicUrl });
  } catch (error) {
    await prisma.editAction.update({
      where: { id: edit.id },
      data: { status: "FAILED" },
    });
    return NextResponse.json(
      { error: "Failed to apply trim." },
      { status: 500 }
    );
  } finally {
    await fs.unlink(inputPath).catch(() => null);
    await fs.unlink(outputPath).catch(() => null);
  }
}
