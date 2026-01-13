import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

const onboardingSchema = z.object({
  name: z.string().min(2).max(60),
  projectName: z.string().min(2).max(80),
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;

  if (!email) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = onboardingSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid onboarding data." },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const { name, projectName } = parsed.data;

  await prisma.user.update({
    where: { id: user.id },
    data: { name, onboardingCompleted: true },
  });

  await prisma.project.create({
    data: {
      name: projectName,
      userId: user.id,
    },
  });

  return NextResponse.json({ ok: true });
}
