"use client";
import { site, whatsappLink } from "@/content/site";
import { SectionLabel } from "@/components/ui/motion";
import { Icon } from "@/components/ui/Icon";
import { MagneticButton } from "@/components/ui/Magnetic";

export function Contact() {
  const c = site.contact;
  const socials = site.social.filter((s) => s.href);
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
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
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

            <div data-reveal className="rounded-[26px] border border-navy-900/10 p-7">
              <Icon name="pin" className="h-6 w-6 text-ocean-600" />
              <p className="label mt-8 text-navy-900/50">Office</p>
              <address className="mt-2 not-italic leading-relaxed">
                {c.address.map((l) => (
                  <span key={l} className="block">{l}</span>
                ))}
              </address>
              {c.addressIsPlaceholder && <p className="mt-2 text-xs text-navy-900/40">Address placeholder — to be updated</p>}
            </div>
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
              {c.hoursArePlaceholder && <p className="mt-2 text-xs text-navy-900/40">Hours placeholder — to be confirmed</p>}
            </div>
          </div>

          <div data-reveal className="relative min-h-[380px] overflow-hidden rounded-[26px] bg-navy-900 lg:col-span-5">
            {c.mapEmbedUrl ? (
              <iframe
                src={c.mapEmbedUrl}
                title={`${site.name} office location on Google Maps`}
                className="absolute inset-0 h-full w-full grayscale-[40%]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <MapPlaceholder />
            )}
            {socials.length > 0 && (
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl border border-white/10 bg-navy-950/70 p-4 text-white backdrop-blur-md">
                <span className="label text-white/60">Follow us</span>
                <ul className="flex gap-2">
                  {socials.map((s) => (
                    <li key={s.label}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 transition hover:bg-white hover:text-navy-950">
                        <Icon name={s.icon} className="h-[18px] w-[18px]" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function MapPlaceholder() {
  return (
    <div className="absolute inset-0">
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <pattern id="map-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="#ffffff" strokeOpacity=".06" />
          </pattern>
        </defs>
        <rect width="400" height="400" fill="url(#map-grid)" />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M-20 ${60 + i * 40} C 80 ${30 + i * 40}, 160 ${100 + i * 40}, 260 ${60 + i * 40} S 420 ${40 + i * 40}, 440 ${70 + i * 40}`} fill="none" stroke="#67e8f9" strokeOpacity={0.06 + (i % 3) * 0.04} />
        ))}
      </svg>
      <div className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 text-center text-white">
        <span className="relative mx-auto grid h-14 w-14 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-cyan-300/30" />
          <span className="relative grid h-14 w-14 place-items-center rounded-full bg-cyan-300 text-navy-950">
            <Icon name="pin" className="h-6 w-6" />
          </span>
        </span>
        <p className="mt-4 font-medium">Map coming soon</p>
        <p className="mt-1 max-w-[240px] text-xs text-white/50">Add a Google Maps embed URL (NEXT_PUBLIC_MAP_EMBED_URL) to show the office location.</p>
      </div>
    </div>
  );
}
