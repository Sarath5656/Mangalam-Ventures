"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Icon } from "@/components/ui/Icon";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const steps = [
  { t: "Reach out", d: "Message us on WhatsApp or send an enquiry with your INDOS number and the service you need.", icon: "whatsapp" },
  { t: "Requirement review", d: "We check your current documents and explain exactly what the official process requires for your case.", icon: "doc" },
  { t: "Preparation", d: "We help organise documents, fill forms correctly and prepare everything before submission.", icon: "profile" },
  { t: "Application support", d: "We assist you through the online application on the official portals — step by step.", icon: "cas" },
  { t: "Follow-up", d: "We stay with you, tracking status and answering questions until the process is complete.", icon: "check" },
] as const;

/** Pinned horizontal scroll on large screens; native swipeable row on small screens / reduced motion. */
export function Process() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const distance = () => track.current!.scrollWidth - window.innerWidth + 96;
        const tween = gsap.to(track.current, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
        gsap.to(".process-bar", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });
        gsap.utils.toArray<HTMLElement>(".process-card").forEach((card) => {
          gsap.from(card, {
            rotateY: -25,
            opacity: 0.3,
            transformPerspective: 1200,
            ease: "none",
            scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 95%", end: "left 55%", scrub: true },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="process-title" className="relative z-10 overflow-hidden bg-mist text-navy-900">
      <div className="flex min-h-[100svh] flex-col justify-center py-24">
        <div className="container-x flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-ocean-600">How we work</p>
            <h2 id="process-title" className="h-section mt-4 max-w-[14ch]">
              Five clear steps, <span className="serif-accent text-ocean-600">zero confusion.</span>
            </h2>
          </div>
          <p className="max-w-sm text-navy-900/65">The same transparent process for every service — so you always know what happens next.</p>
        </div>

        <div className="container-x mt-6 hidden lg:block">
          <div className="h-px w-full bg-navy-900/10">
            <div className="process-bar h-px origin-left scale-x-0 bg-ocean-600" />
          </div>
        </div>

        <ol
          ref={track}
          className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:px-8 lg:w-max lg:snap-none lg:overflow-visible lg:px-12"
          data-lenis-prevent-touch
        >
          {steps.map((s, i) => (
            <li
              key={s.t}
              className="process-card relative flex w-[82vw] shrink-0 snap-center flex-col justify-between rounded-[28px] border border-navy-900/10 bg-white p-8 sm:w-[420px] lg:h-[440px] lg:w-[480px]"
            >
              <div className="flex items-start justify-between">
                <span className="font-display text-[7rem] font-semibold leading-[0.8] tracking-tighter text-navy-900/[0.07]">0{i + 1}</span>
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-navy-900 text-cyan-300">
                  <Icon name={s.icon} className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-16">
                <h3 className="font-display text-3xl font-semibold tracking-tight">{s.t}</h3>
                <p className="mt-3 max-w-sm leading-relaxed text-navy-900/65">{s.d}</p>
              </div>
            </li>
          ))}
          <li className="process-card flex w-[82vw] shrink-0 snap-center flex-col justify-end rounded-[28px] bg-navy-900 p-8 text-white sm:w-[420px] lg:h-[440px] lg:w-[420px]">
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
