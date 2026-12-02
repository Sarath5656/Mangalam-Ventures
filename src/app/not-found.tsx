import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";

export default function NotFound() {
  return (
    <SiteShell base="/">
      <div className="grid min-h-[80svh] place-items-center bg-navy-950 px-6 text-center text-white">
        <div>
          <p className="label text-cyan-300">404</p>
          <h1 className="mt-4 font-display text-6xl font-semibold tracking-tight">Off course.</h1>
          <p className="mt-4 text-white/60">The page you&apos;re looking for doesn&apos;t exist.</p>
          <Link href="/" className="mt-8 inline-block rounded-full bg-white px-6 py-3 font-medium text-navy-950">Back to home</Link>
        </div>
      </div>
    </SiteShell>
  );
}
