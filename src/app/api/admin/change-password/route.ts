import { z } from "zod";
import { changeAdminPassword, isAdminAuthenticated, verifyAdminPassword } from "@/lib/auth";

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(10).max(200),
});

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return Response.json({ error: "Sign in first." }, { status: 401 });
  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Use a new password of at least 10 characters." }, { status: 400 });
  if (!(await verifyAdminPassword(input.data.currentPassword))) return Response.json({ error: "Current password is incorrect." }, { status: 400 });
  await changeAdminPassword(input.data.newPassword);
  return Response.json({ ok: true });
}
