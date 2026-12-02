import type { ServiceIcon } from "@/content/services";

type Name =
  | ServiceIcon
  | "arrow" | "arrowUpRight" | "close" | "plus" | "check" | "shield" | "mail" | "phone" | "pin" | "clock"
  | "whatsapp" | "instagram" | "facebook" | "linkedin" | "external" | "chevronLeft" | "chevronRight" | "info" | "compass" | "users" | "doc" | "image";

const paths: Record<Name, React.ReactNode> = {
  elearning: <><rect x="3" y="5" width="18" height="11" rx="1.5" /><path d="M1.5 19h21M9 9.5l3-1.5 3 1.5-3 1.5z M10.2 10.4v1.6c1.1.7 2.5.7 3.6 0v-1.6" /></>,
  sid: <><rect x="2.5" y="5" width="19" height="14" rx="2" /><circle cx="8" cy="11" r="2.2" /><path d="M4.8 16c.7-1.6 1.8-2.3 3.2-2.3s2.5.7 3.2 2.3M14 10h4.5M14 13h3.5" /></>,
  cdc: <><path d="M6 2.8h9l4 4V21H6z" /><path d="M15 2.8v4h4M9 11h7M9 14h7M9 17h4" /></>,
  coc: <><rect x="3" y="3.5" width="15" height="17" rx="1.5" /><path d="M6.5 8h8M6.5 11h8M6.5 14h4" /><circle cx="17.5" cy="16" r="3" /><path d="M16 18.6l-.8 3.4 2.3-1.2 2.3 1.2-.8-3.4" /></>,
  profile: <><rect x="4" y="2.8" width="16" height="18.4" rx="2" /><circle cx="12" cy="9" r="2.8" /><path d="M7.5 16.5c.9-2.2 2.5-3.2 4.5-3.2s3.6 1 4.5 3.2" /></>,
  resume: <><path d="M5 2.8h10l4 4V21H5z" /><path d="M15 2.8v4h4" /><rect x="7.5" y="7" width="4" height="4.5" rx=".6" /><path d="M7.5 14h9M7.5 17h9M13.5 8h2.5M13.5 10.5h2" /></>,
  dce: <><path d="M3 14.5h18l-2.6 4.5H5.8z" /><path d="M6 14.5V10h9l2 4.5M9 10V6.5h3.5V10M10.8 6.5V4" /><path d="M2 21.5c1.7 0 1.7-.9 3.4-.9s1.7.9 3.4.9 1.7-.9 3.4-.9 1.7.9 3.4.9 1.7-.9 3.4-.9" /></>,
  cas: <><path d="M12 2.8l7.5 3v5.6c0 4.6-3.1 8.4-7.5 9.8-4.4-1.4-7.5-5.2-7.5-9.8V5.8z" /><path d="M8.6 12l2.4 2.4 4.6-4.8" /></>,
  verify: <><path d="M5 2.8h9.5l3.5 3.5V11" /><path d="M5 2.8V21h6" /><path d="M8 8h6M8 11h4" /><circle cx="15.5" cy="16" r="3.6" /><path d="M18.2 18.7L21 21.5M14 16l1.1 1.1 2-2.1" /></>,
  arrow: <path d="M4 12h15M13 6l6 6-6 6" />,
  arrowUpRight: <path d="M7 17L17 7M8 7h9v9" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  shield: <><path d="M12 2.8l7.5 3v5.6c0 4.6-3.1 8.4-7.5 9.8-4.4-1.4-7.5-5.2-7.5-9.8V5.8z" /><path d="M12 8v5M12 16v.5" /></>,
  mail: <><rect x="2.8" y="5" width="18.4" height="14" rx="2" /><path d="M3.5 6.5l8.5 6.5 8.5-6.5" /></>,
  phone: <path d="M5 3.5h3.5l1.8 4.6-2.3 1.4a11 11 0 006.5 6.5l1.4-2.3 4.6 1.8V19a2 2 0 01-2 2C10.4 21 3 13.6 3 5.5a2 2 0 012-2z" />,
  pin: <><path d="M12 21.5s-7-6.2-7-12a7 7 0 0114 0c0 5.8-7 12-7 12z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>,
  whatsapp: <><path d="M3.5 20.5l1.3-4.3A8.6 8.6 0 1112 20.6a8.6 8.6 0 01-4.3-1.1z" /><path d="M9 8.3c.3-.6.6-.6.9-.6h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2 0 .4-.1.6l-.6.7c-.1.1-.2.3 0 .5.4.8 1.5 2 2.8 2.5.2.1.4.1.5-.1l.7-.9c.2-.2.4-.2.6-.1l1.8.9c.2.1.4.2.4.4 0 .4-.1 1.1-.6 1.6-.5.5-1.5.9-2.6.6-2.4-.7-4.6-2.8-5.5-4.8-.7-1.6-.2-2.8 0-3.2" /></>,
  instagram: <><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r=".6" /></>,
  facebook: <path d="M14 21v-7.5h2.6l.4-3H14V8.6c0-.9.3-1.5 1.6-1.5h1.5V4.4a20 20 0 00-2.3-.1c-2.3 0-3.8 1.4-3.8 3.9v2.3H8.4v3H11V21" />,
  linkedin: <><rect x="3.5" y="3.5" width="17" height="17" rx="2.5" /><path d="M8 10.5V16M8 7.8v.2M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.4-2.6s2.1.9 2.1 2.6V16" /></>,
  external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" /></>,
  chevronLeft: <path d="M15 5l-7 7 7 7" />,
  chevronRight: <path d="M9 5l7 7-7 7" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.8v.2" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></>,
  users: <><circle cx="9" cy="8.5" r="3" /><path d="M3.5 19c.8-3 2.9-4.6 5.5-4.6s4.7 1.6 5.5 4.6M15.5 5.8a3 3 0 010 5.4M17.5 14.6c1.5.6 2.6 2 3 4.4" /></>,
  image: <><rect x="3" y="4.5" width="18" height="15" rx="2" /><circle cx="8.5" cy="9.5" r="1.6" /><path d="M21 16l-5-5-8 8" /></>,
  doc: <><path d="M6 2.8h8.5l3.5 3.5V21H6z" /><path d="M9 11h6M9 14h6M9 17h3" /></>,
};

export function Icon({ name, className = "h-5 w-5", strokeWidth = 1.6 }: { name: Name; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
