import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { DeleteObjectsCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getR2Client } from "@/lib/r2";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;

  if (!email) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const project = await prisma.project.findFirst({
    where: {
      id: params.id,
      userId: user.id,
    },
    select: {
      id: true,
      name: true,
      createdAt: true,
      videos: {
        select: {
          id: true,
          sourceUrl: true,
          status: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  const bucket = process.env.R2_BUCKET_NAME;
  const client = bucket ? getR2Client() : null;

  const videosWithUrls = await Promise.all(
    project.videos.map(async (video) => {
      if (!client || !bucket || !video.r2Key) {
        return {
          ...video,
          createdAt: video.createdAt.toISOString(),
          downloadUrl: null,
        };
      }

      const downloadUrl = await getSignedUrl(
        client,
        new GetObjectCommand({
          Bucket: bucket,
          Key: video.r2Key,
        }),
        { expiresIn: 60 * 10 }
      );

      return {
        ...video,
        createdAt: video.createdAt.toISOString(),
        downloadUrl,
      };
    })
  );

  return NextResponse.json({
    project: {
      ...project,
      createdAt: project.createdAt.toISOString(),
      videos: videosWithUrls,
    },
  });
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;

  if (!email) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const project = await prisma.project.findFirst({
    where: { id: params.id, user: { email } },
    select: {
      id: true,
      videos: { select: { r2Key: true } },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  const bucket = process.env.R2_BUCKET_NAME;
  if (bucket) {
    const keys = project.videos
      .map((video) => video.r2Key)
      .filter((key): key is string => Boolean(key));

    if (keys.length > 0) {
      const client = getR2Client();
      await client.send(
        new DeleteObjectsCommand({
          Bucket: bucket,
          Delete: { Objects: keys.map((key) => ({ Key: key })) },
        })
      );
    }
  }

  await prisma.video.deleteMany({ where: { projectId: project.id } });
  await prisma.project.delete({ where: { id: project.id } });

  return NextResponse.json({ ok: true });
}
