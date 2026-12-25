import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    if (!process.env.DATABASE_URL) return NextResponse.json({ user: null });
    return NextResponse.json({ user: await getSession() });
  } catch (error) {
    console.error("Session error", error);
    return NextResponse.json({ user: null });
  }
}
