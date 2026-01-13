import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;

  if (!email) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const video = await prisma.video.findFirst({
    where: {
      id: params.id,
      project: { user: { email } },
    },
    select: { id: true },
  });

  if (!video) {
    return NextResponse.json({ error: "Video not found." }, { status: 404 });
  }

  const edits = await prisma.editAction.findMany({
    where: { videoId: video.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      type: true,
      status: true,
      prompt: true,
      startSeconds: true,
      endSeconds: true,
      createdAt: true,
    },
  });

  return NextResponse.json({
    edits: edits.map((edit) => ({
      ...edit,
      createdAt: edit.createdAt.toISOString(),
    })),
  });
}
