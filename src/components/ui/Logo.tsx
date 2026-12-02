import Image from "next/image";
import { site } from "@/content/site";

/** Vector emblem used until /public/assets/brand/logo.(png|svg|webp) is provided. */
export function Emblem({ className = "h-11 w-11" }: { className?: string }) {
  const handles = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="mv-globe" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#5fb2ff" />
          <stop offset="1" stopColor="#0b3b8a" />
        </radialGradient>
      </defs>
      {handles.map((a, i) => (
        <line
          key={i}
          x1={32 + Math.cos(a) * 22}
          y1={32 + Math.sin(a) * 22}
          x2={32 + Math.cos(a) * 29.5}
          y2={32 + Math.sin(a) * 29.5}
          stroke="currentColor"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      ))}
      <circle cx="32" cy="32" r="21" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx="32" cy="32" r="16.5" fill="url(#mv-globe)" />
      <g fill="none" stroke="#cfeeff" strokeOpacity=".7" strokeWidth=".9">
        <ellipse cx="32" cy="32" rx="7" ry="16.5" />
        <path d="M15.5 32h33M18 24h28M18 40h28" />
      </g>
      <path d="M16 40c4-3 8 3 12 0s8 3 12 0 6-2 8-1" fill="none" stroke="#22d3ee" strokeWidth="2.2" strokeLinecap="round" />
      <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none">
        <path d="M32 44v13M27 48h10M25.5 53.5c2 3 4.2 4 6.5 4s4.5-1 6.5-4" />
      </g>
      <circle cx="32" cy="43.5" r="1.9" fill="currentColor" />
    </svg>
  );
}

type Props = {
  /** Full stacked logo (transparent PNG) — /assets/brand/logo.png */
  src?: string | null;
  /** Horizontal lockup for the header — /assets/brand/logo-header.png */
  headerSrc?: string | null;
  variant?: "header" | "full";
  compact?: boolean;
  className?: string;
  tone?: "light" | "dark";
};

/**
 * The organisation's logo. Its artwork is dark navy, so on dark surfaces it sits
 * on a white pill (header) or white card (full). Falls back to a vector mark.
 */
export function Logo({ src, headerSrc, variant = "header", compact = false, className = "", tone = "light" }: Props) {
  if (variant === "header" && headerSrc) {
    return (
      <span
        className={`inline-flex items-center rounded-full bg-white shadow-[0_6px_24px_rgba(4,11,24,.25)] transition-all duration-500 ${compact ? "px-3 py-1.5" : "px-4 py-2"} ${className}`}
      >
        <Image
          src={headerSrc}
          alt={`${site.name} — ${site.descriptor}`}
          width={355}
          height={79}
          priority
          className={`w-auto transition-all duration-500 ${compact ? "h-7" : "h-8 sm:h-9"}`}
        />
      </span>
    );
  }
  if (variant === "full" && src) {
    return (
      <span className={`inline-flex rounded-2xl bg-white p-4 ${className}`}>
        <Image src={src} alt={`${site.name} — ${site.descriptor}`} width={311} height={194} className="h-auto w-[200px]" />
      </span>
    );
  }
  const ink = tone === "light" ? "text-white" : "text-navy-900";
  return (
    <span className={`inline-flex items-center gap-3 ${ink} ${className}`} aria-label={`${site.name} — ${site.descriptor}`}>
      <Emblem className={compact ? "h-9 w-9" : "h-11 w-11"} />
      <span className="flex flex-col leading-none" aria-hidden="true">
        <span className="flex items-baseline gap-1.5">
          <span className="font-deva text-[1.3rem] font-bold">{site.nameDevanagari}</span>
          <span className="font-display text-[1.02rem] font-bold uppercase tracking-[0.06em]">{site.nameLatinTail}</span>
        </span>
        {!compact && (
          <span className={`mt-1 font-mono text-[8.5px] uppercase tracking-[0.28em] ${tone === "light" ? "text-cyan-200/80" : "text-ocean-600"}`}>
            {site.descriptor}
          </span>
        )}
      </span>
    </span>
  );
}
