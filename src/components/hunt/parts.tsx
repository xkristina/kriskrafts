import type { ComponentProps, CSSProperties, ReactNode } from "react";

import { heatCopy, huntCopy } from "@/content/hunt";
import { keychains } from "@/content/shop";
import type { Heat } from "@/lib/heat";
import { cn } from "@/lib/utils";

export const bigButton = (kind: "main" | "second" | "quiet" = "main", className?: string) =>
  cn(
    "inline-flex min-h-13 items-center justify-center gap-2 rounded-full px-5 text-base font-medium transition-transform active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-hidden motion-reduce:transition-none",
    kind === "main" && "bg-primary text-primary-foreground hover:bg-primary/90",
    kind === "second" && "border border-foreground/25 bg-card hover:bg-secondary",
    kind === "quiet" && "min-h-11 text-sm underline underline-offset-4",
    className,
  );

export function BigButton({
  kind,
  className,
  ...props
}: ComponentProps<"button"> & { kind?: "main" | "second" | "quiet" }) {
  return <button type="button" className={bigButton(kind, className)} {...props} />;
}

/** One step of the hunt. A new `id` slides in like a fresh card. */
export function Step({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div
      key={id}
      className="animate-in duration-300 fade-in slide-in-from-bottom-3 motion-reduce:animate-none"
    >
      {children}
    </div>
  );
}

/** Straight from the shop list, so a keychain added there shows up here too. */
const showcase = keychains.filter((item) => item.photo && !item.comingSoon);

/** A swipeable look at what they could win. Nothing to choose: they pick at the booth. */
export function PrizeRow() {
  return (
    <ul
      aria-label="Some of our keychains"
      tabIndex={0}
      className="-mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 py-1 [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:ring-inset [&::-webkit-scrollbar]:hidden"
    >
      {showcase.map((item) => (
        <li key={item.name} className="w-28 shrink-0 snap-start">
          <img
            src={item.photo}
            alt={`${item.name} keychain`}
            width="112"
            height="96"
            draggable={false}
            className="h-24 w-28 rounded-2xl object-cover"
          />
        </li>
      ))}
      <li className="grid h-24 w-28 shrink-0 snap-start place-items-center rounded-2xl bg-lavender-soft p-3 text-center text-sm leading-tight font-medium">
        {huntCopy.morePrizes}
      </li>
    </ul>
  );
}

/** A little fanned-out pile of keychain photos. */
export function PrizeStack() {
  return (
    <div className="relative h-20 w-24 shrink-0" aria-hidden="true">
      {showcase.slice(0, 3).map((item, index) => (
        <img
          key={item.name}
          src={item.photo}
          alt=""
          className={cn(
            "absolute top-2 left-3 size-16 rounded-xl border-2 border-background object-cover shadow-sm",
            ["-translate-x-2.5 -rotate-12", "translate-x-2.5 rotate-12", "-translate-y-1"][index],
          )}
        />
      ))}
    </div>
  );
}

const heatColours = ["bg-heat-0", "bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4"];

export function HeatMeter({ heat, trend }: { heat: Heat; trend: "warmer" | "colder" | null }) {
  const copy = heatCopy[heat]!;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xl font-semibold" aria-live="polite">
          {copy.label}
        </p>
        {trend && heat < 4 && (
          <p key={trend} className="animate-in text-sm font-medium fade-in zoom-in-90">
            {trend === "warmer" ? "↑ Getting warmer" : "↓ Getting colder"}
          </p>
        )}
      </div>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {heatColours.map((_, index) => (
          <span key={index} className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
            <span
              className={cn(
                "block h-full origin-left rounded-full transition-transform duration-500 motion-reduce:transition-none",
                heatColours[heat],
                index <= heat ? "scale-x-100" : "scale-x-0",
                heat === 4 && "motion-safe:animate-pulse",
              )}
            />
          </span>
        ))}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{copy.text}</p>
    </div>
  );
}

const confettiColours = ["bg-heat-2", "bg-heat-4", "bg-lavender", "bg-sage", "bg-heat-1"];

export function Confetti() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden"
      aria-hidden="true"
    >
      {Array.from({ length: 44 }, (_, index) => (
        <span
          key={index}
          className={cn(
            "absolute top-0 h-3.5 w-2 rounded-[2px] opacity-0",
            confettiColours[index % confettiColours.length],
          )}
          style={
            {
              left: `${(index * 37) % 100}%`,
              "--spin": `${360 + ((index * 83) % 720)}deg`,
              animation: `kk-confetti ${2 + ((index * 29) % 18) / 10}s ${((index * 17) % 9) / 10}s cubic-bezier(0.2, 0.5, 0.6, 1)`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
