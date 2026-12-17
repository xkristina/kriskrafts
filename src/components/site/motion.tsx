import { useEffect, type CSSProperties, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Turns on scroll reveal for every element with a `data-reveal` attribute.
 * Call once per page. Content stays visible if JS never runs.
 */
export function useScrollReveal() {
  useEffect(() => {
    const root = document.documentElement;
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
    );
    // Anything already on screen shows straight away (no flash on load).
    const vh = window.innerHeight;
    for (const item of items) {
      if (item.getBoundingClientRect().top < vh * 0.92) item.classList.add("is-in");
      else observer.observe(item);
    }
    root.classList.add("reveal-ready");
    return () => observer.disconnect();
  }, []);
}

/** Stagger helper: `style={delay(i)}` on a `data-reveal` element. */
export function delay(index: number, step = 70): CSSProperties {
  return { "--reveal-delay": `${index * step}ms` } as CSSProperties;
}

/** An endless scrolling strip of words. */
export function Marquee({
  items,
  className,
  speed = 38,
  separator = "✦",
}: {
  items: readonly string[];
  className?: string;
  speed?: number;
  separator?: ReactNode;
}) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="flex items-center whitespace-nowrap">
          <span className="px-5 md:px-7">{item}</span>
          <span aria-hidden="true" className="text-[0.6em] opacity-70">
            {separator}
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={cn("kk-marquee-wrap overflow-hidden", className)}>
      <div
        className="kk-marquee flex w-max"
        style={{ "--marquee-speed": `${speed}s` } as CSSProperties}
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
