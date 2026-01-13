import { Resend } from "resend";

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("Missing RESEND_API_KEY.");
  }
  return new Resend(apiKey);
}

function getBaseUrl() {
  return process.env.APP_BASE_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
}

function getFromEmail() {
  return process.env.RESEND_FROM_EMAIL || "PromptOS <no-reply@promptos.local>";
}

export async function sendVerificationEmail(email: string, token: string) {
  const client = getResendClient();
  const baseUrl = getBaseUrl();
  const verifyUrl = `${baseUrl}/api/auth/verify?token=${token}`;

  await client.emails.send({
    from: getFromEmail(),
    to: email,
    subject: "Verify your PromptOS Video account",
    text: `Verify your account: ${verifyUrl}`,
  });
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const client = getResendClient();
  const baseUrl = getBaseUrl();
  const resetUrl = `${baseUrl}/reset?token=${token}`;

  await client.emails.send({
    from: getFromEmail(),
    to: email,
    subject: "Reset your PromptOS Video password",
    text: `Reset your password: ${resetUrl}`,
  });
}
