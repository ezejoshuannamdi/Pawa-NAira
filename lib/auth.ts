import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

const COOKIE_NAME = "pawabet_session";
const SESSION_DAYS = 30;

export type SafeUser = {
  id: string;
  displayName: string;
  email: string;
  phone: string;
  accountStatus: string;
};

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.query(
    "INSERT INTO user_sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)",
    [userId, hashToken(token), expiresAt],
  );
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getSession(): Promise<SafeUser | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const result = await db.query(
    `SELECT u.id, u.display_name, u.email, u.phone, u.account_status
     FROM user_sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()
     LIMIT 1`,
    [hashToken(token)],
  );
  const row = result.rows[0];
  if (!row || row.account_status === "suspended" || row.account_status === "closed") return null;
  return {
    id: row.id,
    displayName: row.display_name,
    email: row.email,
    phone: row.phone,
    accountStatus: row.account_status,
  };
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (token) {
    await db.query("DELETE FROM user_sessions WHERE token_hash = $1", [hashToken(token)]);
  }
  store.set(COOKIE_NAME, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}

export function safeUser(row: {id:string;display_name:string;email:string;phone:string;account_status:string}): SafeUser {
  return { id: row.id, displayName: row.display_name, email: row.email, phone: row.phone, accountStatus: row.account_status };
}

export function hashIp(ip: string) {
  return createHash("sha256").update(process.env.AUTH_RATE_LIMIT_SALT || "pawabet-rate-limit").update(ip).digest("hex");
}
