"use client";
import { useState, useTransition } from "react";
import type { EnquiryRow } from "@/lib/supabase";
import { removeEnquiry, saveNotes, setStatus } from "./actions";

const STATUS_STYLE: Record<EnquiryRow["status"], string> = {
  new: "bg-cyan-100 text-cyan-900",
  in_progress: "bg-amber-100 text-amber-900",
  closed: "bg-slate-200 text-slate-700",
};
const STATUS_LABEL = { new: "New", in_progress: "In progress", closed: "Closed" } as const;

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

export function EnquiryList({ rows, serviceLabels }: { rows: EnquiryRow[]; serviceLabels: Record<string, string> }) {
  const [open, setOpen] = useState<string | null>(null);
  if (!rows.length)
    return <p className="mt-6 rounded-2xl border border-dashed border-navy-900/20 bg-white p-10 text-center text-navy-900/60">No enquiries found.</p>;

  return (
    <ul className="mt-6 space-y-3">
      {rows.map((r) => (
        <li key={r.id} className="overflow-hidden rounded-2xl border border-navy-900/10 bg-white">
          <button
            onClick={() => setOpen(open === r.id ? null : r.id)}
            aria-expanded={open === r.id}
            className="grid w-full grid-cols-1 gap-2 p-4 text-left hover:bg-navy-900/[0.02] md:grid-cols-[1.3fr_1.2fr_1fr_auto] md:items-center"
          >
            <div>
              <p className="font-medium">{r.full_name}</p>
              <p className="text-sm text-navy-900/60">{r.email} · {r.phone}</p>
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{r.subject}</p>
              <p className="truncate text-sm text-navy-900/60">{serviceLabels[r.service] ?? r.service}</p>
            </div>
            <p className="text-sm text-navy-900/60">{fmt(r.created_at)}</p>
            <span className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLE[r.status]}`}>{STATUS_LABEL[r.status]}</span>
          </button>
          {open === r.id && <Detail r={r} service={serviceLabels[r.service] ?? r.service} />}
        </li>
      ))}
    </ul>
  );
}

function Detail({ r, service }: { r: EnquiryRow; service: string }) {
  const [pending, start] = useTransition();
  const [notes, setNotes] = useState(r.notes ?? "");
  const fields: [string, React.ReactNode][] = [
    ["Full name", r.full_name],
    ["Email", <a key="e" className="text-ocean-600 underline" href={`mailto:${r.email}?subject=Re: ${encodeURIComponent(r.subject)}`}>{r.email}</a>],
    ["Phone", <a key="p" className="text-ocean-600 underline" href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}>{r.phone}</a>],
    ["WhatsApp", <a key="w" className="text-ocean-600 underline" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${r.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}`}>Open chat</a>],
    ["Service", service],
    ["INDOS number", r.indos || "Not issued yet"],
    ["Date of birth", r.dob ? new Date(r.dob + "T00:00:00Z").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "—"],
    ["Received", fmt(r.created_at)],
    ["Reference", r.id.slice(0, 8).toUpperCase()],
    ["Emails", `${r.email_sent ? "✓" : "✗"} notification · ${r.ack_sent ? "✓" : "✗"} customer acknowledgement`],
  ];
  return (
    <div className="border-t border-navy-900/10 bg-[#f9fbfd] p-4 md:p-6">
      <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {fields.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs uppercase tracking-wider text-navy-900/50">{k}</dt>
            <dd className="mt-0.5 break-words">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5">
        <p className="text-xs uppercase tracking-wider text-navy-900/50">Subject</p>
        <p className="mt-1 font-medium">{r.subject}</p>
        <p className="mt-4 text-xs uppercase tracking-wider text-navy-900/50">Message</p>
        <p className="mt-1 whitespace-pre-wrap rounded-xl border border-navy-900/10 bg-white p-4 text-sm leading-relaxed">{r.message}</p>
      </div>
      <div className="mt-5">
        <label htmlFor={`n-${r.id}`} className="text-xs uppercase tracking-wider text-navy-900/50">Internal notes</label>
        <textarea
          id={`n-${r.id}`}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="mt-1 w-full rounded-xl border border-navy-900/10 bg-white p-3 text-sm outline-none focus:border-ocean-500"
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button disabled={pending} onClick={() => start(() => saveNotes(r.id, notes))} className="rounded-full bg-navy-900 px-4 py-2 text-sm text-white disabled:opacity-50">Save notes</button>
        <span className="mx-2 text-sm text-navy-900/50">Mark as:</span>
        {(["new", "in_progress", "closed"] as const).map((s) => (
          <button
            key={s}
            disabled={pending || r.status === s}
            onClick={() => start(() => setStatus(r.id, s))}
            className={`rounded-full border px-4 py-2 text-sm disabled:opacity-50 ${r.status === s ? "border-ocean-600 bg-ocean-600 text-white" : "border-navy-900/15 hover:border-ocean-600"}`}
          >
            {STATUS_LABEL[s]}
          </button>
        ))}
        <button
          disabled={pending}
          onClick={() => confirm("Delete this enquiry permanently?") && start(() => removeEnquiry(r.id))}
          className="ml-auto rounded-full px-4 py-2 text-sm text-red-700 hover:bg-red-50"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
