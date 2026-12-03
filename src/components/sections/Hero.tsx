"use client";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { MagneticButton } from "@/components/ui/Magnetic";
import { Icon } from "@/components/ui/Icon";
import { useMedia } from "@/components/providers/MediaContext";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const OceanCanvas = dynamic(() => import("@/components/three/OceanCanvas"), { ssr: false });

export function Hero() {
  const media = useMedia();
  const root = useRef<HTMLElement>(null);
  const scrollRef = useRef(0);
  const [active, setActive] = useState(true);

  useGSAP(
    () => {
      // Pause WebGL once the next section fully covers the (sticky) hero.
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom top",
        onToggle: (s) => setActive(s.isActive || s.progress < 1),
      });
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(".hero-title", { type: "lines,words", mask: "lines", linesClass: "pb-[0.08em]" });
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from(".hero-bg", { scale: 1.15, opacity: 0, duration: 2.4 })
          .from(split.words, { yPercent: 110, duration: 1.4, stagger: 0.06 }, 0.25)
          .from(".hero-fade", { y: 24, opacity: 0, duration: 1.1, stagger: 0.1 }, 0.8)
          .from(".hero-line", { scaleX: 0, transformOrigin: "left", duration: 1.4 }, 0.9);

        // Scroll: content lifts & fades while the next section slides over; ocean camera dives.
        gsap.to(".hero-content", {
          yPercent: -18,
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".hero-bg", {
          scale: 1.08,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          onUpdate: (s) => (scrollRef.current = s.progress),
        });
        return () => split.revert();
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      className="grain sticky top-0 h-[100svh] min-h-[540px] overflow-hidden bg-navy-950 text-white"
      aria-labelledby="hero-title"
    >
        {/* Background layers */}
        <div className="hero-bg absolute inset-0">
          {media.hero && (
            <Image src={media.hero} alt="" fill priority sizes="100vw" className="object-cover opacity-45" />
          )}
          <div className="absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_100%,#0e3b7a_0%,transparent_70%),radial-gradient(60%_40%_at_80%_10%,rgba(34,211,238,.10),transparent_70%)]" />
          <OceanCanvas scrollRef={scrollRef} active={active} />
          <div className="absolute inset-x-0 top-[55%] h-px bg-gradient-to-r from-transparent via-cyan-200/30 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950/70 via-transparent to-navy-950/90" />
        </div>

        <div className="hero-content container-x relative flex h-full flex-col justify-end-safe pb-8 pt-24 sm:pb-14 sm:pt-28 [@media(max-height:760px)]:sm:pb-8">
          <p className="hero-fade label mb-4 flex items-start gap-2.5 text-[10px] leading-relaxed text-cyan-200 sm:mb-6 sm:items-center sm:gap-3 sm:text-[11px] [@media(max-height:760px)]:sm:mb-3">
            <span className="mt-[0.45em] inline-block h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-cyan-300 sm:mt-0" />
            <span>{site.descriptor} · Seafarer support</span>
          </p>

          <h1 id="hero-title" className="hero-title max-w-[15ch] font-display text-[clamp(2.4rem,min(9.2vw,13.5svh),9.5rem)] font-semibold leading-[0.9] tracking-[-0.045em]">
            Your Certification,<br className="hidden lg:block" /> <span className="serif-accent text-cyan-200">Our&nbsp;Commitment.</span>
          </h1>

          <div className="hero-line mt-6 h-px w-full bg-white/15 sm:mt-8 [@media(max-height:760px)]:sm:mt-5" />

          <div className="mt-6 grid gap-6 sm:mt-7 sm:gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-end [@media(max-height:760px)]:sm:mt-5">
            <p className="hero-fade max-w-xl text-[15px] leading-relaxed text-white/70 sm:hidden [@media(max-height:720px)]:sm:block">
              Genuine, end-to-end support for seafarers with DG Shipping processes — CDC &amp; COC renewal, SID, INDOS, CAS 2.0
              and more.
            </p>
            <p className="hero-fade hidden max-w-xl text-lg leading-relaxed text-white/70 sm:block [@media(max-height:720px)]:sm:hidden">
              {site.name} supports seafarers through DG Shipping related processes — CDC &amp; COC renewal, SID, INDOS &amp;
              certificate checks, CAS 2.0, e-learning, DG profile updates and professional seafarer resumes. Genuine
              guidance, start to finish.
            </p>
            <div className="hero-fade flex flex-wrap gap-3 lg:justify-end">
              <MagneticButton href="#services" icon={<Icon name="arrow" className="h-4 w-4" />}>
                Explore Our Services
              </MagneticButton>
              <MagneticButton href="#enquiry" variant="ghost">
                Get in Touch
              </MagneticButton>
            </div>
          </div>

          <div className="hero-fade mt-8 hidden items-center justify-between gap-6 text-white/50 sm:flex [@media(max-height:860px)]:!hidden">
            <ul className="label hidden gap-6 md:flex">
              {site.tagline.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <a href="#about" className="label flex items-center gap-3 hover:text-white" aria-label="Scroll to About section">
              Scroll
              <span className="relative grid h-10 w-6 place-items-start justify-center rounded-full border border-white/25 pt-2">
                <span className="h-2 w-[2px] animate-float rounded bg-cyan-300" />
              </span>
            </a>
          </div>
        </div>
    </section>
  );
}
