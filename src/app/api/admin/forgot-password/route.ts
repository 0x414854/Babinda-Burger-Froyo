import { createPasswordResetToken } from "@/lib/auth";
import { sendAdminPasswordReset } from "@/lib/email";

export const dynamic = "force-dynamic";

const attempts = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local";
  const now = Date.now();
  const record = attempts.get(ip);
  if (record && record.resetAt > now && record.count >= 3) {
    return Response.json({ error: "Too many reset requests. Try again in 15 minutes." }, { status: 429 });
  }
  attempts.set(ip, {
    count: (record && record.resetAt > now ? record.count : 0) + 1,
    resetAt: (record && record.resetAt > now ? record.resetAt : now) + 15 * 60 * 1000,
  });

  try {
    const token = await createPasswordResetToken();
    await sendAdminPasswordReset(token);
  } catch (error) {
    console.error("[admin:forgot-password]", error);
  }
  return Response.json({
    message: "If the admin email is configured, a reset link has been sent.",
  });
}
