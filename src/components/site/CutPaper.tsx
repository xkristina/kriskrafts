import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

import type { Look, Tone } from "@/content/shop";
import { shapes, type ShapeName } from "@/lib/shapes";
import { blendPoints, shapePath } from "@/lib/shape-path";
import { cn } from "@/lib/utils";

export const toneFill: Record<Tone, string> = {
  coral: "fill-pop-coral",
  sun: "fill-pop-sun",
  lagoon: "fill-pop-lagoon",
  plum: "fill-pop-plum",
  lilac: "fill-pop-lilac",
  leaf: "fill-pop-leaf",
};

/** A flat piece of "cut paper" in one of Kris's own outlines. */
export function Paper({
  shape,
  tone,
  className,
  style,
}: {
  shape: ShapeName;
  tone: Tone;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={cn("overflow-visible", toneFill[tone], className)}
      style={style}
    >
      <path d={shapePath(shapes[shape])} />
    </svg>
  );
}

/** Like Paper, but re-cuts itself into the next outline when `shape` changes. */
export function MorphPaper({
  shape,
  tone,
  className,
}: {
  shape: ShapeName;
  tone: Tone;
  className?: string;
}) {
  const pathRef = useRef<SVGPathElement>(null);
  const current = useRef<readonly number[]>(shapes[shape]);
  // React only ever writes the first outline. After that the effect owns `d`.
  const firstPath = useRef(shapePath(shapes[shape]));

  useEffect(() => {
    const from = current.current;
    const to: readonly number[] = shapes[shape];
    const path = pathRef.current;
    if (!path || from === to) return;
    if (
      from.length !== to.length ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      current.current = to;
      path.setAttribute("d", shapePath(to));
      return;
    }
    let frame = 0;
    const started = performance.now();
    const step = (now: number) => {
      const t = Math.min(Math.max((now - started) / 750, 0), 1);
      // Eases out with a small overshoot, so the paper feels springy.
      const eased = 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
      current.current = t === 1 ? to : blendPoints(from, to, eased);
      path.setAttribute("d", shapePath(current.current));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [shape]);

  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={cn("overflow-visible transition-[fill] duration-700", toneFill[tone], className)}
    >
      <path ref={pathRef} d={firstPath.current} />
    </svg>
  );
}

export const cutoutSrc = (cutout: ShapeName) => `/products/cut/${cutout}.webp`;

/** A product sitting on paper cut to its own outline. Always square. */
export function CutPiece({
  look,
  alt,
  className,
  imgClassName,
  children,
}: {
  look: Look;
  alt: string;
  className?: string;
  imgClassName?: string;
  children?: ReactNode;
}) {
  const tone = look.tone ?? "lilac";
  return (
    <div className={cn("relative aspect-square", className)}>
      {look.cutout ? (
        <>
          <MorphPaper
            shape={look.cutout}
            tone={tone}
            className="absolute inset-0 size-full transition-[fill,rotate,scale] group-hover:scale-[1.04] group-hover:-rotate-3 motion-reduce:transform-none"
          />
          <img
            src={cutoutSrc(look.cutout)}
            alt={alt}
            width={720}
            height={720}
            loading="lazy"
            className={cn("kk-cutout relative size-full", imgClassName)}
          />
        </>
      ) : look.photo ? (
        <img
          src={look.photo}
          alt={alt}
          width={720}
          height={720}
          loading="lazy"
          className="size-full object-cover"
          style={{ clipPath: "url(#kk-photo-cut)" }}
        />
      ) : (
        <Paper shape="mad-inna-clouds" tone={tone} className="size-full" />
      )}
      {children}
    </div>
  );
}

/** The outline used to trim photos that have no cutout. Put one on each page that shows products. */
export function PhotoCutDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <clipPath id="kk-photo-cut" clipPathUnits="objectBoundingBox" transform="scale(0.01)">
        <path d={shapePath(shapes.blossom)} />
      </clipPath>
    </svg>
  );
}
