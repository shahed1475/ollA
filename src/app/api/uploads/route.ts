import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getR2Client } from "@/lib/r2";

const MAX_FILE_SIZE = 1024 * 1024 * 1024; // 1 GB

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;

  if (!email) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const projectName = formData.get("projectName");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File is required." }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: "File exceeds 1 GB limit." },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const name =
    typeof projectName === "string" && projectName.trim().length > 0
      ? projectName.trim()
      : `Untitled Project ${new Date().toLocaleDateString()}`;

  const project = await prisma.project.create({
    data: {
      name,
      userId: user.id,
    },
  });

  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) {
    return NextResponse.json(
      { error: "Missing R2_BUCKET_NAME configuration." },
      { status: 500 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const key = `uploads/${project.id}/${Date.now()}-${file.name}`;

  const r2Client = getR2Client();
  await r2Client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: Buffer.from(arrayBuffer),
      ContentType: file.type || "application/octet-stream",
    })
  );

  const publicBase = process.env.R2_PUBLIC_BASE_URL || process.env.R2_ENDPOINT;
  const publicUrl = publicBase
    ? `${publicBase.replace(/\/$/, "")}/${bucket}/${key}`
    : key;

  const video = await prisma.video.create({
    data: {
      projectId: project.id,
      sourceUrl: publicUrl,
      r2Key: key,
      thumbnailUrl: null,
      duration: 0,
      status: "uploaded",
    },
  });

  return NextResponse.json({
    project: { id: project.id, name: project.name },
    video: { id: video.id, sourceUrl: video.sourceUrl },
  });
}
