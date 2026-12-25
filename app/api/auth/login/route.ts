import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession, hashIp, safeUser, verifyPassword } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Account services are being configured. Please try again shortly." }, { status: 503 });
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!email || !password || password.length > 72) return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
    const ipHash = hashIp(forwarded);
    await db.query("INSERT INTO auth_attempts (email, ip_hash) VALUES ($1, $2)", [email, ipHash]);
    const rate = await db.query(
      "SELECT count(*)::int AS attempts FROM auth_attempts WHERE (ip_hash = $1 OR email = $2) AND attempted_at > now() - interval '15 minutes'",
      [ipHash, email],
    );
    if (rate.rows[0].attempts > 10) return NextResponse.json({ error: "Too many attempts. Please wait 15 minutes and try again." }, { status: 429 });
    const result = await db.query(
      "SELECT id, display_name, email, phone, password_hash, account_status FROM users WHERE email = $1 LIMIT 1",
      [email],
    );
    const row = result.rows[0];
    if (!row || !(await verifyPassword(password, row.password_hash))) {
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    if (row.account_status === "suspended" || row.account_status === "closed") {
      return NextResponse.json({ error: "This account is unavailable. Please contact support." }, { status: 403 });
    }
    const user = safeUser(row);
    await createSession(user.id);
    return NextResponse.json({ user });
  } catch (error) {
    console.error("Login error", error);
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
