/**
 * Central brand + contact configuration.
 * Everything a non-developer may need to edit lives here.
 * Values marked `PLACEHOLDER` are not yet confirmed by the organisation.
 */

export const site = {
  name: "Mangalam Ventures",
  nameDevanagari: "मंगलम्",
  nameLatinTail: "Ventures",
  descriptor: "Marine Consultancy Services",
  tagline: ["Your Journey", "Our Support", "A Brighter Tomorrow"],
  motto: "Your Certification, Our Commitment",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  description:
    "Mangalam Ventures is a marine consultancy supporting seafarers with DG Shipping related processes — CDC and COC renewal, SID, INDOS and certificate checks, CAS 2.0, e-learning, DG profile updates and seafarer resumes.",

  contact: {
    whatsappDisplay: "+91 87674 52975",
    whatsappE164: "918767452975",
    phoneDisplay: "+91 87674 52975",
    phoneTel: "+918767452975",
    email: "mangalamventures20@gmail.com",
    // PLACEHOLDER — replace with the registered office address.
    address: ["Office address to be confirmed", "City, State, PIN", "India"],
    addressIsPlaceholder: true,
    // PLACEHOLDER — confirm working hours.
    hours: [
      { days: "Monday – Saturday", time: "10:00 – 19:00 IST" },
      { days: "Sunday", time: "WhatsApp messages only" },
    ],
    hoursArePlaceholder: true,
    // Paste a Google Maps "Embed a map" iframe src here when available.
    mapEmbedUrl: process.env.NEXT_PUBLIC_MAP_EMBED_URL || "",
  },

  // Leave href empty to hide a network. PLACEHOLDER links.
  social: [
    { label: "WhatsApp", href: "https://wa.me/918767452975", icon: "whatsapp" },
    { label: "Instagram", href: "", icon: "instagram" },
    { label: "Facebook", href: "", icon: "facebook" },
    { label: "LinkedIn", href: "", icon: "linkedin" },
  ] as { label: string; href: string; icon: "whatsapp" | "instagram" | "facebook" | "linkedin" }[],

  /**
   * Official DG Shipping destination for certificate verification.
   * A direct deep link could not be confirmed during development, so the
   * button opens the official homepage. If you confirm the exact official
   * verification page, set NEXT_PUBLIC_DGS_VERIFICATION_URL (must be on
   * dgshipping.gov.in).
   */
  dgShipping: {
    home: "https://www.dgshipping.gov.in/",
    verification:
      process.env.NEXT_PUBLIC_DGS_VERIFICATION_URL &&
      /^https:\/\/([a-z0-9-]+\.)*dgshipping\.gov\.in\//i.test(process.env.NEXT_PUBLIC_DGS_VERIFICATION_URL)
        ? process.env.NEXT_PUBLIC_DGS_VERIFICATION_URL
        : "https://www.dgshipping.gov.in/",
  },

  nav: [
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Verification", href: "#verification" },
    { label: "Gallery", href: "#gallery" },
    { label: "Contact", href: "#contact" },
  ],

  /**
   * Statistics. `value: null` = not yet provided by the organisation;
   * these render as an "add figure" placeholder instead of a made-up number.
   */
  stats: [
    { value: 9 as number | null, suffix: "", label: "Service areas for seafarers" },
    { value: null as number | null, suffix: "+", label: "Years of experience" },
    { value: null as number | null, suffix: "+", label: "Seafarers assisted" },
    { value: 1 as number | null, suffix: "", label: "Point of contact, start to finish" },
  ],

  values: [
    { title: "Your trust, our strength", body: "Every application is handled with care, discretion and clear communication." },
    { title: "Genuine support", body: "Honest guidance on what each DG Shipping process needs — no shortcuts, no false promises." },
    { title: "Same dedication, always", body: "First-time freshers and senior officers get the same attention to detail." },
    { title: "Growing together", body: "We stay with you through renewals, upgrades and every next step of your career." },
  ],

  pillars: ["Supporting seafarers", "Connecting global opportunities", "Building a brighter tomorrow"],
} as const;

export const whatsappLink = (text?: string) =>
  `https://wa.me/${site.contact.whatsappE164}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
