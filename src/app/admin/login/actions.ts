"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cookieOptions } from "@/lib/admin-auth";
import { ADMIN_COOKIE, createToken, passwordMatches } from "@/lib/admin-token";

export type LoginState = { error?: string };

export async function login(_: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("password") ?? "");

  if (!(await passwordMatches(password))) {
    // Slow down guessing
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { error: "That password is wrong." };
  }

  (await cookies()).set(ADMIN_COOKIE, await createToken(), cookieOptions);
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}
