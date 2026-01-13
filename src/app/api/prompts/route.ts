import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { parseTrimPrompt } from "@/lib/promptParser";

const promptSchema = z.object({
  videoId: z.string().min(1),
  prompt: z.string().min(3),
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;

  if (!email) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = promptSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid prompt." }, { status: 400 });
  }

  const { videoId, prompt } = parsed.data;

  const video = await prisma.video.findFirst({
    where: {
      id: videoId,
      project: { user: { email } },
    },
    select: { id: true },
  });

  if (!video) {
    return NextResponse.json({ error: "Video not found." }, { status: 404 });
  }

  const trim = parseTrimPrompt(prompt);
  if (!trim) {
    return NextResponse.json(
      { error: "Could not parse a trim command." },
      { status: 400 }
    );
  }

  const edit = await prisma.editAction.create({
    data: {
      videoId,
      type: "TRIM",
      prompt,
      startSeconds: trim.startSeconds,
      endSeconds: trim.endSeconds,
    },
  });

  return NextResponse.json({
    edit: {
      id: edit.id,
      type: edit.type,
      startSeconds: edit.startSeconds,
      endSeconds: edit.endSeconds,
      status: edit.status,
    },
  });
}
