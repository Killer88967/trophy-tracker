import type { Metadata } from "next";
import LoginForm from "./login-form";

export const metadata: Metadata = { title: "Admin sign in" };

export default function AdminLoginPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <h1 className="wide text-3xl font-bold">Admin</h1>
      <p className="mt-2 text-muted">Sign in to write guides and fix achievement data.</p>
      <LoginForm />
    </div>
  );
}
