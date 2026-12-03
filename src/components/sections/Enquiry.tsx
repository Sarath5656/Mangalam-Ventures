"use client";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { AnimatePresence, motion } from "framer-motion";
import { serviceOptions } from "@/content/services";
import { site, whatsappLink } from "@/content/site";
import { enquirySchema } from "@/lib/validation";
import { SectionLabel } from "@/components/ui/motion";
import { Icon } from "@/components/ui/Icon";

type Fields = {
  fullName: string;
  email: string;
  phone: string;
  service: string;
  indos: string;
  noIndos: boolean;
  dob: string;
  subject: string;
  message: string;
  website: string; // honeypot
};
const empty: Fields = { fullName: "", email: "", phone: "", service: "", indos: "", noIndos: false, dob: "", subject: "", message: "", website: "" };
type Errors = Partial<Record<keyof Fields | "form", string>>;
type Status = { kind: "idle" } | { kind: "submitting" } | { kind: "success"; reference: string; acknowledged: boolean } | { kind: "error"; message: string };

const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

declare global {
  interface Window {
    turnstile?: { reset: (el?: string | HTMLElement) => void };
  }
}

function validate(v: Fields): Errors {
  const r = enquirySchema.safeParse({ ...v, startedAt: undefined });
  if (r.success) return {};
  const e: Errors = {};
  for (const i of r.error.issues) {
    const k = String(i.path[0]) as keyof Fields;
    e[k] ??= i.message;
  }
  return e;
}

