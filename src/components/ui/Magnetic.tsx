"use client";
import { useRef, type ReactNode } from "react";
import gsap from "gsap";

/** Wraps an interactive element and gently pulls it toward the cursor (pointer: fine only). */
export function Magnetic({ children, strength = 0.35, className = "" }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const enabled = () =>
    typeof window !== "undefined" &&
    matchMedia("(pointer: fine)").matches &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <span
      ref={ref}
      className={`inline-block will-change-transform ${className}`}
      onPointerMove={(e) => {
        if (!enabled() || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        gsap.to(ref.current, {
          x: (e.clientX - (r.left + r.width / 2)) * strength,
          y: (e.clientY - (r.top + r.height / 2)) * strength,
          duration: 0.5,
          ease: "power3.out",
        });
      }}
      onPointerLeave={() => ref.current && gsap.to(ref.current, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" })}
    >
      {children}
    </span>
  );
}

type BtnProps = {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  variant?: "primary" | "ghost" | "dark" | "outline-dark";
  external?: boolean;
  className?: string;
  icon?: ReactNode;
  type?: "button" | "submit";
};

const styles = {
  primary: "bg-white text-navy-950 hover:text-white",
  ghost: "border border-white/25 text-white hover:text-navy-950",
  dark: "bg-navy-900 text-white hover:text-navy-950",
  "outline-dark": "border border-navy-900/20 text-navy-900 hover:text-white",
};
const fill = {
  primary: "bg-ocean-600",
  ghost: "bg-white",
  dark: "bg-cyan-300",
  "outline-dark": "bg-navy-900",
};

/** Pill button with magnetic pull and a liquid fill on hover. */
export function MagneticButton({ href, onClick, children, variant = "primary", external, className = "", icon, type = "button" }: BtnProps) {
  const inner = (
    <>
      <span className={`absolute inset-0 translate-y-full rounded-full transition-transform duration-500 ease-out-expo group-hover:translate-y-0 ${fill[variant]}`} />
      <span className="relative flex items-center gap-2.5">
        {children}
        {icon}
      </span>
    </>
  );
  const cls = `group relative inline-flex items-center overflow-hidden rounded-full px-6 py-3.5 text-[15px] font-medium transition-colors duration-500 ${styles[variant]} ${className}`;
  return (
    <Magnetic>
      {href ? (
        <a href={href} onClick={onClick} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {inner}
        </a>
      ) : (
        <button type={type} onClick={onClick} className={cls}>
          {inner}
        </button>
      )}
    </Magnetic>
  );
}
