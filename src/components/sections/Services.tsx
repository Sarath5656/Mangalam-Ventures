"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { services, type Service } from "@/content/services";
import { whatsappLink } from "@/content/site";
import { SectionLabel } from "@/components/ui/motion";
import { Icon } from "@/components/ui/Icon";
import { ServiceVisual } from "@/components/ui/ServiceVisual";
import { useMedia } from "@/components/providers/MediaContext";
import { enquireAbout, getLenis, scrollToTarget } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Services() {
  const root = useRef<HTMLElement>(null);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const open = services.find((s) => s.slug === openSlug) ?? null;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(".svc-card", { opacity: 0, y: 80, rotateX: -18, transformPerspective: 1200, transformOrigin: "50% 0%" });
        ScrollTrigger.batch(".svc-card", {
          start: "top 90%",
          once: true,
          onEnter: (els) =>
            gsap.to(els, { opacity: 1, y: 0, rotateX: 0, duration: 1.2, ease: "expo.out", stagger: 0.12, overwrite: true }),
        });
      });
    },
    { scope: root },
  );

  // Deep link: /#service-<slug> opens the panel
  useEffect(() => {
    const m = location.hash.match(/^#service-(.+)$/);
    if (m && services.some((s) => s.slug === m[1])) {
      scrollToTarget("#services");
      setTimeout(() => setOpenSlug(m[1]), 700);
    }
  }, []);

  return (
    <section ref={root} id="services" aria-labelledby="services-title" className="relative z-10 bg-navy-950 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_30%_at_15%_0%,rgba(43,127,224,.25),transparent),radial-gradient(40%_30%_at_100%_60%,rgba(34,211,238,.08),transparent)]" />
      <div className="container-x relative py-24 md:py-36">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32 [@media(max-height:820px)]:!static">
              <SectionLabel no="02" tone="light">Services</SectionLabel>
              <h2 id="services-title" data-reveal className="h-section mt-6">
                Complete support for your <span className="serif-accent text-cyan-200">maritime journey.</span>
              </h2>
              <p data-reveal className="mt-6 max-w-sm leading-relaxed text-white/60">
                Nine focused services covering the documentation seafarers deal with most. Choose a service to see what&apos;s
                included and what you may need.
              </p>
              <div data-reveal className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-sm text-white/70">
                <p className="flex items-center gap-2 font-medium text-white">
                  <Icon name="info" className="h-4 w-4 text-cyan-300" /> Pricing
                </p>
                <p className="mt-1.5">Prices are shared on request — message us on WhatsApp and we&apos;ll give you the best price.</p>
                <a
                  href={whatsappLink("Hello, I'd like to know the price for your services.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-cyan-300 hover:text-white"
                >
                  <Icon name="whatsapp" className="h-4 w-4" /> Ask for a price
                </a>
              </div>
            </div>
          </div>

          <ul className="grid gap-5 sm:grid-cols-2 lg:col-span-8" style={{ perspective: 1400 }}>
            {services.map((s) => (
              <li key={s.slug} className="svc-card">
                <ServiceCard service={s} onOpen={() => setOpenSlug(s.slug)} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <AnimatePresence>{open && <ServicePanel service={open} onClose={() => setOpenSlug(null)} />}</AnimatePresence>
    </section>
  );
}

function ServiceCard({ service, onOpen }: { service: Service; onOpen: () => void }) {
  const media = useMedia();
  const card = useRef<HTMLDivElement>(null);
  const glare = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = card.current!.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(card.current, { rotateY: px * 10, rotateX: -py * 10, duration: 0.6, ease: "power3.out" });
    gsap.to(glare.current, { opacity: 1, x: px * 160, y: py * 160, duration: 0.6 });
  };
  const onLeave = () => {
    gsap.to(card.current, { rotateY: 0, rotateX: 0, duration: 1, ease: "elastic.out(1,0.5)" });
    gsap.to(glare.current, { opacity: 0, duration: 0.6 });
  };

  return (
    <div ref={card} onPointerMove={onMove} onPointerLeave={onLeave} className="group h-full [transform-style:preserve-3d]">
    <motion.div
      layoutId={`svc-${service.slug}`}
      className="relative flex h-full flex-col overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.035] transition-colors duration-500 group-hover:border-white/25"
    >
      <div ref={glare} className="pointer-events-none absolute left-1/2 top-1/2 z-20 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-200/15 opacity-0 blur-3xl" />
      <motion.div layoutId={`svc-img-${service.slug}`} className="relative overflow-hidden">
        <ServiceVisual
          service={service}
          src={media.services[service.slug]}
          className="aspect-[16/10] transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.06]"
          sizes="(min-width:1024px) 30vw, (min-width:640px) 50vw, 100vw"
        />
        {service.isNew && (
          <span className="absolute right-4 top-4 rounded-full bg-amber-300 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-navy-950">New</span>
        )}
      </motion.div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-cyan-300">{service.no}</span>
          <span className="h-px flex-1 bg-white/10" />
          <Icon name={service.icon} className="h-5 w-5 text-white/50" />
        </div>
        <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight">{service.title}</h3>
        <p className="mt-2 flex-1 text-[15px] leading-relaxed text-white/60">{service.short}</p>
        <button
          onClick={onOpen}
          className="mt-6 inline-flex w-fit items-center gap-3 rounded-full border border-white/15 py-2 pl-5 pr-2 text-sm font-medium transition-colors duration-300 hover:border-white hover:bg-white hover:text-navy-950"
          aria-haspopup="dialog"
          aria-label={`Learn more about ${service.title}`}
        >
          Learn More
          <span className="grid h-8 w-8 place-items-center rounded-full bg-white/10 transition-transform duration-500 group-hover:rotate-[-45deg]">
            <Icon name="arrow" className="h-4 w-4" />
          </span>
        </button>
      </div>
    </motion.div>
    </div>
  );
}

function ServicePanel({ service, onClose }: { service: Service; onClose: () => void }) {
  const media = useMedia();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const lenis = getLenis();
    lenis?.stop();
    document.body.style.overflow = "hidden";
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      // Return focus without jumping the page back to the card.
      prev?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <motion.div className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby={`panel-${service.slug}`}>
      <motion.button
        aria-label="Close"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-navy-950/80 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.div
        layoutId={`svc-${service.slug}`}
        className="relative max-h-[92svh] w-full max-w-5xl overflow-hidden rounded-t-[28px] border border-white/10 bg-navy-900 text-white sm:rounded-[28px]"
        transition={{ type: "spring", stiffness: 260, damping: 32 }}
      >
        <div className="max-h-[92svh] overflow-y-auto" data-lenis-prevent>
          <div className="grid md:grid-cols-2">
            <motion.div layoutId={`svc-img-${service.slug}`} className="relative">
              <ServiceVisual
                service={service}
                src={media.services[service.slug]}
                fit="contain"
                className="aspect-[4/3] md:aspect-auto md:h-full md:min-h-[520px]"
                sizes="(min-width:768px) 50vw, 100vw"
              />
            </motion.div>
            <motion.div
              className="p-7 sm:p-10"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <p className="label text-cyan-300">Service {service.no}{service.isNew ? " · New" : ""}</p>
              <h3 id={`panel-${service.slug}`} className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                {service.title}
              </h3>
              <p className="mt-4 leading-relaxed text-white/70">{service.intro}</p>

              <h4 className="label mt-8 text-white/50">What&apos;s included</h4>
              <ul className="mt-3 space-y-2.5">
                {service.includes.map((i) => (
                  <li key={i} className="flex gap-3 text-[15px] text-white/85">
                    <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" /> {i}
                  </li>
                ))}
              </ul>

              <h4 className="label mt-8 text-white/50">You may need</h4>
              <ul className="mt-3 flex flex-wrap gap-2">
                {service.youMayNeed.map((i) => (
                  <li key={i} className="rounded-full border border-white/15 px-3 py-1.5 text-sm text-white/75">{i}</li>
                ))}
              </ul>

              {service.icon === "verify" && (
                <p className="mt-6 rounded-xl border border-cyan-300/20 bg-cyan-300/5 p-4 text-sm text-white/70">
                  Official certificate verification is done only on the DG Shipping website. We assist you in using it — see{" "}
                  <button className="text-cyan-300 underline" onClick={() => { onClose(); setTimeout(() => scrollToTarget("#verification"), 350); }}>
                    Certificate Verification
                  </button>
                  .
                </p>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => { onClose(); setTimeout(() => enquireAbout(service.slug), 350); }}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-medium text-navy-950 transition hover:bg-cyan-200"
                >
                  Enquire about this service <Icon name="arrow" className="h-4 w-4" />
                </button>
                <a
                  href={whatsappLink(`Hello, I'm interested in ${service.title}. Could you share the details and price?`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 font-medium transition hover:bg-white/10"
                >
                  <Icon name="whatsapp" className="h-4 w-4" /> Price on WhatsApp
                </a>
              </div>
              <a href={`/services/${service.slug}`} className="mt-6 inline-block text-sm text-white/50 underline-offset-4 hover:text-white hover:underline">
                Open full service page
              </a>
            </motion.div>
          </div>
        </div>
        <button
          ref={closeRef}
          onClick={onClose}
          className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-navy-950/70 text-white backdrop-blur transition hover:rotate-90 hover:bg-white hover:text-navy-950"
          aria-label="Close service details"
        >
          <Icon name="close" />
        </button>
      </motion.div>
    </motion.div>
  );
}
