import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "sigma_dev_secret"
);

export const USER_COOKIE = "sigma_token";
export const ADMIN_COOKIE = "sigma_admin";

export async function signToken(payload, expiresIn = "7d") {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret);
}

export async function verifyToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}

/** Reads the logged-in customer from the request cookies. */
export async function getSessionUser() {
  const store = await cookies();
  return verifyToken(store.get(USER_COOKIE)?.value);
}

/** Reads the logged-in admin from the request cookies. */
export async function getSessionAdmin() {
  const store = await cookies();
  const payload = await verifyToken(store.get(ADMIN_COOKIE)?.value);
  return payload?.role === "admin" ? payload : null;
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};
