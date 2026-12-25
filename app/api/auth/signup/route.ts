import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession, hashIp, hashPassword, safeUser } from "@/lib/auth";

export const runtime = "nodejs";

function isAdult(dateString: string) {
  const dob = new Date(dateString + "T00:00:00.000Z");
  if (!dateString || Number.isNaN(dob.getTime()) || dob.toISOString().slice(0, 10) !== dateString) return false;
  const today = new Date();
  let age = today.getUTCFullYear() - dob.getUTCFullYear();
  const beforeBirthday = today.getUTCMonth() < dob.getUTCMonth() ||
    (today.getUTCMonth() === dob.getUTCMonth() && today.getUTCDate() < dob.getUTCDate());
  if (beforeBirthday) age--;
  return age >= 18 && dob.getTime() < Date.now();
}

export async function POST(request: NextRequest) {
  try {
    if (!process.env.DATABASE_URL) return NextResponse.json({ error: "Account services are being configured. Please try again shortly." }, { status: 503 });
    const body = await request.json();
    const name = String(body.name || "").trim().replace(/\s+/g, " ");
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").replace(/[^+\d]/g, "");
    const dob = String(body.dateOfBirth || "");
    const password = String(body.password || "");
    if (name.length < 2 || name.length > 80) return NextResponse.json({ error: "Enter your full name." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    if (!/^\+?\d{10,15}$/.test(phone)) return NextResponse.json({ error: "Enter a valid phone number, including country code." }, { status: 400 });
    if (!isAdult(dob)) return NextResponse.json({ error: "You must be at least 18 years old to create an account." }, { status: 400 });
    if (password.length < 12 || password.length > 72 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return NextResponse.json({ error: "Use at least 12 characters with both letters and numbers." }, { status: 400 });
    }
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
    const ipHash = hashIp(forwarded);
    await db.query("INSERT INTO auth_attempts (email, ip_hash) VALUES ($1, $2)", [email, ipHash]);
    const rate = await db.query(
      "SELECT count(*)::int AS attempts FROM auth_attempts WHERE ip_hash = $1 AND attempted_at > now() - interval '15 minutes'",
      [ipHash],
    );
    if (rate.rows[0].attempts > 8) return NextResponse.json({ error: "Too many attempts. Please wait 15 minutes and try again." }, { status: 429 });
    const passwordHash = await hashPassword(password);
    const inserted = await db.query(
      `INSERT INTO users (display_name, email, phone, password_hash, date_of_birth)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, display_name, email, phone, account_status`,
      [name, email, phone, passwordHash, dob],
    );
    const user = safeUser(inserted.rows[0]);
    await createSession(user.id);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code === "23505") return NextResponse.json({ error: "An account with that email or phone already exists." }, { status: 409 });
    console.error("Signup error", error);
    return NextResponse.json({ error: "Unable to create your account right now." }, { status: 500 });
  }
}