export function Enquiry() {
  const [v, setV] = useState<Fields>(empty);
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const startedAt = useRef<number>(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    const onPrefill = (e: Event) => {
      const slug = (e as CustomEvent<string>).detail;
      if (serviceOptions.some((o) => o.value === slug)) {
        setV((p) => ({ ...p, service: slug }));
        setStatus((s) => (s.kind === "success" ? { kind: "idle" } : s));
      }
    };
    window.addEventListener("prefill-service", onPrefill);
    return () => window.removeEventListener("prefill-service", onPrefill);
  }, []);

  const set = <K extends keyof Fields>(k: K, val: Fields[K]) => {
    const next = { ...v, [k]: val };
    setV(next);
    if (touched[k] || errors[k]) setErrors(validate(next));
  };
  const blur = (k: keyof Fields) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validate(v));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(v);
    setErrors(errs);
    setTouched(Object.fromEntries(Object.keys(empty).map((k) => [k, true])));
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus({ kind: "submitting" });
    try {
      const turnstileToken =
        (formRef.current?.querySelector('input[name="cf-turnstile-response"]') as HTMLInputElement | null)?.value || undefined;
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, startedAt: startedAt.current, turnstileToken }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setStatus({ kind: "error", message: data.error || "Something went wrong. Please try again." });
        window.turnstile?.reset();
        return;
      }
      setStatus({ kind: "success", reference: data.reference, acknowledged: Boolean(data.acknowledged) });
      setV(empty);
      setTouched({});
      startedAt.current = Date.now();
    } catch {
      setStatus({ kind: "error", message: "Network error — please check your connection and try again." });
    }
  }

  const fieldCls = (k: keyof Fields) =>
    `peer w-full rounded-2xl border bg-white/[0.04] px-4 pb-3 pt-6 text-[15px] text-white outline-none transition placeholder:text-transparent focus:bg-white/[0.07] ${
      errors[k] && touched[k] ? "border-red-400/70 focus:border-red-300" : "border-white/10 focus:border-cyan-300"
    }`;

  const Err = ({ k }: { k: keyof Fields }) =>
    errors[k] && touched[k] ? (
      <p id={`${k}-err`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300">
        <Icon name="info" className="h-3.5 w-3.5" /> {errors[k]}
      </p>
    ) : null;

  const Float = ({ k, label, required = true }: { k: keyof Fields; label: string; required?: boolean }) => (
    <label
      htmlFor={k}
      className="pointer-events-none absolute left-4 top-2 text-[11px] font-medium uppercase tracking-wider text-white/45 transition-all peer-placeholder-shown:top-[1.15rem] peer-placeholder-shown:text-[15px] peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:top-2 peer-focus:text-[11px] peer-focus:uppercase peer-focus:tracking-wider peer-focus:text-cyan-300"
    >
      {label}
      {required && <span className="text-cyan-300"> *</span>}
    </label>
  );

  const aria = (k: keyof Fields) => ({
    "aria-invalid": Boolean(errors[k] && touched[k]),
    "aria-describedby": errors[k] && touched[k] ? `${k}-err` : undefined,
  });

  return (
    <section id="enquiry" aria-labelledby="enquiry-title" className="relative z-10 overflow-hidden bg-navy-950 text-white">
      {TURNSTILE_KEY && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_40%_at_0%_100%,rgba(22,101,196,.35),transparent),radial-gradient(30%_30%_at_100%_0%,rgba(34,211,238,.10),transparent)]" />
      <div className="container-x relative grid gap-14 py-24 md:py-36 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionLabel no="04" tone="light">Enquiry</SectionLabel>
          <h2 id="enquiry-title" data-reveal className="h-section mt-6">
            Tell us what <span className="serif-accent text-cyan-200">you need.</span>
          </h2>
          <p data-reveal className="mt-6 max-w-md text-lg leading-relaxed text-white/65">
            Share a few details and our team will get back to you shortly. Prefer chatting? Message us on WhatsApp anytime.
          </p>
          <ul data-reveal className="mt-10 space-y-4">
            <li>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-white/15 transition group-hover:bg-white group-hover:text-navy-950"><Icon name="whatsapp" /></span>
                <span><span className="block text-sm text-white/50">WhatsApp</span>{site.contact.whatsappDisplay}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${site.contact.email}`} className="group flex items-center gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-white/15 transition group-hover:bg-white group-hover:text-navy-950"><Icon name="mail" /></span>
                <span><span className="block text-sm text-white/50">Email</span><span className="break-all">{site.contact.email}</span></span>
              </a>
            </li>
          </ul>
          <ul data-reveal className="mt-10 space-y-2 text-sm text-white/55">
            <li className="flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-cyan-300" /> Your details are used only to respond to your enquiry</li>
            <li className="flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-cyan-300" /> No spam, no sharing with third parties</li>
          </ul>
        </div>

        <div data-reveal className="lg:col-span-7">
          <div className="relative rounded-[30px] border border-white/10 bg-white/[0.03] p-5 shadow-[0_40px_120px_rgba(0,0,0,.4)] backdrop-blur-sm sm:p-9">
            <AnimatePresence mode="wait">
              {status.kind === "success" ? (
                <motion.div
                  key="ok"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex min-h-[520px] flex-col items-center justify-center text-center"
                  role="status"
                  aria-live="polite"
                >
                  <svg viewBox="0 0 52 52" className="h-20 w-20 text-cyan-300" aria-hidden="true">
                    <motion.circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
                    <motion.path d="M15 27l7 7 15-15" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.6, duration: 0.5 }} />
                  </svg>
                  <h3 className="mt-6 font-display text-3xl font-semibold">Enquiry received</h3>
                  <p className="mt-3 max-w-sm text-white/65">
                    Thank you! Our team will contact you shortly.
                    {status.acknowledged && " A confirmation email is on its way to your inbox."}
                  </p>
                  <p className="mt-5 rounded-full border border-white/15 px-4 py-2 font-mono text-sm">Reference: {status.reference}</p>
                  <button onClick={() => setStatus({ kind: "idle" })} className="mt-8 text-sm text-cyan-300 underline-offset-4 hover:underline">
                    Send another enquiry
                  </button>
                </motion.div>
              ) : (
                <motion.form key="form" ref={formRef} noValidate onSubmit={onSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-4 sm:grid-cols-2">
                  <p className="text-xs text-white/45 sm:col-span-2">Fields marked <span className="text-cyan-300">*</span> are required.</p>

                  <div className="relative">
                    <input id="fullName" name="fullName" placeholder="Full Name" autoComplete="name" value={v.fullName} onChange={(e) => set("fullName", e.target.value)} onBlur={() => blur("fullName")} className={fieldCls("fullName")} required {...aria("fullName")} />
                    <Float k="fullName" label="Full Name" />
                    <Err k="fullName" />
                  </div>
                  <div className="relative">
                    <input id="email" name="email" type="email" inputMode="email" placeholder="Email" autoComplete="email" value={v.email} onChange={(e) => set("email", e.target.value)} onBlur={() => blur("email")} className={fieldCls("email")} required {...aria("email")} />
                    <Float k="email" label="Email Address" />
                    <Err k="email" />
                  </div>
                  <div className="relative">
                    <input id="phone" name="phone" type="tel" inputMode="tel" placeholder="Phone" autoComplete="tel" value={v.phone} onChange={(e) => set("phone", e.target.value)} onBlur={() => blur("phone")} className={fieldCls("phone")} required {...aria("phone")} />
                    <Float k="phone" label="Phone Number" />
                    <Err k="phone" />
                  </div>
                  <div className="relative">
                    <select
                      id="service"
                      name="service"
                      value={v.service}
                      onChange={(e) => set("service", e.target.value)}
                      onBlur={() => blur("service")}
                      className={`${fieldCls("service")} appearance-none pr-10 ${v.service ? "" : "text-white/40"}`}
                      required
                      {...aria("service")}
                    >
                      <option value="" disabled className="bg-navy-900">Select a service</option>
                      {serviceOptions.map((o) => (
                        <option key={o.value} value={o.value} className="bg-navy-900 text-white">{o.label}</option>
                      ))}
                    </select>
                    <label htmlFor="service" className="pointer-events-none absolute left-4 top-2 text-[11px] font-medium uppercase tracking-wider text-white/45">
                      Service Interested In<span className="text-cyan-300"> *</span>
                    </label>
                    <Icon name="chevronRight" className="pointer-events-none absolute right-4 top-[1.35rem] h-4 w-4 rotate-90 text-white/50" />
                    <Err k="service" />
                  </div>

                  <div className="relative">
                    <input
                      id="indos"
                      name="indos"
                      placeholder="INDOS"
                      value={v.indos}
                      disabled={v.noIndos}
                      maxLength={12}
                      autoCapitalize="characters"
                      onChange={(e) => set("indos", e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
                      onBlur={() => blur("indos")}
                      className={`${fieldCls("indos")} font-mono uppercase tracking-wider disabled:opacity-40`}
                      {...aria("indos")}
                    />
                    <Float k="indos" label="INDOS Number" required={!v.noIndos} />
                    <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-sm text-white/60">
                      <input
                        type="checkbox"
                        checked={v.noIndos}
                        onChange={(e) => {
                          const next = { ...v, noIndos: e.target.checked, indos: e.target.checked ? "" : v.indos };
                          setV(next);
                          setErrors(validate(next));
                        }}
                        className="h-4 w-4 accent-cyan-300"
                      />
                      I don&apos;t have an INDOS number yet
                    </label>
                    <Err k="indos" />
                  </div>

                  <div className="relative">
                    <input
                      id="dob"
                      name="dob"
                      type="date"
                      value={v.dob}
                      min="1940-01-01"
                      max={new Date().toISOString().slice(0, 10)}
                      autoComplete="bday"
                      onChange={(e) => set("dob", e.target.value)}
                      onBlur={() => blur("dob")}
                      className={`${fieldCls("dob")} [color-scheme:dark]`}
                      required
                      {...aria("dob")}
                    />
                    <label htmlFor="dob" className="pointer-events-none absolute left-4 top-2 text-[11px] font-medium uppercase tracking-wider text-white/45">
                      Date of Birth<span className="text-cyan-300"> *</span>
                    </label>
                    <p className="mt-2 text-sm text-white/45">As per your INDOS / CDC records</p>
                    <Err k="dob" />
                  </div>

                  <div className="relative sm:col-span-2">
                    <input id="subject" name="subject" placeholder="Subject" value={v.subject} onChange={(e) => set("subject", e.target.value)} onBlur={() => blur("subject")} className={fieldCls("subject")} required {...aria("subject")} />
                    <Float k="subject" label="Subject" />
                    <Err k="subject" />
                  </div>
                  <div className="relative sm:col-span-2">
                    <textarea id="message" name="message" rows={5} placeholder="Message" value={v.message} onChange={(e) => set("message", e.target.value)} onBlur={() => blur("message")} className={`${fieldCls("message")} resize-y`} required maxLength={4000} data-lenis-prevent {...aria("message")} />
                    <Float k="message" label="Message / Enquiry Details" />
                    <div className="flex justify-between">
                      <Err k="message" />
                      <span className="ml-auto mt-1.5 text-xs text-white/35">{v.message.length}/4000</span>
                    </div>
                  </div>

                  {/* Honeypot — hidden from people, tempting for bots */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label htmlFor="website">Website</label>
                    <input id="website" name="website" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website", e.target.value)} />
                  </div>

                  {TURNSTILE_KEY && <div className="cf-turnstile sm:col-span-2" data-sitekey={TURNSTILE_KEY} data-theme="dark" />}

                  <AnimatePresence>
                    {status.kind === "error" && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="sm:col-span-2" role="alert">
                        <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-100">
                          <p>{status.message}</p>
                          <a href={whatsappLink("Hello, I tried to send an enquiry from your website.")} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-red-50 underline">
                            <Icon name="whatsapp" className="h-4 w-4" /> Contact us on WhatsApp instead
                          </a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex flex-col-reverse items-start justify-between gap-4 pt-2 sm:col-span-2 sm:flex-row sm:items-center">
                    <p className="text-xs leading-relaxed text-white/40">
                      By submitting, you agree to our <a href="/privacy" className="underline hover:text-white">Privacy Policy</a>.
                    </p>
                    <button
                      type="submit"
                      disabled={status.kind === "submitting"}
                      className="group relative inline-flex min-w-[200px] items-center justify-center gap-3 overflow-hidden rounded-full bg-cyan-300 px-8 py-4 font-semibold text-navy-950 transition hover:bg-white disabled:cursor-wait disabled:opacity-80"
                    >
                      {status.kind === "submitting" ? (
                        <>
                          <span className="h-5 w-5 animate-spin rounded-full border-2 border-navy-950/30 border-t-navy-950" aria-hidden="true" />
                          Sending…
                        </>
                      ) : (
                        <>
                          Send Enquiry
                          <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </>
                      )}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
