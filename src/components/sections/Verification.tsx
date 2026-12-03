"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { site } from "@/content/site";
import { SectionLabel } from "@/components/ui/motion";
import { Icon } from "@/components/ui/Icon";
import { Magnetic } from "@/components/ui/Magnetic";
import { enquireAbout } from "@/lib/scroll";

const tabs = [
  {
    key: "indos",
    label: "INDOS",
    title: "INDOS profile",
    body: "Your INDOS number links your identity to your maritime training and certificate records held by DG Shipping.",
    needs: ["INDOS number", "Date of birth", "Name exactly as in your records"],
  },
  {
    key: "cdc",
    label: "CDC",
    title: "Continuous Discharge Certificate",
    body: "Check that your CDC details shown on the official system match your physical document.",
    needs: ["CDC number", "INDOS number", "Date of birth"],
  },
  {
    key: "coc",
    label: "COC / COP",
    title: "Competency & proficiency certificates",
    body: "Confirm your Certificate of Competency and Certificates of Proficiency / endorsements on record.",
    needs: ["Certificate number", "INDOS number", "Date of birth"],
  },
  {
    key: "stcw",
    label: "STCW courses",
    title: "STCW & training records",
    body: "Review STCW course and training entries uploaded by institutes against your INDOS profile.",
    needs: ["INDOS number", "Course certificate numbers (if asked)", "Date of birth"],
  },
] as const;

const steps = [
  "Click “Verify Certificate – DG Shipping” below. DG Shipping’s official eSamudra INDOS checker opens in a new tab.",
  "Enter your INDOS number and the other details the page asks for (such as date of birth) exactly as they appear on your documents.",
  "Review the result shown on the official page. Your INDOS profile lists the certificates and courses on record.",
  "Download or print the result from the official page if needed — or ask us to help you check and understand it.",
];

