"use client";
import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => (lenis = l);
export const getLenis = () => lenis;

/** Smoothly scroll to a selector/element, falling back to native scrolling. */
export function scrollToTarget(target: string | HTMLElement, offset = -72) {
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.4 });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
}

/** Ask the enquiry form to preselect a service, then scroll to it. */
export function enquireAbout(slug: string) {
  window.dispatchEvent(new CustomEvent("prefill-service", { detail: slug }));
  scrollToTarget("#enquiry");
}
