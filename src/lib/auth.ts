import { cookies } from "next/headers";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { ORDER_DATA_DIR } from "@/lib/order-data-directory";
import { getSupabaseAdmin } from "@/lib/supabase";

export const ADMIN_COOKIE = "babinda_admin";
export const ADMIN_SESSION_HOURS = 12;
const AUTH_FILE = path.join(ORDER_DATA_DIR, "admin-auth.json");
const RESET_HOURS = 1;

type LocalAuth = {
  passwordHash?: string;
  reset?: { hash: string; expiresAt: number };
};

function getSecret() {
  const configured = process.env.ADMIN_SESSION_SECRET;
  if (!configured && process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_SESSION_SECRET must be set in production.");
  }
  return new TextEncoder().encode(
    configured ?? "babinda-local-dev-secret-please-change-before-launch",
  );
}

async function hasStoredPassword() {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data } = await supabase.from("admin_credentials").select("password_hash").eq("id", "main").maybeSingle();
    return Boolean(data?.password_hash);
  }
  const local = await readLocalAuth();
  return Boolean(local.passwordHash);
}

export async function getAdminSecurityWarnings() {
  if (process.env.NODE_ENV !== "production") return [];
  const warnings: string[] = [];
  const secret = process.env.ADMIN_SESSION_SECRET;
  const password = process.env.ADMIN_PASSWORD;
  if (!secret) warnings.push("ADMIN_SESSION_SECRET is missing.");
  else if (secret.length < 32) warnings.push("ADMIN_SESSION_SECRET should be at least 32 random characters.");
  const storedPassword = await hasStoredPassword();
  if (!storedPassword && password && password.length < 10) {
    warnings.push("ADMIN_PASSWORD is shorter than 10 characters. Change it from the Password page.");
  }
  if (!storedPassword && !password) {
    warnings.push("ADMIN_PASSWORD is not set. Use “Forgot password?” to create the first stored password.");
  }
  return warnings;
}

function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  return new Promise<string>((resolve, reject) => {
    scrypt(password, salt, 64, (error, derived) => {
      if (error) reject(error);
      else resolve(`${salt}:${derived.toString("hex")}`);
    });
  });
}

async function matchesPassword(password: string, stored: string) {
  const [salt, hex] = stored.split(":");
  if (!salt || !hex) return false;
  const derived = await hashPassword(password, salt);
  const expected = Buffer.from(hex, "hex");
  const actual = Buffer.from(derived.split(":")[1], "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

async function readLocalAuth(): Promise<LocalAuth> {
  try {
    return JSON.parse(await fs.readFile(AUTH_FILE, "utf8")) as LocalAuth;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw error;
  }
}

export async function verifyAdminPassword(password: string) {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data } = await supabase.from("admin_credentials").select("password_hash").eq("id", "main").maybeSingle();
    if (data?.password_hash) return matchesPassword(password, data.password_hash);
  } else {
    const local = await readLocalAuth();
    if (local.passwordHash) return matchesPassword(password, local.passwordHash);
  }
  const envPassword = process.env.ADMIN_PASSWORD;
  if (process.env.NODE_ENV === "production" && !envPassword) return false;
  return password === (envPassword ?? "babinda-dev");
}

export async function changeAdminPassword(password: string) {
  const passwordHash = await hashPassword(password);
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase
      .from("admin_credentials")
      .upsert({ id: "main", password_hash: passwordHash, reset_hash: null, reset_expires_at: null });
    if (error) throw new Error(`Could not save password: ${error.message}`);
    return;
  }
  await fs.mkdir(ORDER_DATA_DIR, { recursive: true });
  await fs.writeFile(AUTH_FILE, JSON.stringify({ passwordHash }, null, 2), { encoding: "utf8", mode: 0o600 });
}

export async function createPasswordResetToken() {
  const token = randomBytes(32).toString("hex");
  const reset = { hash: await hashPassword(token), expiresAt: Date.now() + RESET_HOURS * 60 * 60 * 1000 };
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from("admin_credentials").upsert({ id: "main", reset_hash: reset.hash, reset_expires_at: new Date(reset.expiresAt).toISOString() });
    if (error) throw new Error(`Could not create reset token: ${error.message}`);
  } else {
    const local = await readLocalAuth();
    await fs.mkdir(ORDER_DATA_DIR, { recursive: true });
    await fs.writeFile(AUTH_FILE, JSON.stringify({ ...local, reset }, null, 2), { encoding: "utf8", mode: 0o600 });
  }
  return token;
}

export async function consumePasswordResetToken(token: string, password: string) {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data } = await supabase.from("admin_credentials").select("reset_hash, reset_expires_at").eq("id", "main").maybeSingle();
    if (!data?.reset_hash || !data.reset_expires_at || Date.parse(data.reset_expires_at) < Date.now() || !(await matchesPassword(token, data.reset_hash))) return false;
    await changeAdminPassword(password);
    return true;
  }
  const local = await readLocalAuth();
  if (!local.reset || local.reset.expiresAt < Date.now() || !(await matchesPassword(token, local.reset.hash))) return false;
  await changeAdminPassword(password);
  return true;
}

export async function createAdminSessionToken() {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_SESSION_HOURS}h`)
    .sign(getSecret());
}

export async function verifyAdminSessionToken(token: string | undefined) {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated() {
  const store = await cookies();
  return verifyAdminSessionToken(store.get(ADMIN_COOKIE)?.value);
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_HOURS * 60 * 60,
  };
}