export function Verification() {
  const [tab, setTab] = useState<(typeof tabs)[number]["key"]>("indos");
  const current = tabs.find((t) => t.key === tab)!;

  return (
    <section id="verification" aria-labelledby="verification-title" className="relative z-10 overflow-hidden bg-charcoal-900 text-white">
      <div className="pointer-events-none absolute -right-40 top-20 h-[520px] w-[520px] rounded-full bg-ocean-600/20 blur-[120px]" />
      <div className="container-x relative py-24 md:py-36">
        <SectionLabel no="03" tone="light">Certificate Verification</SectionLabel>
        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-end">
          <h2 id="verification-title" data-reveal className="h-section">
            Verify at the <span className="serif-accent text-cyan-200">official source.</span>
          </h2>
          <p data-reveal className="max-w-xl text-lg leading-relaxed text-white/65">
            Maritime certificates and INDOS records are verified on the Directorate General of Shipping&apos;s official website.
            Here&apos;s how to do it — and how we can help if you get stuck.
          </p>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-12">
          {/* Info column */}
          <div className="space-y-6 lg:col-span-5">
            <article data-reveal className="rounded-[26px] border border-white/10 bg-white/[0.03] p-7">
              <p className="label text-cyan-300">What is INDOS?</p>
              <p className="mt-3 leading-relaxed text-white/75">
                <strong className="text-white">INDOS</strong> (Indian National Database of Seafarers) is the database maintained by DG
                Shipping. Each Indian seafarer is issued a unique INDOS number, which links their identity to their training
                courses, certificates and endorsements. You&apos;ll generally need it for training, certification and
                verification.
              </p>
            </article>

            <article data-reveal className="rounded-[26px] border border-white/10 bg-white/[0.03] p-7">
              <p className="label text-cyan-300">How to verify — step by step</p>
              <ol className="mt-5 space-y-4">
                {steps.map((s, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-cyan-300/40 font-mono text-xs text-cyan-200">{i + 1}</span>
                    <span className="text-[15px] leading-relaxed text-white/75">{s}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-5 text-xs leading-relaxed text-white/45">
                The checker is run by DG Shipping. It may sometimes be slow or unavailable, and some browsers mark it &ldquo;Not
                secure&rdquo; because DG Shipping serves it without HTTPS. If it doesn&apos;t open, share your INDOS number and date of
                birth with us and we&apos;ll check it for you.
              </p>
            </article>
          </div>

          {/* Interface column */}
          <div data-reveal className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-[30px] border border-white/10 bg-gradient-to-b from-navy-800/80 to-navy-950 p-2 shadow-[0_40px_120px_rgba(0,0,0,.5)]">
              {/* Window chrome */}
              <div className="flex items-center justify-between rounded-t-[24px] border-b border-white/10 bg-white/[0.03] px-5 py-3">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                </div>
                <span className="flex items-center gap-2 font-mono text-[11px] text-white/50">
                  <Icon name="info" className="h-3.5 w-3.5 text-cyan-300" /> Verification guide
                </span>
                <span className="w-10" />
              </div>

              <div className="p-5 sm:p-8">
                <p className="label text-white/50">Select what you want to check</p>
                <div role="tablist" aria-label="Record type" className="mt-4 flex flex-wrap gap-2">
                  {tabs.map((t) => (
                    <button
                      key={t.key}
                      role="tab"
                      id={`tab-${t.key}`}
                      aria-selected={tab === t.key}
                      aria-controls={`tabpanel-${t.key}`}
                      onClick={() => setTab(t.key)}
                      className={`relative rounded-full px-4 py-2 text-sm transition-colors ${tab === t.key ? "text-navy-950" : "text-white/70 hover:text-white"}`}
                    >
                      {tab === t.key && <motion.span layoutId="verify-tab" className="absolute inset-0 rounded-full bg-cyan-200" />}
                      <span className="relative">{t.label}</span>
                    </button>
                  ))}
                </div>

                <div className="relative mt-6 min-h-[210px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.key}
                      role="tabpanel"
                      id={`tabpanel-${current.key}`}
                      aria-labelledby={`tab-${current.key}`}
                      initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
                      transition={{ duration: 0.35 }}
                    >
                      <h3 className="font-display text-2xl font-semibold">{current.title}</h3>
                      <p className="mt-2 text-white/65">{current.body}</p>
                      <p className="label mt-6 text-white/45">Details commonly requested</p>
                      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                        {current.needs.map((n) => (
                          <li key={n} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm">
                            <Icon name="check" className="h-4 w-4 text-cyan-300" /> {n}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-3 text-xs text-white/40">Always enter exactly the fields shown on the official page.</p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.05] p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">Official verification</p>
                    <p className="text-sm text-white/55">Opens DG Shipping&apos;s eSamudra INDOS checker in a new tab.</p>
                  </div>
                  <Magnetic strength={0.25}>
                    <a
                      href={site.dgShipping.verification}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-cyan-300 px-7 py-4 font-semibold text-navy-950 shadow-[0_0_40px_rgba(103,232,249,.35)] transition hover:bg-white"
                      aria-label="Verify Certificate – DG Shipping (opens DG Shipping's official eSamudra INDOS checker in a new tab)"
                    >
                      <Icon name="shield" className="h-5 w-5" />
                      Verify Certificate – DG Shipping
                      <Icon name="external" className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </Magnetic>
                </div>
              </div>
            </div>

            {/* Official vs assistance */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[22px] border border-white/10 p-6">
                <p className="flex items-center gap-2 font-medium"><Icon name="shield" className="h-5 w-5 text-cyan-300" /> Official verification</p>
                <p className="mt-2 text-sm leading-relaxed text-white/60">
                  Performed only by DG Shipping on its own website. Results there are the authoritative record.
                </p>
              </div>
              <div className="rounded-[22px] border border-white/10 p-6">
                <p className="flex items-center gap-2 font-medium"><Icon name="users" className="h-5 w-5 text-cyan-300" /> Consultancy assistance</p>
                <p className="mt-2 text-sm leading-relaxed text-white/60">
                  {site.name} helps you check your records, understand discrepancies and get a downloadable PDF.
                </p>
                <button onClick={() => enquireAbout("indos-certificate-verification")} className="mt-3 inline-flex items-center gap-2 text-sm text-cyan-300 hover:text-white">
                  Get assistance <Icon name="arrow" className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-5 text-xs leading-relaxed text-white/40">
              Disclaimer: {site.name} is an independent private consultancy and is not a government body. This website does not
              verify certificates and does not store or access official DG Shipping records.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
