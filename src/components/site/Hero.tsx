import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { Eyebrow } from "@/components/site/chrome";
import { cutoutSrc, MorphPaper, Paper } from "@/components/site/CutPaper";
import { ToteArt } from "@/components/site/ToteArt";
import { heroKeychains, keychains, planters, totePhotos } from "@/content/shop";
import { hero } from "@/content/site";

/** The keychains that take turns in the big shape. */
const turns = heroKeychains.flatMap((name) =>
  keychains.filter((k) => k.name === name && k.cutout && !k.comingSoon),
);

/** The big paper shape: it re-cuts itself to fit each keychain as they take turns. */
function KeychainTurns() {
  const [active, setActive] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (turns.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    // Let the first picture land before loading the others, then rotate.
    const start = window.setTimeout(() => {
      setStarted(true);
      timer = window.setInterval(() => setActive((i) => (i + 1) % turns.length), 2800);
    }, 1600);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
    };
  }, []);

  const now = turns[active];
  if (!now?.cutout) return null;

  return (
    <div className="relative aspect-square">
      <MorphPaper
        shape={now.cutout}
        tone={now.tone ?? "lilac"}
        className="absolute inset-0 size-full"
      />
      {turns.map((item, i) =>
        item.cutout && (i === 0 || started) ? (
          <img
            key={item.name}
            src={cutoutSrc(item.cutout)}
            alt={i === active ? `${item.name} keychain` : ""}
            width={720}
            height={720}
            {...(i === 0 ? { fetchPriority: "high" as const } : {})}
            className={`kk-cutout absolute inset-0 size-full transition-[opacity,scale,rotate] duration-500 ease-[cubic-bezier(0.3,1.45,0.5,1)] ${
              i === active ? "delay-150" : "scale-75 rotate-12 opacity-0"
            }`}
          />
        ) : null,
      )}
    </div>
  );
}

/** Moves with the pointer by `depth` px at most (desktop only, set by the parent). */
function depthStyle(depth: number): CSSProperties {
  return {
    translate: `calc(var(--px, 0) * ${depth}px) calc(var(--py, 0) * ${depth}px)`,
  };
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
      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pt-10 pb-20 md:grid-cols-2 md:items-center md:px-8 md:pt-16 md:pb-28">
        <div>
          <div className="kk-fade" style={{ animationDelay: "100ms" }}>
            <Eyebrow>{hero.eyebrow}</Eyebrow>
          </div>
          {hero.headline.length === 0 ? (
            <h1 className="sr-only">Kris Krafts</h1>
          ) : (
          <h1 className="mt-4 font-display text-[3.6rem] leading-[1] tracking-tight md:text-[2.9rem] lg:text-[5.2rem]">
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
          )}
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

        {/* Cut-paper collage. Every shape is traced from one of Kris's own designs. */}
        <div ref={visualRef} className="relative mx-auto aspect-square w-full max-w-[38rem]">
          <Piece at="-top-[7%] -right-[9%] w-[47%]" depth={-14} delayMs={150}>
            <Paper shape="paper-petals" tone="sun" className="aspect-square w-full" />
          </Piece>
          <Piece at="top-[2%] -left-[5%] w-[35%]" depth={-8} delayMs={260}>
            <Paper shape="paper-palm" tone="leaf" className="aspect-square w-full" />
          </Piece>
          <Piece at="top-[3%] left-[14%] w-[72%]" depth={12} delayMs={380}>
            <KeychainTurns />
          </Piece>
          <Piece at="-bottom-[3%] -left-[2%] w-[32%]" depth={22} delayMs={640}>
            <div className="relative aspect-square">
              <Paper
                shape="paper-hibiscus"
                tone="lagoon"
                className="absolute inset-0 size-full -rotate-12"
              />
              <PlanterCutout />
            </div>
            <HeroLabel>Planters</HeroLabel>
          </Piece>
          <Piece at="-bottom-[3%] -right-[2%] w-[32%]" depth={18} delayMs={760}>
            <div className="relative aspect-square">
              <Paper
                shape="blossom"
                tone="lilac"
                className="absolute inset-0 size-full rotate-[20deg]"
              />
              {totePhotos[0] ? (
                <img
                  src={totePhotos[0].photo}
                  alt={`${totePhotos[0].label} hand-painted tote`}
                  className="kk-cutout absolute inset-[4%] size-[92%] object-contain"
                />
              ) : (
                <ToteArt design="hibiscus" className="absolute inset-x-[9%] -top-[12%] w-[82%]" />
              )}
            </div>
            <HeroLabel>Totes</HeroLabel>
          </Piece>
        </div>
      </div>
    </section>
  );
}

/** One stuck-down piece of the collage. Moves a touch with the mouse. */
function Piece({
  at,
  depth,
  delayMs,
  children,
}: {
  at: string;
  depth: number;
  delayMs: number;
  children: ReactNode;
}) {
  return (
    <div
      className={`absolute transition-[translate] duration-700 ease-out ${at}`}
      style={depthStyle(depth)}
    >
      <div className="kk-stick" style={{ animationDelay: `${delayMs}ms` }}>
        {children}
      </div>
    </div>
  );
}

/** The hero shows the Spiral vase planter, or the first planter if that one is gone. */
function PlanterCutout() {
  const pick = planters.find((p) => p.name === "Spiral vase") ?? planters[0];
  if (!pick?.cutout) return null;
  return (
    <img
      src={cutoutSrc(pick.cutout)}
      alt="Purple spiral 3D printed planter"
      width={720}
      height={720}
      className="kk-cutout absolute inset-[9%] size-[82%]"
    />
  );
}

function HeroLabel({ children }: { children: ReactNode }) {
  return (
    <p className="relative mt-1 text-center font-display text-base italic md:text-xl">{children}</p>
  );
}
