import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { listEnquiries, storeMode } from "@/lib/enquiries-store";
import { serviceOptions } from "@/content/services";
import { emailConfigured } from "@/lib/email";
import { logout } from "./actions";
import { EnquiryList } from "./EnquiryList";
import { Logo } from "@/components/ui/Logo";
import { findAsset } from "@/lib/media";

export const metadata: Metadata = { title: "Enquiries — Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type SP = Promise<{ q?: string; status?: string; service?: string }>;

export default async function AdminPage({ searchParams }: { searchParams: SP }) {
  const session = await requireAdmin();
  const f = await searchParams;
  const mode = storeMode();
  let rows: Awaited<ReturnType<typeof listEnquiries>> = [];
  let loadError = "";
  try {
    rows = await listEnquiries(f);
  } catch (e) {
    loadError = (e as Error).message;
  }
  const all = f.q || f.status || f.service ? await listEnquiries().catch(() => rows) : rows;
  const counts = {
    total: all.length,
    new: all.filter((r) => r.status === "new").length,
    in_progress: all.filter((r) => r.status === "in_progress").length,
    closed: all.filter((r) => r.status === "closed").length,
  };
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <div className="min-h-svh bg-[#f4f7fb] text-navy-900">
      <header className="sticky top-0 z-10 border-b border-navy-900/10 bg-navy-950 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Logo compact headerSrc={findAsset("brand", "logo-header")} />
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-white/60 sm:inline">Signed in as {session.u}</span>
            <Link href="/" className="rounded-full px-3 py-1.5 text-white/80 hover:text-white">View site</Link>
            <form action={logout}>
              <button className="rounded-full border border-white/20 px-4 py-1.5 hover:bg-white hover:text-navy-950">Sign out</button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight">Enquiries</h1>
            <p className="mt-1 text-sm text-navy-900/60">Customer enquiries submitted through the website.</p>
          </div>
          <a
            href={`/api/admin/export${qs ? `?${qs}` : ""}`}
            className="rounded-full bg-navy-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-ocean-600"
          >
            Export CSV
          </a>
        </div>

        {mode !== "supabase" && (
          <p className="mt-6 rounded-xl border border-amber-400/40 bg-amber-50 p-4 text-sm text-amber-900">
            {mode === "local-dev"
              ? "Development mode: Supabase is not configured, so enquiries are read from the local file .data/enquiries.dev.json."
              : "Supabase is not configured — enquiries cannot be stored. See README → Backend setup."}
          </p>
        )}
        {!emailConfigured() && (
          <p className="mt-3 rounded-xl border border-amber-400/40 bg-amber-50 p-4 text-sm text-amber-900">
            Email is not configured — no notification or customer acknowledgement emails are being sent.
          </p>
        )}
        {loadError && <p className="mt-3 rounded-xl bg-red-50 p-4 text-sm text-red-800">Could not load enquiries: {loadError}</p>}

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ["Total", counts.total],
            ["New", counts.new],
            ["In progress", counts.in_progress],
            ["Closed", counts.closed],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-navy-900/10 bg-white p-4">
              <p className="text-xs uppercase tracking-wider text-navy-900/50">{k}</p>
              <p className="mt-1 font-display text-3xl font-semibold">{v}</p>
            </div>
          ))}
        </div>

        <form className="mt-6 flex flex-col gap-3 rounded-2xl border border-navy-900/10 bg-white p-3 md:flex-row" role="search">
          <input
            name="q"
            defaultValue={f.q}
            placeholder="Search name, email, phone, INDOS, message…"
            className="flex-1 rounded-xl border border-navy-900/10 px-4 py-2.5 text-sm outline-none focus:border-ocean-500"
            aria-label="Search enquiries"
          />
          <select name="status" defaultValue={f.status ?? ""} className="rounded-xl border border-navy-900/10 px-3 py-2.5 text-sm" aria-label="Status">
            <option value="">All statuses</option>
            <option value="new">New</option>
            <option value="in_progress">In progress</option>
            <option value="closed">Closed</option>
          </select>
          <select name="service" defaultValue={f.service ?? ""} className="rounded-xl border border-navy-900/10 px-3 py-2.5 text-sm" aria-label="Service">
            <option value="">All services</option>
            {serviceOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <button className="rounded-xl bg-ocean-600 px-5 py-2.5 text-sm font-medium text-white">Filter</button>
          {qs && <Link href="/admin" className="self-center px-2 text-sm text-navy-900/60 underline">Clear</Link>}
        </form>

        <EnquiryList rows={rows} serviceLabels={Object.fromEntries(serviceOptions.map((o) => [o.value, o.label]))} />
      </main>
    </div>
  );
}
