"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { site, whatsappLink } from "@/content/site";
import { Logo } from "@/components/ui/Logo";
import { Icon } from "@/components/ui/Icon";
import { MagneticButton } from "@/components/ui/Magnetic";
import { useMedia } from "@/components/providers/MediaContext";
import { getLenis } from "@/lib/scroll";

/** `base` = "" on the home page, "/" on sub-pages so anchors resolve to the home page. */
export function Nav({ base = "" }: { base?: string }) {
  const media = useMedia();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > last && y > 400);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sections = site.nav.map((n) => document.querySelector(n.href)).filter(Boolean) as Element[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    const l = getLenis();
    if (open) {
      l?.stop();
      document.body.style.overflow = "hidden";
    } else {
      l?.start();
      document.body.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded bg-white px-4 py-2 text-navy-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-out-expo ${hidden && !open ? "-translate-y-full" : ""}`}
      >
        <div
          className={`container-x flex h-[var(--header-h)] items-center justify-between transition-all duration-500 ${
            scrolled ? "mt-3 w-[calc(100%-1.5rem)] rounded-full border border-white/10 bg-navy-950/90 shadow-[0_10px_40px_rgba(4,11,24,.25)] backdrop-blur-xl md:max-w-[1340px]" : ""
          }`}
        >
          <a href={`${base}#top`} className="relative z-10 shrink-0" aria-label={`${site.name} home`}>
            <Logo src={media.logo} headerSrc={media.logoHeader} compact={scrolled} />
          </a>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1 backdrop-blur-md">
              {site.nav.map((n) => (
                <li key={n.href}>
                  <a
                    href={`${base}${n.href}`}
                    className={`relative block rounded-full px-4 py-2 text-sm transition-colors ${active === n.href ? "text-navy-950" : "text-white/75 hover:text-white"}`}
                  >
                    {active === n.href && (
                      <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                    )}
                    <span className="relative">{n.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={whatsappLink("Hello Mangalam Ventures, I'd like to know more about your services.")}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-11 w-11 place-items-center rounded-full border border-white/15 text-white transition hover:bg-white hover:text-navy-950 sm:grid"
              aria-label="Chat on WhatsApp"
            >
              <Icon name="whatsapp" />
            </a>
            <div className="hidden sm:block">
              <MagneticButton href={`${base}#enquiry`} className="!py-2.5 text-sm" icon={<Icon name="arrowUpRight" className="h-4 w-4" />}>
                Get in Touch
              </MagneticButton>
            </div>
            <button
              onClick={() => setOpen((o) => !o)}
              className="relative z-[60] grid h-11 w-11 place-items-center rounded-full bg-white text-navy-950 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              <span className="relative block h-3 w-5">
                <span className={`absolute left-0 h-[2px] w-5 bg-current transition-all duration-300 ${open ? "top-[5px] rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-[2px] w-5 bg-current transition-all duration-300 ${open ? "top-[5px] -rotate-45" : "top-[10px]"}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[55] flex flex-col bg-navy-950 px-6 pb-10 pt-28 text-white lg:hidden"
            initial={{ clipPath: "circle(0% at calc(100% - 44px) 36px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 44px) 36px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 44px) 36px)" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <ul className="space-y-1">
              {[{ label: "Home", href: "#top" }, ...site.nav, { label: "Enquiry", href: "#enquiry" }].map((n, i) => (
                <motion.li key={n.href} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                  <a href={`${base}${n.href}`} onClick={() => setOpen(false)} className="flex items-baseline gap-4 py-2 font-display text-4xl font-semibold tracking-tight">
                    <span className="font-mono text-xs text-cyan-300">0{i + 1}</span>
                    {n.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div className="mt-auto space-y-2 text-white/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
              <a className="block" href={`tel:${site.contact.phoneTel}`}>{site.contact.phoneDisplay}</a>
              <a className="block" href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
