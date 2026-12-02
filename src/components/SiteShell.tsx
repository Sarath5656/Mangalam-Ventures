import { resolveMedia } from "@/lib/media";
import { MediaProvider } from "@/components/providers/MediaContext";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Nav } from "@/components/sections/Nav";
import { Footer } from "@/components/sections/Footer";
import { Reveals } from "@/components/ui/motion";

/** Shared chrome. `base` makes in-page anchors point back to the home page on sub-pages. */
export function SiteShell({ children, base = "" }: { children: React.ReactNode; base?: string }) {
  const media = resolveMedia();
  return (
    <MediaProvider value={media}>
      <SmoothScroll>
        <Nav base={base} />
        <main id="main">{children}</main>
        <Footer base={base} />
        <Reveals />
      </SmoothScroll>
    </MediaProvider>
  );
}
