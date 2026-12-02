"use client";
import Image from "next/image";
import { site } from "@/content/site";
import { services } from "@/content/services";
import { Counter, ScrubText, SectionLabel } from "@/components/ui/motion";
import { Emblem } from "@/components/ui/Logo";
import { Icon } from "@/components/ui/Icon";
import { useMedia } from "@/components/providers/MediaContext";

export function About() {
  const media = useMedia();
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative z-10 -mt-px rounded-t-[2rem] bg-sand text-navy-900 shadow-[0_-30px_80px_rgba(0,0,0,.35)] md:rounded-t-[3rem]"
    >
      {/* Service marquee */}
      <div className="overflow-hidden border-b border-navy-900/10 py-6" aria-hidden="true">
        <div className="animate-marquee flex w-max gap-10 whitespace-nowrap font-display text-[clamp(1.6rem,3.4vw,3rem)] font-semibold tracking-tight [--marquee-duration:60s]">
          {[...services, ...services].map((s, i) => (
            <span key={i} className="flex items-center gap-10">
              <span className={i % 2 ? "text-transparent [-webkit-text-stroke:1px_#07142b]" : ""}>{s.title}</span>
              <span className="h-2.5 w-2.5 rounded-full bg-ocean-500" />
            </span>
          ))}
        </div>
      </div>

      <div className="container-x py-24 md:py-36">
        <SectionLabel no="01">About us</SectionLabel>
        <h2 id="about-title" className="sr-only">About {site.name}</h2>

        <ScrubText
          className="mt-8 max-w-[22ch] font-display text-[clamp(1.9rem,4.6vw,4.4rem)] font-medium leading-[1.04] tracking-[-0.03em]"
          text="We stand beside seafarers through every document, renewal and next step — so you can focus on the voyage ahead."
        />

        <div className="mt-20 grid gap-12 lg:mt-28 lg:grid-cols-12 lg:gap-16">
          {/* Visual */}
          <div className="overflow-hidden rounded-[28px] lg:col-span-5">
            <div data-reveal="clip" className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-navy-900">
              <div data-speed="-0.12" className="absolute inset-[-12%_0]">
                {media.about ? (
                  <Image src={media.about} alt={`${site.name} — maritime support`} fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
                ) : (
                  <AboutArt logo={media.logo} />
                )}
              </div>
              <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/15 bg-navy-950/60 p-5 text-white backdrop-blur-md">
                <p className="label text-cyan-200">Our promise</p>
                <p className="mt-2 font-serif text-2xl italic leading-tight">“{site.motto}.”</p>
              </div>
            </div>
          </div>

          {/* Copy */}
          <div className="lg:col-span-7">
            <div data-reveal className="max-w-2xl space-y-5 text-lg leading-relaxed text-navy-900/75">
              <p>
                <strong className="text-navy-900">{site.name}</strong> is a marine consultancy dedicated to supporting the
                seafaring community. We help seafarers — from freshers taking their first steps to experienced officers —
                navigate the documentation and online processes connected with the Directorate General of Shipping.
              </p>
              <p>
                From CDC and COC renewals to SID applications, CAS 2.0 registration, e-learning modules, DG profile updates
                and INDOS record checks, we explain what is required, prepare it carefully and stay with you until it is done.
              </p>
              <p className="rounded-2xl border border-dashed border-navy-900/25 bg-white/60 p-4 text-base text-navy-900/55">
                <span className="label mb-1 block text-ocean-600">Placeholder</span>
                Add a short paragraph about the founder/team, years of professional experience and office location here
                (edit <code className="text-sm">src/components/sections/About.tsx</code>).
              </p>
            </div>

            <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-navy-900/10 bg-navy-900/10 md:grid-cols-4">
              {site.stats.map((s, i) => (
                <div key={s.label} data-reveal data-reveal-delay={String(i * 0.08)} className="bg-sand p-6">
                  <dd className="font-display text-5xl font-semibold tracking-tight text-navy-900">
                    <Counter value={s.value} suffix={s.suffix} />
                  </dd>
                  <dt className="mt-2 text-sm text-navy-900/60">{s.label}</dt>
                </div>
              ))}
            </dl>

            <div className="mt-12 grid gap-4 md:grid-cols-2">
              <article data-reveal className="rounded-3xl bg-navy-900 p-8 text-white">
                <Icon name="compass" className="h-7 w-7 text-cyan-300" />
                <h3 className="mt-6 font-display text-2xl font-semibold">Our mission</h3>
                <p className="mt-3 leading-relaxed text-white/70">
                  To give every seafarer honest, reliable and end-to-end support with their maritime documentation —
                  making official processes clear, accurate and stress-free.
                </p>
              </article>
              <article data-reveal data-reveal-delay="0.1" className="rounded-3xl border border-navy-900/10 bg-white p-8">
                <Icon name="arrowUpRight" className="h-7 w-7 text-ocean-600" />
                <h3 className="mt-6 font-display text-2xl font-semibold">Our vision</h3>
                <p className="mt-3 leading-relaxed text-navy-900/70">
                  A stronger maritime future where seafarers can grow their careers with confidence — {site.tagline.join(", ").toLowerCase()}.
                </p>
              </article>
            </div>
          </div>
        </div>

        {/* Commitments */}
        <div className="mt-24 md:mt-36">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h3 data-reveal className="max-w-[16ch] font-display text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-none tracking-tight">
              Safety, compliance and <span className="serif-accent text-ocean-600">genuine support.</span>
            </h3>
            <p data-reveal className="max-w-md text-navy-900/65">
              Accuracy matters at sea and on paper. We follow the official requirements, never cut corners, and keep you
              informed at every stage.
            </p>
          </div>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {site.values.map((v, i) => (
              <li
                key={v.title}
                data-reveal
                data-reveal-delay={String(i * 0.08)}
                className="group relative overflow-hidden rounded-3xl border border-navy-900/10 bg-white p-7 transition-colors duration-500 hover:bg-navy-900 hover:text-white"
              >
                <span className="font-mono text-xs text-ocean-600 group-hover:text-cyan-300">0{i + 1}</span>
                <h4 className="mt-10 font-display text-xl font-semibold">{v.title}</h4>
                <p className="mt-3 text-sm leading-relaxed text-navy-900/65 transition-colors group-hover:text-white/70">{v.body}</p>
                <Icon name="arrowUpRight" className="absolute right-6 top-6 h-5 w-5 -translate-x-2 translate-y-2 opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function AboutArt({ logo }: { logo: string | null }) {
  return (
    <div className="absolute inset-0 grid place-items-center overflow-hidden bg-[radial-gradient(120%_80%_at_50%_110%,#1665c4_0%,#07142b_60%)]">
      <svg className="absolute inset-0 h-full w-full opacity-40" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M0 ${260 + i * 18} Q 100 ${240 + i * 18} 200 ${260 + i * 18} T 400 ${260 + i * 18}`} fill="none" stroke="#67e8f9" strokeOpacity={0.15 + i * 0.04} />
        ))}
      </svg>
      {logo ? (
        <div className="relative -mt-16 rounded-3xl bg-white p-6 shadow-[0_30px_80px_rgba(34,211,238,.25)]">
          <Image src={logo} alt="" width={311} height={194} className="h-auto w-[220px] sm:w-[260px]" />
        </div>
      ) : (
        <Emblem className="relative h-48 w-48 text-white drop-shadow-[0_20px_60px_rgba(34,211,238,.35)]" />
      )}
    </div>
  );
}
