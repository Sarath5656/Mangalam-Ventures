"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Icon } from "@/components/ui/Icon";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ShipScene = dynamic(() => import("@/components/three/ShipScene"), { ssr: false });

const chapters = [
  {
    no: "01",
    title: "Your Journey",
    body: "From your first INDOS number and Basic DCE to every CDC and COC renewal — every voyage starts with the right documents.",
  },
  {
    no: "02",
    title: "Our Support",
    body: "SID, CAS 2.0, e-learning, DG profile updates and certificate checks — handled with genuine, step-by-step guidance.",
  },
  {
    no: "03",
    title: "A Brighter Tomorrow",
    body: "Fewer delays, fewer rejections, more time at sea. Let’s chart your next step together.",
    cta: true,
  },
];

/**
 * Scroll-driven 3D voyage: the section pins while the ship sails; scroll progress
 * steers the ship, the camera path and the night→dawn lighting.
 */
export function Voyage() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [mount, setMount] = useState(false);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const r = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduce(r);
    if (r) progress.current = 0.35;
    // Load the WebGL scene only as the visitor approaches the section.
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setMount(true), io.disconnect()), { rootMargin: "800px" });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=320%",
            pin: true,
            scrub: true,
            anticipatePin: 1,
            onUpdate: (s) => (progress.current = s.progress),
          },
        });
        const caps = gsap.utils.toArray<HTMLElement>(".voyage-chapter");
        caps.forEach((c, i) => {
          const at = i / caps.length;
          gsap.set(c, { autoAlpha: 0, y: 40 });
          tl.to(c, { autoAlpha: 1, y: 0, duration: 0.07 }, at + 0.02);
          if (i < caps.length - 1) tl.to(c, { autoAlpha: 0, y: -40, duration: 0.07 }, at + 0.26);
        });
        tl.fromTo(".voyage-bar", { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
        tl.to(".voyage-hint", { autoAlpha: 0, duration: 0.05 }, 0.05);
        tl.to({}, { duration: 0.0001 }, 1); // normalise timeline length to 1
      });
    },
    { scope: root },
  );

  // Night → dawn backdrop, driven from the 3D scene without React re-renders.
  const onDawn = useCallback((v: number) => root.current?.style.setProperty("--dawn", v.toFixed(3)), []);

  return (
    <section
      ref={root}
      aria-label="Your journey with us"
      className="relative z-10 h-[100svh] min-h-[560px] overflow-hidden bg-navy-950 text-white [--dawn:0]"
    >
      {/* Sky: deep night that warms into dawn near the horizon */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#040b18_0%,#07142b_45%,#0b1f3f_70%)]" />
      <div
        className="absolute inset-0 bg-[radial-gradient(80%_50%_at_62%_50%,rgba(255,186,120,.7),rgba(255,120,90,.2)_45%,transparent_75%)]"
        style={{ opacity: "var(--dawn)" }}
      />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-navy-950 to-transparent" />

      {mount && <ShipScene progressRef={progress} onDawn={onDawn} />}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-950/90 via-navy-950/40 to-transparent" />

      {/* Chapters */}
      <div className="pointer-events-none relative z-10 h-full">
        <div className="container-x flex h-full flex-col justify-end pb-24 pt-28 sm:pb-28">
          <div className={reduce ? "grid gap-6 md:grid-cols-3" : "relative min-h-[260px]"}>
            {chapters.map((c) => (
              <article
                key={c.no}
                className={`voyage-chapter max-w-xl ${reduce ? "" : "absolute bottom-0 left-0"}`}
              >
                <p className="label flex items-center gap-3 text-cyan-200">
                  <span>{c.no}</span>
                  <span className="h-px w-10 bg-cyan-200/50" />
                  <span>The voyage</span>
                </p>
                <h2 className="mt-4 font-display text-[clamp(2.6rem,7vw,6.5rem)] font-semibold leading-[0.92] tracking-[-0.04em]">
                  {c.title.split(" ").slice(0, -1).join(" ")}{" "}
                  <span className="serif-accent text-cyan-200">{c.title.split(" ").slice(-1)}</span>
                </h2>
                <p className="mt-5 max-w-md text-base leading-relaxed text-white/75 sm:text-lg">{c.body}</p>
                {c.cta && (
                  <a
                    href="#enquiry"
                    className="pointer-events-auto mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-medium text-navy-950 transition hover:bg-cyan-200"
                  >
                    Start your enquiry <Icon name="arrow" className="h-4 w-4" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* HUD */}
      {!reduce && (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
            <div className="container-x flex items-center gap-4 pb-8 font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">
              <span>Departure</span>
              <span className="relative h-px flex-1 bg-white/15">
                <span className="voyage-bar absolute inset-0 origin-left scale-x-0 bg-cyan-300" />
              </span>
              <span>Arrival</span>
            </div>
          </div>
          <p className="voyage-hint pointer-events-none absolute right-5 top-28 z-10 hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/50 sm:flex sm:right-8 lg:right-12">
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />
            Scroll to sail · move to look around
          </p>
        </>
      )}
    </section>
  );
}
