import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { ADMIN_COOKIE, MAX_AGE, verifyToken } from "./admin-token";

// Single-admin auth: a password from .env and a signed cookie (see admin-token.ts)

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: MAX_AGE,
};

export async function isAdmin() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  await io();
  return verifyToken(token);
}

// Every admin page and server action calls this, not just proxy.ts
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
