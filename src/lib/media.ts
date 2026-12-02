import "server-only";
import fs from "node:fs";
import path from "node:path";
import { services } from "@/content/services";
import { gallery } from "@/content/gallery";

const PUBLIC = path.join(process.cwd(), "public");
const EXTS = [".webp", ".jpg", ".jpeg", ".png", ".avif", ".svg"];

/** Returns the public URL of `/assets/<dir>/<base>.<ext>` if such a file exists. */
export function findAsset(dir: string, base: string): string | null {
  for (const ext of EXTS) {
    const rel = `/assets/${dir}/${base}${ext}`;
    if (fs.existsSync(path.join(PUBLIC, rel))) return rel;
  }
  return null;
}

export type ResolvedMedia = {
  logo: string | null;
  hero: string | null;
  about: string | null;
  services: Record<string, string | null>;
  gallery: ((typeof gallery)[number] & { src: string | null })[];
};

/** Resolved at build/request time on the server, passed to client components. */
export function resolveMedia(): ResolvedMedia {
  return {
    logo: findAsset("brand", "logo"),
    hero: findAsset("hero", "hero"),
    about: findAsset("hero", "about"),
    services: Object.fromEntries(services.map((s) => [s.slug, findAsset("services", s.slug)])),
    gallery: gallery.map((g) => ({ ...g, src: findAsset("gallery", g.file) })),
  };
}
