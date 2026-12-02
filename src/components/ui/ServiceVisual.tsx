import Image from "next/image";
import type { Service } from "@/content/services";
import { Icon } from "./Icon";

const hues = ["#1665c4", "#0e7490", "#1d4ed8", "#0f766e", "#1e40af", "#155e75", "#1665c4", "#0e7490", "#0369a1"];

/**
 * Shows the provided screenshot/photo for a service, or a branded illustration
 * until one is supplied in /public/assets/services/<slug>.(jpg|png|webp).
 */
export function ServiceVisual({
  service,
  src,
  fit = "cover",
  sizes = "(min-width:1024px) 33vw, 100vw",
  className = "",
}: {
  service: Service;
  src: string | null | undefined;
  fit?: "cover" | "contain";
  sizes?: string;
  className?: string;
}) {
  if (src) {
    return (
      <div className={`relative overflow-hidden bg-navy-950 ${className}`}>
        <Image
          src={src}
          alt={`${service.title} — reference image`}
          fill
          sizes={sizes}
          className={fit === "contain" ? "object-contain" : "object-cover"}
          unoptimized={src.endsWith(".svg")}
        />
      </div>
    );
  }
  const hue = hues[(parseInt(service.no, 10) - 1) % hues.length];
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: `radial-gradient(120% 90% at 80% 120%, ${hue} 0%, #07142b 62%)` }}
      role="img"
      aria-label={`${service.title} illustration`}
    >
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <pattern id={`g-${service.slug}`} width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M8 0H0V8" fill="none" stroke="#ffffff" strokeOpacity=".05" strokeWidth=".3" />
          </pattern>
        </defs>
        <rect width="100" height="100" fill={`url(#g-${service.slug})`} />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M0 ${70 + i * 6} Q25 ${64 + i * 6} 50 ${70 + i * 6} T100 ${70 + i * 6}`} fill="none" stroke="#67e8f9" strokeOpacity={0.08 + i * 0.03} strokeWidth=".4" />
        ))}
      </svg>
      <span className="absolute -right-2 -top-6 font-display text-[9rem] font-bold leading-none text-white/[0.04]">{service.no}</span>
      <div className="absolute inset-0 grid place-items-center">
        <div className="grid h-24 w-24 place-items-center rounded-[28px] border border-white/15 bg-white/[0.06] text-cyan-200 shadow-[0_20px_60px_rgba(34,211,238,.18)] backdrop-blur-sm">
          <Icon name={service.icon} className="h-11 w-11" strokeWidth={1.3} />
        </div>
      </div>
    </div>
  );
}
