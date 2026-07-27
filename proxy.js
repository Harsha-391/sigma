import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "sigma_dev_secret"
);

async function isAdmin(token) {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload?.role === "admin";
  } catch {
    return false;
  }
}

/** Gates every /admin route behind the admin session cookie. */
export default async function proxy(req) {
  const { pathname } = req.nextUrl;
  const admin = await isAdmin(req.cookies.get("sigma_admin")?.value);

  if (pathname === "/admin/login") {
    if (admin) return NextResponse.redirect(new URL("/admin", req.url));
    return NextResponse.next();
  }

  if (!admin) {
    const url = new URL("/admin/login", req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
