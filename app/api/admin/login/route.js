import { NextResponse } from "next/server";
import { signToken, cookieOptions, ADMIN_COOKIE } from "@/lib/auth";

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "sigma@admin.com";
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "123456789";

    if (
      String(email).trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase() ||
      String(password) !== ADMIN_PASSWORD
    ) {
      return NextResponse.json(
        { error: "Invalid admin credentials." },
        { status: 401 }
      );
    }

    const token = await signToken({ email: ADMIN_EMAIL, role: "admin" }, "1d");
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE, token, { ...cookieOptions, maxAge: 86400 });
    return res;
  } catch {
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
