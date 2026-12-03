"use client";
import { Icon } from "@/components/ui/Icon";

const steps = [
  { t: "Reach out", d: "Message us on WhatsApp or send an enquiry with your INDOS number and the service you need.", icon: "whatsapp" },
  { t: "Requirement review", d: "We check your current documents and explain exactly what the official process requires for your case.", icon: "doc" },
  { t: "Preparation", d: "We help organise documents, fill forms correctly and prepare everything before submission.", icon: "profile" },
  { t: "Application support", d: "We assist you through the online application on the official portals — step by step.", icon: "cas" },
  { t: "Follow-up", d: "We stay with you, tracking status and answering questions until the process is complete.", icon: "check" },
] as const;

/**
 * Responsive grid (1 → 2 → 3 columns). Cards reveal on scroll via the shared
 * [data-reveal] system, so nothing is pinned and no content is ever clipped
 * on short or narrow screens.
 */
export function Process() {
  return (
    <section aria-labelledby="process-title" className="relative z-10 bg-mist text-navy-900">
      <div className="container-x py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p data-reveal className="label text-ocean-600">How we work</p>
            <h2 id="process-title" data-reveal className="h-section mt-4 max-w-[14ch]">
              Five clear steps, <span className="serif-accent text-ocean-600">zero confusion.</span>
            </h2>
          </div>
          <p data-reveal className="max-w-sm text-navy-900/65">
            The same transparent process for every service — so you always know what happens next.
          </p>
        </div>

        <div className="mt-8 h-px w-full bg-navy-900/10" />

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
          {steps.map((s, i) => (
            <li
              key={s.t}
              data-reveal
              data-reveal-delay={String((i % 3) * 0.08)}
              className="group relative flex min-h-[250px] flex-col justify-between rounded-[26px] border border-navy-900/10 bg-white p-6 transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_24px_60px_-30px_rgba(10,22,40,.35)] md:min-h-[300px] md:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="font-display text-[4.5rem] font-semibold leading-[0.8] tracking-tighter text-navy-900/[0.08] md:text-[5.5rem]">
                  0{i + 1}
                </span>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-navy-900 text-cyan-300 transition-transform duration-500 group-hover:rotate-[-8deg] md:h-14 md:w-14">
                  <Icon name={s.icon} className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-10">
                <h3 className="font-display text-2xl font-semibold tracking-tight md:text-[1.75rem]">{s.t}</h3>
                <p className="mt-3 leading-relaxed text-navy-900/65">{s.d}</p>
              </div>
            </li>
          ))}
          <li
            data-reveal
            data-reveal-delay="0.16"
            className="flex min-h-[250px] flex-col justify-end rounded-[26px] bg-navy-900 p-6 text-white md:min-h-[300px] md:p-8"
          >
            <p className="font-serif text-4xl italic leading-tight">Ready when you are.</p>
            <a href="#enquiry" className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 font-medium text-navy-950 transition hover:bg-cyan-200">
              Start an enquiry <Icon name="arrow" className="h-4 w-4" />
            </a>
          </li>
        </ol>
      </div>
    </section>
  );
}
