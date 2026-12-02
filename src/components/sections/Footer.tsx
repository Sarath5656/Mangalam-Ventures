"use client";
import { site, whatsappLink } from "@/content/site";
import { services } from "@/content/services";
import { Logo } from "@/components/ui/Logo";
import { Icon } from "@/components/ui/Icon";
import { useMedia } from "@/components/providers/MediaContext";

export function Footer({ base = "" }: { base?: string }) {
  const media = useMedia();
  const year = new Date().getFullYear();
  const socials = site.social.filter((s) => s.href);
  return (
    <footer className="relative z-10 overflow-hidden bg-navy-950 text-white">
      <div className="container-x pt-20">
        <div className="grid gap-12 border-b border-white/10 pb-16 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo variant="full" src={media.logo} />
            <p className="mt-6 max-w-sm leading-relaxed text-white/55">
              Genuine, end-to-end support for seafarers with DG Shipping related processes — {site.tagline.join(" · ").toLowerCase()}.
            </p>
            {socials.length > 0 && (
              <ul className="mt-6 flex gap-2">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 transition hover:bg-white hover:text-navy-950">
                      <Icon name={s.icon} className="h-[18px] w-[18px]" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav aria-label="Footer quick links" className="lg:col-span-2">
            <p className="label text-white/40">Explore</p>
            <ul className="mt-5 space-y-2.5">
              {[{ label: "Home", href: "#top" }, ...site.nav, { label: "Enquiry", href: "#enquiry" }].map((n) => (
                <li key={n.href}><a href={`${base}${n.href}`} className="text-white/70 transition hover:text-white">{n.label}</a></li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer services" className="lg:col-span-3">
            <p className="label text-white/40">Services</p>
            <ul className="mt-5 space-y-2.5">
              {services.map((s) => (
                <li key={s.slug}><a href={`/services/${s.slug}`} className="text-white/70 transition hover:text-white">{s.title}</a></li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className="label text-white/40">Contact</p>
            <ul className="mt-5 space-y-3 text-white/70">
              <li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-white"><Icon name="whatsapp" className="h-4 w-4 text-cyan-300" />{site.contact.whatsappDisplay}</a></li>
              <li><a href={`tel:${site.contact.phoneTel}`} className="flex items-center gap-3 hover:text-white"><Icon name="phone" className="h-4 w-4 text-cyan-300" />{site.contact.phoneDisplay}</a></li>
              <li><a href={`mailto:${site.contact.email}`} className="flex items-center gap-3 break-all hover:text-white"><Icon name="mail" className="h-4 w-4 shrink-0 text-cyan-300" />{site.contact.email}</a></li>
              {site.contact.address.length > 0 && (
                <li className="flex items-start gap-3"><Icon name="pin" className="mt-1 h-4 w-4 shrink-0 text-cyan-300" />{site.contact.address.join(", ")}</li>
              )}
            </ul>
            <a href={site.dgShipping.home} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm text-cyan-300 hover:text-white">
              DG Shipping (official) <Icon name="external" className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="pointer-events-none select-none whitespace-nowrap pt-10 text-center font-display text-[15.5vw] font-bold leading-[0.8] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,.12)]"
        >
          <span className="font-deva">{site.nameDevanagari}</span> {site.nameLatinTail}
        </p>

        <div className="flex flex-col gap-4 border-t border-white/10 py-8 text-sm text-white/45 md:flex-row md:items-center md:justify-between">
          <p>© {year} {site.name}. All rights reserved.</p>
          <p className="max-w-xl text-xs md:text-center">Independent marine consultancy — not affiliated with DG Shipping or any government body.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li><a href="/privacy" className="hover:text-white">Privacy Policy</a></li>
            <li><a href="/terms" className="hover:text-white">Terms &amp; Conditions</a></li>
            <li><a href="/admin/login" rel="nofollow" className="inline-flex items-center gap-1.5 hover:text-white"><Icon name="shield" className="h-3.5 w-3.5" />Admin login</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
