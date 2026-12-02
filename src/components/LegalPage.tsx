import { SiteShell } from "@/components/SiteShell";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <SiteShell base="/">
      <div className="bg-navy-950 pb-16 pt-40 text-white">
        <div className="container-x">
          <p className="label text-cyan-300">Legal</p>
          <h1 className="mt-4 font-display text-[clamp(2.6rem,6vw,5rem)] font-semibold leading-none tracking-tight">{title}</h1>
          <p className="mt-4 text-white/50">Last updated: {updated}</p>
        </div>
      </div>
      <div className="bg-white text-navy-900">
        <div className="container-x max-w-3xl py-16 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_li]:mt-2 [&_p]:mt-4 [&_p]:leading-relaxed [&_p]:text-navy-900/75 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:text-navy-900/75">
          <p className="rounded-xl border border-dashed border-navy-900/25 bg-sand p-4 text-sm">
            This is a template provided for convenience. Please have it reviewed by a qualified professional before relying on it.
          </p>
          {children}
        </div>
      </div>
    </SiteShell>
  );
}
