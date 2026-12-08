import { z } from "zod";
import { consumePasswordResetToken } from "@/lib/auth";

const schema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/),
  password: z.string().min(10).max(200),
});

export async function POST(request: Request) {
  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Use a password of at least 10 characters." }, { status: 400 });
  const ok = await consumePasswordResetToken(input.data.token, input.data.password);
  if (!ok) return Response.json({ error: "This reset link is invalid or expired." }, { status: 400 });
  return Response.json({ ok: true });
}
