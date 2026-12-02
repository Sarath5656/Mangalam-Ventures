"use client";
import { site, whatsappLink } from "@/content/site";
import { SectionLabel } from "@/components/ui/motion";
import { Icon } from "@/components/ui/Icon";
import { MagneticButton } from "@/components/ui/Magnetic";

export function Contact() {
  const c = site.contact;
  const hasMap = Boolean(c.mapEmbedUrl);
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative z-10 bg-white text-navy-900">
      <div className="container-x py-24 md:py-36">
        <SectionLabel no="05">Contact</SectionLabel>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-8">
          <h2 id="contact-title" data-reveal className="h-section max-w-[13ch]">
            Let&apos;s chart your <span className="serif-accent text-ocean-600">next step.</span>
          </h2>
          <div data-reveal>
            <MagneticButton href="#enquiry" variant="dark" className="!px-8 !py-4 text-base" icon={<Icon name="arrowUpRight" className="h-5 w-5" />}>
              Request a Consultation
            </MagneticButton>
          </div>
        </div>

        <div className="mt-16 grid gap-5 lg:grid-cols-12">
          <div className={`grid gap-5 sm:grid-cols-2 ${hasMap ? "lg:col-span-7" : "lg:col-span-12"}`}>
            <div data-reveal className="rounded-[26px] bg-navy-900 p-7 text-white sm:col-span-2">
              <p className="label text-cyan-300">Organisation</p>
              <p className="mt-3 font-display text-3xl font-semibold">{site.name}</p>
              <p className="mt-1 text-white/60">{site.descriptor}</p>
              <p className="mt-4 text-sm text-white/50">{site.tagline.join("  ·  ")}</p>
            </div>

            <a data-reveal href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="group rounded-[26px] border border-navy-900/10 p-7 transition hover:border-navy-900 hover:bg-navy-900 hover:text-white">
              <Icon name="whatsapp" className="h-6 w-6 text-ocean-600 group-hover:text-cyan-300" />
              <p className="label mt-8 text-navy-900/50 group-hover:text-white/50">Phone · WhatsApp</p>
              <p className="mt-2 font-display text-2xl font-semibold">{c.whatsappDisplay}</p>
              <p className="mt-1 text-sm text-navy-900/55 group-hover:text-white/60">DM us for pricing &amp; quick help</p>
            </a>
            <a data-reveal href={`mailto:${c.email}`} className="group rounded-[26px] border border-navy-900/10 p-7 transition hover:border-navy-900 hover:bg-navy-900 hover:text-white">
              <Icon name="mail" className="h-6 w-6 text-ocean-600 group-hover:text-cyan-300" />
              <p className="label mt-8 text-navy-900/50 group-hover:text-white/50">Email</p>
              <p className="mt-2 break-all font-display text-xl font-semibold">{c.email}</p>
              <p className="mt-1 text-sm text-navy-900/55 group-hover:text-white/60">We reply as soon as possible</p>
            </a>

            {c.address.length > 0 && (
              <div data-reveal className="rounded-[26px] border border-navy-900/10 p-7">
                <Icon name="pin" className="h-6 w-6 text-ocean-600" />
                <p className="label mt-8 text-navy-900/50">Office</p>
                <address className="mt-2 not-italic leading-relaxed">
                  {c.address.map((l) => (
                    <span key={l} className="block">{l}</span>
                  ))}
                </address>
              </div>
            )}
            {c.hours.length > 0 && (
              <div data-reveal className="rounded-[26px] border border-navy-900/10 p-7">
                <Icon name="clock" className="h-6 w-6 text-ocean-600" />
                <p className="label mt-8 text-navy-900/50">Business hours</p>
                <dl className="mt-2 space-y-1.5">
                  {c.hours.map((h) => (
                    <div key={h.days}>
                      <dt className="text-sm text-navy-900/55">{h.days}</dt>
                      <dd className="font-medium">{h.time}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>

          {hasMap && (
            <div data-reveal className="relative min-h-[380px] overflow-hidden rounded-[26px] bg-navy-900 lg:col-span-5">
              <iframe
                src={c.mapEmbedUrl}
                title={`${site.name} office location on Google Maps`}
                className="absolute inset-0 h-full w-full grayscale-[40%]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
