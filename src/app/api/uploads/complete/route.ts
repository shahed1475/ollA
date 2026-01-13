import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth/next";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getR2Client } from "@/lib/r2";

const completeSchema = z.object({
  projectId: z.string().min(1),
  key: z.string().min(1),
  sourceUrl: z.string().min(1),
  fileName: z.string().min(1),
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;

  if (!email) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = completeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid upload data." },
      { status: 400 }
    );
  }

  const { projectId, key, sourceUrl, fileName } = parsed.data;

  const project = await prisma.project.findFirst({
    where: { id: projectId, user: { email } },
    select: { id: true },
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  let thumbnailUrl: string | null = null;
  const bucket = process.env.R2_BUCKET_NAME;
  const publicBase = process.env.R2_PUBLIC_BASE_URL || process.env.R2_ENDPOINT;

  if (bucket && publicBase) {
    const client = getR2Client();
    const thumbnailKey = `thumbnails/${projectId}/${Date.now()}-${fileName}.txt`;
    const placeholder = `Thumbnail placeholder for ${fileName}`;
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: thumbnailKey,
        Body: Buffer.from(placeholder),
        ContentType: "text/plain",
      })
    );
    thumbnailUrl = `${publicBase.replace(/\/$/, "")}/${bucket}/${thumbnailKey}`;
  }

  const video = await prisma.video.create({
    data: {
      projectId,
      sourceUrl,
      r2Key: key,
      thumbnailUrl,
      duration: 0,
      status: "uploaded",
    },
  });

  return NextResponse.json({
    video: { id: video.id, sourceUrl: video.sourceUrl },
  });
}
