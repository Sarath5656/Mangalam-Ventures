"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { SectionLabel } from "@/components/ui/motion";
import { Icon } from "@/components/ui/Icon";
import { Emblem } from "@/components/ui/Logo";
import { useMedia } from "@/components/providers/MediaContext";
import { getLenis } from "@/lib/scroll";
import type { ResolvedMedia } from "@/lib/media";

type Item = ResolvedMedia["gallery"][number];

export function Gallery() {
  const { gallery } = useMedia();
  const cats = useMemo(() => ["All", ...Array.from(new Set(gallery.map((g) => g.category)))], [gallery]);
  const [cat, setCat] = useState("All");
  const [index, setIndex] = useState<number | null>(null);
  const items = cat === "All" ? gallery : gallery.filter((g) => g.category === cat);

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="relative z-10 bg-sand text-navy-900">
      <div className="container-x py-24 md:py-36">
        <SectionLabel no="04">Gallery</SectionLabel>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-8">
          <h2 id="gallery-title" data-reveal className="h-section max-w-[12ch]">
            Our work, <span className="serif-accent text-ocean-600">in focus.</span>
          </h2>
          <div role="group" aria-label="Filter gallery" className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                aria-pressed={cat === c}
                className={`relative rounded-full border px-4 py-2 text-sm transition-colors ${cat === c ? "border-navy-900 text-white" : "border-navy-900/15 text-navy-900/70 hover:border-navy-900/40"}`}
              >
                {cat === c && <motion.span layoutId="gal-pill" className="absolute inset-0 rounded-full bg-navy-900" />}
                <span className="relative">{c}</span>
              </button>
            ))}
          </div>
        </div>

        <motion.ul layout className="mt-14 columns-1 gap-5 sm:columns-2 lg:columns-3">
          <AnimatePresence mode="popLayout">
            {items.map((g, i) => (
              <motion.li
                key={g.file}
                layout
                initial={{ opacity: 0, y: 40, clipPath: "inset(30% 0 0 0 round 24px)" }}
                whileInView={{ opacity: 1, y: 0, clipPath: "inset(0% 0 0 0 round 24px)" }}
                viewport={{ once: true, margin: "-60px" }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.9, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="mb-5 break-inside-avoid"
              >
                <button
                  onClick={() => setIndex(i)}
                  className="group relative block w-full overflow-hidden rounded-[24px] bg-navy-900 text-left"
                  style={{ aspectRatio: `${g.width} / ${g.height}` }}
                  aria-label={`Open image: ${g.title}`}
                >
                  <Visual item={g} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="transition-transform duration-[1.2s] ease-out-expo group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/10 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white">
                    <div className="translate-y-2 transition-transform duration-500 group-hover:translate-y-0">
                      <p className="label text-cyan-200">{g.category}</p>
                      <p className="mt-1 font-display text-lg font-semibold">{g.title}</p>
                    </div>
                    <span className="grid h-10 w-10 shrink-0 scale-75 place-items-center rounded-full bg-white text-navy-950 opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100">
                      <Icon name="plus" className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>

      <AnimatePresence>
        {index !== null && items[index] && (
          <Lightbox items={items} index={index} setIndex={setIndex} />
        )}
      </AnimatePresence>
    </section>
  );
}

function Visual({ item, sizes, className = "", contain = false }: { item: Item; sizes: string; className?: string; contain?: boolean }) {
  if (item.src)
    return (
      <Image
        src={item.src}
        alt={`${item.title} — ${item.caption}`}
        fill
        sizes={sizes}
        className={`${contain ? "object-contain" : "object-cover"} ${className}`}
        unoptimized={item.src.endsWith(".svg")}
      />
    );
  return (
    <div className={`absolute inset-0 grid place-items-center bg-[radial-gradient(100%_80%_at_70%_110%,#1665c4,#07142b_65%)] ${className}`}>
      <div className="flex flex-col items-center gap-3 px-6 text-center text-white/70">
        <Emblem className="h-14 w-14 text-white/80" />
        <p className="label text-cyan-200/80">Image slot</p>
        <p className="font-mono text-[11px] text-white/40">/assets/gallery/{item.file}.jpg</p>
      </div>
    </div>
  );
}

function Lightbox({ items, index, setIndex }: { items: Item[]; index: number; setIndex: (i: number | null) => void }) {
  const item = items[index];
  const [dir, setDir] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const go = useCallback(
    (d: number) => {
      setDir(d);
      setIndex((index + d + items.length) % items.length);
    },
    [index, items.length, setIndex],
  );

  useEffect(() => {
    const lenis = getLenis();
    lenis?.stop();
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [go, setIndex]);

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex flex-col bg-navy-950/95 text-white backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label={`Image viewer: ${item.title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="flex items-center justify-between px-5 py-4 sm:px-8">
        <p className="font-mono text-xs text-white/50">
          {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </p>
        <button ref={closeRef} onClick={() => setIndex(null)} className="grid h-11 w-11 place-items-center rounded-full border border-white/15 transition hover:rotate-90 hover:bg-white hover:text-navy-950" aria-label="Close viewer">
          <Icon name="close" />
        </button>
      </div>

      <div className="relative flex-1 overflow-hidden">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={item.file}
            custom={dir}
            className="absolute inset-0 px-4 sm:px-20"
            initial={{ x: dir * 120, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: dir * -120, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragEnd={(_, info) => {
              if (info.offset.x < -80) go(1);
              else if (info.offset.x > 80) go(-1);
            }}
          >
            <div className="relative mx-auto h-full" style={{ maxWidth: `min(100%, calc((100svh - 190px) * ${item.width / item.height}))` }}>
              <Visual item={item} sizes="100vw" contain />
            </div>
          </motion.div>
        </AnimatePresence>
        <button onClick={() => go(-1)} className="absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-navy-950/50 hover:bg-white hover:text-navy-950 sm:grid" aria-label="Previous image">
          <Icon name="chevronLeft" />
        </button>
        <button onClick={() => go(1)} className="absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-navy-950/50 hover:bg-white hover:text-navy-950 sm:grid" aria-label="Next image">
          <Icon name="chevronRight" />
        </button>
      </div>

      <div className="px-5 py-5 text-center sm:px-8">
        <p className="font-display text-lg font-semibold">{item.title}</p>
        <p className="text-sm text-white/55">{item.caption}</p>
      </div>
    </motion.div>
  );
}
