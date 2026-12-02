"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Global scroll choreography, mounted once:
 *  [data-reveal]            → fade/rise in (value: "up" | "fade" | "clip" | "left")
 *  [data-reveal-delay="0.2"]→ optional delay
 *  [data-speed="-0.15"]     → parallax (yPercent per scroll)
 */
export function Reveals() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const els = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      els.forEach((el) => {
        const kind = el.dataset.reveal || "up";
        const delay = parseFloat(el.dataset.revealDelay || "0");
        const from: gsap.TweenVars =
          kind === "clip"
            ? { clipPath: "inset(18% 12% 18% 12% round 28px)", scale: 1.12, opacity: 1 }
            : kind === "left"
              ? { x: -60, opacity: 0 }
              : kind === "fade"
                ? { opacity: 0 }
                : { y: 60, opacity: 0 };
        const to: gsap.TweenVars =
          kind === "clip"
            ? { clipPath: "inset(0% 0% 0% 0% round 28px)", scale: 1, opacity: 1 }
            : { x: 0, y: 0, opacity: 1 };
        gsap.fromTo(el, from, {
          ...to,
          duration: kind === "clip" ? 1.6 : 1.1,
          delay,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
        const speed = parseFloat(el.dataset.speed || "0");
        gsap.to(el, {
          yPercent: speed * 100,
          ease: "none",
          scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    });
    const t = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => {
      clearTimeout(t);
      mm.revert();
    };
  }, []);
  return null;
}

/** Paragraph whose words brighten as it scrolls through the viewport. */
export function ScrubText({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const words = ref.current!.querySelectorAll("span[data-w]");
      gsap.fromTo(
        words,
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top 80%", end: "bottom 45%", scrub: 0.6 },
        },
      );
    });
    return () => mm.revert();
  }, []);
  return (
    <p ref={ref} className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} data-w aria-hidden="true">
          {w}{" "}
        </span>
      ))}
    </p>
  );
}

/** Counts up from 0 when scrolled into view. `value: null` renders a clear placeholder. */
export function Counter({ value, suffix = "", className = "" }: { value: number | null; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(value ?? 0);
  useEffect(() => {
    if (value == null) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(value);
    setN(0);
    const obj = { v: 0 };
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: "top 90%",
      once: true,
      onEnter: () => gsap.to(obj, { v: value, duration: 2, ease: "power3.out", onUpdate: () => setN(Math.round(obj.v)) }),
    });
    return () => st.kill();
  }, [value]);
  if (value == null)
    return (
      <span className={`${className} text-current/30`} title="Figure to be provided by the organisation">
        —
      </span>
    );
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {n}
      {suffix}
    </span>
  );
}

export function SectionLabel({ no, children, tone = "dark" }: { no: string; children: React.ReactNode; tone?: "dark" | "light" }) {
  return (
    <p data-reveal="fade" className={`label flex items-center gap-3 ${tone === "light" ? "text-cyan-300" : "text-ocean-600"}`}>
      <span>{no}</span>
      <span className={`h-px w-10 ${tone === "light" ? "bg-cyan-300/50" : "bg-ocean-600/40"}`} />
      <span>{children}</span>
    </p>
  );
}
