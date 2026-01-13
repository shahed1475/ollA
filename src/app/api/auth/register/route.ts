import { NextResponse } from "next/server";
import { z } from "zod";
import { hash } from "bcryptjs";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/email";
import { getClientIp, rateLimit } from "@/lib/rateLimit";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(5),
  name: z.string().min(2).max(60).optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = rateLimit(`register:${ip}`, 5, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Try again later." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid registration data." },
      { status: 400 }
    );
  }

  const { email, password, name } = parsed.data;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return NextResponse.json(
      { error: "Email already in use." },
      { status: 409 }
    );
  }

  const passwordHash = await hash(password, 12);
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24);

  await prisma.user.create({
    data: {
      email,
      name: name ?? null,
      passwordHash,
      emailVerified: null,
    },
  });

  await prisma.verificationToken.create({
    data: {
      identifier: email,
      token,
      type: "EMAIL_VERIFICATION",
      expiresAt,
    },
  });

  await sendVerificationEmail(email, token);

  return NextResponse.json({ ok: true, message: "Check your email to verify." });
}
