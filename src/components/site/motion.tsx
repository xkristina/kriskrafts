import { useEffect, type CSSProperties } from "react";

/**
 * Turns on scroll reveal for every element with a `data-reveal` attribute.
 * Call once per page. Content stays visible if JS never runs.
 * Pass `key` when the list on the page can change (e.g. a filter), so new items are picked up.
 */
export function useScrollReveal(key = "") {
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
  }, [key]);
}

/** Stagger helper: `style={delay(i)}` on a `data-reveal` element. */
export function delay(index: number, step = 70): CSSProperties {
  return { "--reveal-delay": `${index * step}ms` } as CSSProperties;
}
