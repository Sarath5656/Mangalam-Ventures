"use client";
import { useActionState } from "react";
import { login, type LoginState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-8 space-y-5">
      <div>
        <label htmlFor="username" className="mb-2 block text-sm text-white/70">Username</label>
        <input id="username" name="username" required autoComplete="username" defaultValue={state.username} key={state.username} className="admin-input" />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm text-white/70">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="admin-input" />
      </div>
      {state.error && (
        <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{state.error}</p>
      )}
      <button
        disabled={pending}
        className="w-full rounded-full bg-cyan-300 px-6 py-3 font-medium text-navy-950 transition hover:bg-white disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
