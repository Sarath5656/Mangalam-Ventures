import type { Metadata, Viewport } from "next";
import { Inter_Tight, Manrope, Instrument_Serif, JetBrains_Mono, Noto_Serif_Devanagari } from "next/font/google";
import "./globals.css";
import { site } from "@/content/site";
import { services } from "@/content/services";

const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jetbrains", display: "swap" });
const deva = Noto_Serif_Devanagari({ subsets: ["devanagari"], weight: ["600", "700"], variable: "--font-deva", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.descriptor} | CDC, COC, SID, INDOS & DG Shipping Support`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: [
    "marine consultancy", "DG Shipping services", "INDOS", "CDC renewal", "COC renewal", "SID application",
    "CAS 2.0", "seafarer resume", "Basic DCE", "e-learning seafarers", "certificate verification", "Mangalam Ventures",
  ],
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — ${site.descriptor}`,
    description: site.description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: `${site.name} — ${site.descriptor}`, description: site.description },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#040b18",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  description: site.description,
  url: site.url,
  email: site.contact.email,
  telephone: site.contact.phoneTel,
  areaServed: "IN",
  slogan: site.tagline.join(" | "),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Marine consultancy services",
    itemListElement: services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.title, description: s.short },
    })),
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${interTight.variable} ${manrope.variable} ${instrument.variable} ${jetbrains.variable} ${deva.variable}`}>
      <head>
        {/* Mark motion-capable clients before paint so reveal targets start hidden (no flash). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('js-motion')`,
          }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
