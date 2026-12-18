import type { ComponentProps, CSSProperties, ReactNode } from "react";

import { heatCopy, prizes } from "@/content/hunt";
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

export function PrizePicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (name: string) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Choose the keychain you want to win"
      className="-mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {prizes.map((prize) => {
        const picked = prize.name === value;
        return (
          <button
            key={prize.name}
            type="button"
            role="radio"
            aria-checked={picked}
            onClick={(event) => {
              onChange(prize.name);
              event.currentTarget.scrollIntoView({
                behavior: "smooth",
                inline: "center",
                block: "nearest",
              });
            }}
            className="w-28 shrink-0 snap-start rounded-2xl text-center focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            <img
              src={prize.photo}
              alt=""
              width="112"
              height="96"
              draggable={false}
              className={cn(
                "h-24 w-28 rounded-2xl object-cover ring-ink transition-[box-shadow,transform] duration-200 motion-reduce:transition-none",
                picked ? "scale-[0.96] ring-3" : "ring-0",
              )}
            />
            <span
              className={cn(
                "mt-1.5 block text-xs leading-tight",
                picked ? "font-semibold" : "text-muted-foreground",
              )}
            >
              {prize.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function PrizePhoto({ name, className }: { name: string | null; className?: string }) {
  const prize = prizes.find((option) => option.name === name) ?? prizes[0]!;
  return (
    <img
      src={prize.photo}
      alt={`${prize.name} keychain`}
      className={cn("shrink-0 rounded-2xl object-cover", className)}
    />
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
