import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { Eyebrow } from "@/components/site/chrome";
import { LeafSprig } from "@/components/site/decor";
import { ToteArt } from "@/components/site/ToteArt";
import { heroPhotos, keychains } from "@/content/shop";
import { hero } from "@/content/site";

/** Keychain photos the middle arch cycles through (hero photo first). */
const cyclePhotos = [
  ...(heroPhotos.keychain ? [{ src: heroPhotos.keychain, name: "Keychains" }] : []),
  ...keychains
    .filter((k) => k.photo && !k.comingSoon)
    .map((k) => ({ src: k.photo!, name: k.name })),
];

const shadow = "shadow-[0_30px_60px_-34px_oklch(0.21_0.012_110/0.75)]";

/** Moves with the pointer by `depth` px at most (desktop only, set by the parent). */
function depthStyle(depth: number, delayMs: number): CSSProperties {
  return {
    translate: `calc(var(--px, 0) * ${depth}px) calc(var(--py, 0) * ${depth}px)`,
    animationDelay: `${delayMs}ms`,
  };
}

/** An arch that wipes open from the bottom while its picture settles into place. */
function RevealArch({
  children,
  delayMs,
  className,
}: {
  children: ReactNode;
  delayMs: number;
  className: string;
}) {
  return (
    <div
      className={`kk-wipe relative overflow-hidden rounded-t-full ${shadow} ${className}`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="kk-settle size-full" style={{ animationDelay: `${delayMs}ms` }}>
        {children}
      </div>
    </div>
  );
}

/** Middle arch: crossfades through the keychain photos. */
function KeychainCycle() {
  const [active, setActive] = useState(0);
  const [backdrops, setBackdrops] = useState<Record<string, string>>({});

  // Read each wide photo's backdrop colour (top and bottom edges) so the tall
  // arch can be filled with it around the photo.
  useEffect(() => {
    let cancelled = false;
    const average = (ctx: CanvasRenderingContext2D, y: number, width: number) => {
      const [r1 = 0, g1 = 0, b1 = 0] = ctx.getImageData(6, y, 1, 1).data;
      const [r2 = 0, g2 = 0, b2 = 0] = ctx.getImageData(width - 7, y, 1, 1).data;
      return `rgb(${(r1 + r2) >> 1} ${(g1 + g2) >> 1} ${(b1 + b2) >> 1})`;
    };
    for (const photo of cyclePhotos.slice(1)) {
      const img = new Image();
      img.onload = () => {
        if (cancelled) return;
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (!ctx) return;
          ctx.drawImage(img, 0, 0);
          const top = average(ctx, 4, img.naturalWidth);
          const bottom = average(ctx, img.naturalHeight - 5, img.naturalWidth);
          const fill = `linear-gradient(to bottom, ${top} 0 50%, ${bottom} 50% 100%)`;
          setBackdrops((prev) => ({ ...prev, [photo.src]: fill }));
        } catch {
          // Can't read the photo (e.g. hosted elsewhere): the sand background shows.
        }
      };
      img.src = photo.src;
    }
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (cyclePhotos.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    // Wait for the intro animation, then rotate.
    const start = window.setTimeout(() => {
      timer = window.setInterval(() => setActive((i) => (i + 1) % cyclePhotos.length), 2600);
    }, 1800);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
    };
  }, []);

  return (
    <>
      {cyclePhotos.map((photo, i) => {
        // Wide keychain photos sit whole inside the tall arch, on their own
        // backdrop colour (read from the photo's corner once it loads).
        const wide = i > 0;
        const state = i === active ? "scale-100 opacity-100" : "scale-110 opacity-0";
        return (
          <div
            key={photo.src}
            aria-hidden={i !== active || undefined}
            className={`absolute inset-0 flex items-center transition-[opacity,scale] duration-[1200ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${state}`}
            style={
              wide && backdrops[photo.src] ? { background: backdrops[photo.src] } : undefined
            }
          >
            <img
              src={photo.src}
              alt={i === 0 ? "Kris Krafts keychains" : `${photo.name} keychain`}
              width={720}
              height={900}
              {...(i === 0 ? { fetchPriority: "high" as const } : {})}
              className={wide ? "w-full scale-[1.45]" : "size-full object-cover"}
            />
          </div>
        );
      })}
      <span className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5" aria-hidden="true">
        {cyclePhotos.map((photo, i) => (
          <span
            key={photo.src}
            className={`h-1 rounded-full bg-background transition-all duration-500 ${
              i === active ? "w-4 opacity-100" : "w-1 opacity-60"
            }`}
          />
        ))}
      </span>
    </>
  );
}

