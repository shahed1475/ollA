import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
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

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const { fileName, contentType, fileSize, projectName } = body as {
    fileName?: string;
    contentType?: string;
    fileSize?: number;
    projectName?: string;
  };

  if (!fileName || typeof fileName !== "string") {
    return NextResponse.json({ error: "fileName is required." }, { status: 400 });
  }

  if (fileSize && fileSize > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: "File exceeds 1 GB limit." },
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
    data: { name, userId: user.id },
  });

  const key = `uploads/${project.id}/${Date.now()}-${fileName}`;
  const client = getR2Client();
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType || "application/octet-stream",
  });

  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 60 * 5 });

  const publicBase = process.env.R2_PUBLIC_BASE_URL || process.env.R2_ENDPOINT;
  const publicUrl = publicBase
    ? `${publicBase.replace(/\/$/, "")}/${bucket}/${key}`
    : key;

  return NextResponse.json({
    uploadUrl,
    key,
    project: { id: project.id, name: project.name },
    publicUrl,
  });
}
