import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";
import { adminConfigured } from "@/lib/session";
import { Logo } from "@/components/ui/Logo";
import { findAsset } from "@/lib/media";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-svh place-items-center bg-navy-950 px-4 py-16 text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(34,211,238,.12),transparent)]" />
      <div className="relative w-full max-w-md">
        <div className="mb-10 flex justify-center">
          <Logo variant="full" src={findAsset("brand", "logo")} />
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl backdrop-blur-xl">
          <p className="label text-cyan-300">Admin</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">Enquiry dashboard</h1>
          <p className="mt-2 text-sm text-white/60">Sign in to review customer enquiries.</p>
          {adminConfigured() ? (
            <LoginForm />
          ) : (
            <p className="mt-6 rounded-xl border border-amber-300/30 bg-amber-300/10 p-4 text-sm text-amber-100">
              Admin access is not configured. Set <code>ADMIN_USERNAME</code>, <code>ADMIN_PASSWORD</code> and{" "}
              <code>ADMIN_SESSION_SECRET</code> (32+ characters) in your environment variables, then restart the server.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
