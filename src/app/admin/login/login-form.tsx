"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={action} className="mt-8 space-y-4">
      <label className="block">
        <span className="text-sm font-semibold">Password</span>
        <input
          type="password"
          name="password"
          required
          autoFocus
          autoComplete="current-password"
          aria-describedby={state.error ? "login-error" : undefined}
          className="mt-1.5 block w-full rounded-md border border-line bg-paper px-3 py-2 focus:border-ink focus:outline-none"
        />
      </label>
      {state.error && (
        <p id="login-error" role="alert" className="text-sm font-medium text-alert">
          {state.error}
        </p>
      )}
      <button
        disabled={pending}
        className="rounded-md bg-ink px-5 py-2.5 text-sm font-semibold text-paper hover:bg-ink/85 disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
