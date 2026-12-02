import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { services } from "@/content/services";
import { site, whatsappLink } from "@/content/site";
import { SiteShell } from "@/components/SiteShell";
import { ServiceVisual } from "@/components/ui/ServiceVisual";
import { Icon } from "@/components/ui/Icon";
import { findAsset } from "@/lib/media";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) return {};
  return {
    title: `${s.title} — Seafarer Support`,
    description: `${s.short} ${s.intro}`.slice(0, 160),
    alternates: { canonical: `/services/${s.slug}` },
  };
}

export default async function ServicePage({ params }: P) {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) notFound();
  const i = services.indexOf(s);
  const next = services[(i + 1) % services.length];

  return (
    <SiteShell base="/">
      <article className="bg-navy-950 pt-36 text-white">
        <div className="container-x pb-20">
          <nav aria-label="Breadcrumb" className="label text-white/45">
            <Link href="/" className="hover:text-white">Home</Link> / <Link href="/#services" className="hover:text-white">Services</Link> /{" "}
            <span className="text-cyan-300">{s.title}</span>
          </nav>
          <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="label text-cyan-300">Service {s.no}{s.isNew ? " · New" : ""}</p>
              <h1 className="mt-4 font-display text-[clamp(2.6rem,6vw,5rem)] font-semibold leading-[0.95] tracking-[-0.035em]">{s.title}</h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">{s.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/#enquiry" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-medium text-navy-950 transition hover:bg-cyan-200">
                  Send an enquiry <Icon name="arrow" className="h-4 w-4" />
                </Link>
                <a href={whatsappLink(`Hello, I'm interested in ${s.title}. Could you share the details and price?`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 font-medium transition hover:bg-white/10">
                  <Icon name="whatsapp" className="h-4 w-4" /> Price on WhatsApp
                </a>
              </div>
            </div>
            <ServiceVisual service={s} src={findAsset("services", s.slug)} fit="contain" className="aspect-[4/3] rounded-[28px]" sizes="(min-width:1024px) 50vw, 100vw" />
          </div>
        </div>
      </article>
      <section className="bg-sand text-navy-900">
        <div className="container-x grid gap-10 py-20 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-semibold">What&apos;s included</h2>
            <ul className="mt-6 space-y-3">
              {s.includes.map((x) => (
                <li key={x} className="flex gap-3"><Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-ocean-600" />{x}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-3xl font-semibold">You may need</h2>
            <ul className="mt-6 flex flex-wrap gap-2">
              {s.youMayNeed.map((x) => (
                <li key={x} className="rounded-full border border-navy-900/15 bg-white px-4 py-2">{x}</li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-navy-900/55">
              Pricing is shared on request. {site.name} is an independent consultancy; official decisions and verification are made by DG Shipping.
            </p>
          </div>
        </div>
        <div className="container-x pb-20">
          <a href={`/services/${next.slug}`} className="group flex items-center justify-between rounded-[26px] bg-navy-900 p-8 text-white">
            <span>
              <span className="label text-cyan-300">Next service</span>
              <span className="mt-2 block font-display text-2xl font-semibold sm:text-3xl">{next.title}</span>
            </span>
            <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-navy-950 transition-transform group-hover:-rotate-45"><Icon name="arrow" /></span>
          </a>
        </div>
      </section>
    </SiteShell>
  );
}