export function Hero({ cta }: { cta: ReactNode }) {
  const visualRef = useRef<HTMLDivElement>(null);
  const lastLine = hero.headline.length - 1;

  // Gentle depth parallax that follows the mouse (pointer devices only).
  useEffect(() => {
    const el = visualRef.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const x = (event.clientX / window.innerWidth - 0.5) * 2;
        const y = (event.clientY / window.innerHeight - 0.5) * 2;
        el.style.setProperty("--px", x.toFixed(3));
        el.style.setProperty("--py", y.toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="relative overflow-hidden">
      <div className="relative mx-auto grid max-w-6xl gap-14 px-4 pt-10 pb-20 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:px-8 md:pt-16 md:pb-28">
        <div>
          <div className="kk-fade" style={{ animationDelay: "100ms" }}>
            <Eyebrow>{hero.eyebrow}</Eyebrow>
          </div>
          <h1 className="mt-4 font-display text-[3.4rem] leading-[1] tracking-tight md:text-[4.1rem] lg:text-7xl">
            {hero.headline.map((line, index) => (
              <span key={line} className="kk-line">
                {/* Space between lines so the text reads "makes. Big" (it is still two lines). */}
                {index > 0 && " "}
                <span
                  className={`kk-line-in ${index === lastLine ? "italic text-primary" : ""}`}
                  style={{ animationDelay: `${200 + index * 130}ms` }}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p
            className="kk-fade mt-7 max-w-md text-base text-muted-foreground md:text-lg"
            style={{ animationDelay: "650ms" }}
          >
            {hero.text}
          </p>
          <div
            className="kk-fade mt-8 flex flex-wrap items-center gap-5"
            style={{ animationDelay: "780ms" }}
          >
            {cta}
            <a
              href="#keychains"
              className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium"
            >
              <span className="underline decoration-foreground/30 underline-offset-4 transition-colors group-hover:decoration-primary">
                See the keychains
              </span>
              <ArrowRight
                className="size-4 rotate-90 transition-transform duration-300 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        <div ref={visualRef} className="relative">
          {/* Sage arch grows up behind everything */}
          <div
            aria-hidden="true"
            className="kk-grow absolute transition-[translate] duration-700 ease-out inset-x-[4%] top-0 h-[72%] rounded-t-full bg-sage-soft"
            style={depthStyle(-8, 0)}
          />
          <div
            aria-hidden="true"
            className="kk-pop absolute transition-[translate] duration-700 ease-out top-[3%] right-[8%] size-12 rounded-full bg-clay/80 md:size-16"
            style={depthStyle(26, 900)}
          />
          <div
            aria-hidden="true"
            className="kk-fade absolute -top-4 transition-[translate] duration-700 ease-out -right-1 md:-top-6"
            style={depthStyle(18, 1000)}
          >
            <LeafSprig className="h-28 w-14 rotate-12 text-foreground/70 md:h-36 md:w-18" />
          </div>

          <ul className="relative grid grid-cols-3 items-end gap-2.5 pt-14 md:gap-4 md:pt-20">
            <li style={depthStyle(10, 0)} className="transition-[translate] duration-700 ease-out">
              <RevealArch delayMs={250} className="aspect-[3/5] w-full bg-sand">
                {heroPhotos.planter && (
                  <img
                    src={heroPhotos.planter}
                    alt="Planter"
                    width={600}
                    height={1000}
                    fetchPriority="high"
                    className="size-full object-cover"
                  />
                )}
              </RevealArch>
              <HeroLabel delayMs={900}>Planters</HeroLabel>
            </li>
            <li style={depthStyle(16, 0)} className="transition-[translate] duration-700 ease-out">
              <div className="md:-translate-y-8">
                <RevealArch delayMs={380} className="aspect-[3/5] w-full bg-sand md:aspect-[3/5.6]">
                  <KeychainCycle />
                </RevealArch>
                <HeroLabel delayMs={1000}>Keychains</HeroLabel>
              </div>
            </li>
            <li style={depthStyle(10, 0)} className="transition-[translate] duration-700 ease-out">
              <RevealArch delayMs={510} className="aspect-[3/5] w-full bg-lavender-soft">
                {heroPhotos.tote ? (
                  <img
                    src={heroPhotos.tote}
                    alt="Hand-painted tote"
                    width={600}
                    height={1000}
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="relative flex size-full items-end justify-center">
                    <ToteArt design="hibiscus" className="w-[118%] max-w-none translate-y-[6%]" />
                    <span className="absolute top-[22%] rounded-full bg-lavender px-2.5 py-1 text-[0.6rem] font-medium uppercase tracking-[0.14em] md:text-[0.65rem]">
                      Soon
                    </span>
                  </div>
                )}
              </RevealArch>
              <HeroLabel delayMs={1100}>Painted totes</HeroLabel>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

function HeroLabel({ children, delayMs }: { children: ReactNode; delayMs: number }) {
  return (
    <p
      className="kk-fade mt-3 text-center text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground md:text-xs"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      {children}
    </p>
  );
}
