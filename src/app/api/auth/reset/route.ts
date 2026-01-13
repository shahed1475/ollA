import { NextResponse } from "next/server";
import { z } from "zod";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";

const resetSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(5),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = resetSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { token, password } = parsed.data;
  const record = await prisma.verificationToken.findUnique({
    where: { token },
  });

  if (!record || record.type !== "PASSWORD_RESET") {
    return NextResponse.json({ error: "Invalid token." }, { status: 400 });
  }

  if (record.expiresAt < new Date()) {
    return NextResponse.json({ error: "Token expired." }, { status: 400 });
  }

  const passwordHash = await hash(password, 12);

  await prisma.user.update({
    where: { email: record.identifier },
    data: { passwordHash },
  });

  await prisma.verificationToken.delete({ where: { id: record.id } });

  return NextResponse.json({ ok: true });
}
