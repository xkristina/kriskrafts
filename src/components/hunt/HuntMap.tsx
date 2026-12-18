import { Check, Layers, LocateFixed, Maximize2, Minus, Plus } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";

import { Attribution, BasemapTiles, basemaps, type Basemap } from "@/components/hunt/basemap";
import {
  BOUNDS,
  CENTRE,
  METRES_PER_UNIT,
  buildings,
  courtyard,
  drives,
  frontDrive,
  mansion,
  property,
  streets,
  trees,
  type Place,
  type Point,
} from "@/lib/devon-house";
import { cn } from "@/lib/utils";

type View = { x: number; y: number; width: number };
type Size = { width: number; height: number };

const MIN_WIDTH = 220;
const BASEMAP_KEY = "kk-hunt-basemap";
const STREET_LABELS = [
  { name: "Waterloo Road", x: -58, y: 850, turn: 67 },
  { name: "Hope Road", x: 300, y: 1082, turn: -29 },
  { name: "Kingsway", x: 762, y: 290, turn: 73 },
];
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Past this width the grounds are just a dot, so the map shows one Devon House pin. */
const FAR_WIDTH = 4000;

type Area = { x: number; y: number; width: number; height: number };

/** The grounds, stretched to include the visitor when they're somewhere else. */
const reach = (me: Point | null): Area => {
  if (!me) return BOUNDS;
  const x = Math.min(BOUNDS.x, me.x);
  const y = Math.min(BOUNDS.y, me.y);
  return {
    x,
    y,
    width: Math.max(BOUNDS.x + BOUNDS.width, me.x) - x,
    height: Math.max(BOUNDS.y + BOUNDS.height, me.y) - y,
  };
};

const widthFor = (area: Area, size: Size) =>
  Math.max(area.width, (area.height * size.width) / size.height);

const fit = (area: Area, size: Size, margin = 1): View => ({
  x: area.x + area.width / 2,
  y: area.y + area.height / 2,
  width: widthFor(area, size) * margin,
});

const fitAll = (size: Size) => fit(BOUNDS, size);

/** Keeps the view within reach and within the zoom limits. `x`/`y` is the centre. */
const limit = (view: View, size: Size, area: Area): View => ({
  width: clamp(view.width, MIN_WIDTH, widthFor(area, size) * (area === BOUNDS ? 1 : 1.9)),
  x: clamp(view.x, area.x, area.x + area.width),
  y: clamp(view.y, area.y, area.y + area.height),
});

/** A round number of metres that makes a readable scale bar. */
const scaleBar = (metresPerPixel: number) => {
  const target = metresPerPixel * 90;
  const power = 10 ** Math.floor(Math.log10(target));
  const metres = ([5, 2, 1].find((step) => step * power <= target) ?? 1) * power;
  return {
    pixels: metres / metresPerPixel,
    label: metres >= 1000 ? `${metres / 1000} km` : `${metres} m`,
  };
};

export function HuntMap({
  places,
  selectedId,
  onSelect,
  me,
  hint,
  focus,
  onLocate,
  locating,
  onExplore,
}: {
  places: Place[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  me: (Point & { accuracy: number }) | null;
  hint: Point | null;
  /** Changing this object moves the map: to its point, or out until you and the grounds both show. */
  focus: { point: Point } | { everything: true } | null;
  onLocate: () => void;
  locating: boolean;
  /** Called when someone drags the map themselves. */
  onExplore: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>({ width: 360, height: 440 });
  const [view, setView] = useState<View>(() => fitAll({ width: 360, height: 440 }));
  const [basemap, setBasemap] = useState<Basemap>("satellite");
  const [choosing, setChoosing] = useState(false);
  const touched = useRef(false);
  const flight = useRef(0);
  const lastTap = useRef({ time: 0, x: 0, y: 0 });
  const pointers = useRef(new Map<number, Point>());
  const dragged = useRef(0);
  const area = useMemo(() => reach(me), [me]);
  const latest = useRef({ size, area });
  latest.current = { size, area };

  const current = useRef(view);
  current.current = view;

  /** Glides the map to a new view. Very long trips just jump, so the tiles can keep up. */
  const glideTo = useCallback((to: View) => {
    touched.current = true;
    cancelAnimationFrame(flight.current);
    const from = current.current;
    const ratio = to.width / from.width;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || ratio > 6 || ratio < 1 / 6) {
      setView(to);
      return;
    }
    const began = performance.now();
    const step = (time: number) => {
      const progress = clamp((time - began) / 450, 0, 1);
      const eased = 1 - (1 - progress) ** 3;
      setView({
        x: from.x + (to.x - from.x) * eased,
        y: from.y + (to.y - from.y) * eased,
        width: from.width * ratio ** eased,
      });
      if (progress < 1) flight.current = requestAnimationFrame(step);
    };
    flight.current = requestAnimationFrame(step);
  }, []);
  useEffect(() => () => cancelAnimationFrame(flight.current), []);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry || entry.contentRect.width === 0) return;
      const next = { width: entry.contentRect.width, height: entry.contentRect.height };
      setSize(next);
      setView((current) =>
        touched.current ? limit(current, next, latest.current.area) : fitAll(next),
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BASEMAP_KEY);
      const known = basemaps.find((option) => option.id === saved);
      if (known) setBasemap(known.id);
    } catch {
      // Storage blocked (e.g. private mode): keep the satellite view.
    }
  }, []);

  const chooseBasemap = (next: Basemap) => {
    setBasemap(next);
    try {
      window.localStorage.setItem(BASEMAP_KEY, next);
    } catch {
      // Ignore: the choice just won't be remembered.
    }
  };

  /** Where the map ends up after zooming around `at` (pixels from the corner). */
  const zoomed = useCallback(
    (from: View, factor: number, at: Point = { x: size.width / 2, y: size.height / 2 }): View => {
      const width = limit({ ...from, width: from.width * factor }, size, area).width;
      const change = (from.width - width) / size.width;
      return limit(
        {
          width,
          x: from.x + (at.x - size.width / 2) * change,
          y: from.y + (at.y - size.height / 2) * change,
        },
        size,
        area,
      );
    },
    [size, area],
  );
  const zoom = useCallback(
    (factor: number, at: Point) => {
      touched.current = true;
      setView((from) => zoomed(from, factor, at));
    },
    [zoomed],
  );

  // React attaches wheel listeners as passive, so this one is added by hand.
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      zoom(event.deltaY > 0 ? 1.15 : 0.87, {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      });
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [zoom]);

  useEffect(() => {
    if (!focus) return;
    touched.current = true;
    if ("everything" in focus) glideTo(fit(latest.current.area, latest.current.size, 1.7));
    else glideTo({ ...focus.point, width: Math.min(current.current.width, 520) });
  }, [focus, glideTo]);

  const unit = view.width / size.width;

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest("[data-map-control]")) return;
    cancelAnimationFrame(flight.current);
    setChoosing(false);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 1) dragged.current = 0;
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    const next = { x: event.clientX, y: event.clientY };
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
    pointers.current.set(event.pointerId, next);
    dragged.current += Math.hypot(next.x - previous.x, next.y - previous.y);
    if (dragged.current > 6) {
      box.current?.setPointerCapture(event.pointerId);
      onExplore();
    }

    if (other) {
      const before = Math.hypot(previous.x - other.x, previous.y - other.y);
      const after = Math.hypot(next.x - other.x, next.y - other.y);
      const rect = event.currentTarget.getBoundingClientRect();
      if (after > 0) {
        zoom(before / after, {
          x: (next.x + other.x) / 2 - rect.left,
          y: (next.y + other.y) / 2 - rect.top,
        });
      }
      return;
    }
    touched.current = true;
    setView((current) =>
      limit(
        {
          ...current,
          x: current.x - (next.x - previous.x) * unit,
          y: current.y - (next.y - previous.y) * unit,
        },
        size,
        area,
      ),
    );
  };

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.delete(event.pointerId) || event.type !== "pointerup") return;
    if (dragged.current > 6) return;
    // Double tap zooms in, for anyone holding their phone with one hand.
    const tap = { time: event.timeStamp, x: event.clientX, y: event.clientY };
    const previous = lastTap.current;
    lastTap.current = tap;
    if (tap.time - previous.time > 300 || Math.hypot(tap.x - previous.x, tap.y - previous.y) > 30)
      return;
    const rect = event.currentTarget.getBoundingClientRect();
    glideTo(zoomed(current.current, 0.5, { x: tap.x - rect.left, y: tap.y - rect.top }));
    lastTap.current = { time: 0, x: 0, y: 0 };
  };

  const height = view.width * (size.height / size.width);
  const zoomedIn = view.width < 720;
  const far = view.width > FAR_WIDTH;
  // The drawing only covers the grounds, so zoomed out it needs the street map behind it.
  const backdrop = basemap === "drawn" && far ? "street" : basemap;
  const scale = scaleBar(METRES_PER_UNIT * unit);
  const control =
    "grid size-11 place-items-center bg-card text-foreground hover:bg-secondary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset";

  return (
    <div
      ref={box}
      className="relative size-full touch-none overflow-hidden bg-sand select-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <svg
        viewBox={`${view.x - view.width / 2} ${view.y - height / 2} ${view.width} ${height}`}
        className="absolute inset-0 size-full"
        role="group"
        aria-label="Map of the Devon House grounds. North is up."
      >
        {streets.map((street) => (
          <polyline
            key={street.name}
            points={street.points}
            fill="none"
            strokeWidth="34"
            strokeLinejoin="round"
            className="stroke-card"
          />
        ))}
        <polygon points={property} className="fill-sage-soft" />
        <polygon points={courtyard} className="fill-sand" />
        {drives.map((points) => (
          <polyline
            key={points}
            points={points}
            fill="none"
            strokeWidth="11"
            strokeLinejoin="round"
            strokeLinecap="round"
            className="stroke-background"
          />
        ))}
        <polyline
          points={frontDrive}
          fill="none"
          strokeWidth="13"
          strokeLinejoin="round"
          className="stroke-background"
        />
        {trees.map(([x, y, radius]) => (
          <circle key={`${x},${y}`} cx={x} cy={y} r={radius} className="fill-sage/45" />
        ))}
        <circle cx="437" cy="492" r="17" className="fill-sage/70" />
        <circle cx="462" cy="788" r="17" className="fill-card stroke-sage" strokeWidth="4" />
        {buildings.map((points) => (
          <polygon key={points} points={points} className="fill-clay/55" />
        ))}
        <polygon points={mansion} className="fill-clay" />

        {backdrop !== "drawn" && (
          <BasemapTiles
            basemap={backdrop}
            unit={unit}
            area={{
              left: view.x - view.width / 2,
              top: view.y - height / 2,
              width: view.width,
              height,
            }}
          />
        )}
        {basemap === "satellite" && !far && (
          <polygon
            points={property}
            fill="none"
            strokeWidth={2 * unit}
            strokeDasharray={`${8 * unit} ${5 * unit}`}
            className="stroke-background/80"
          />
        )}

        {(basemap === "street" || far ? [] : STREET_LABELS).map((street) => (
          <text
            key={street.name}
            transform={`translate(${street.x} ${street.y}) rotate(${street.turn})`}
            fontSize={clamp(11 * unit, 8, 26)}
            textAnchor="middle"
            dominantBaseline="middle"
            strokeWidth={3 * unit}
            paintOrder="stroke"
            strokeLinejoin="round"
            className={
              basemap === "satellite"
                ? "fill-background stroke-ink/70"
                : "fill-muted-foreground stroke-transparent"
            }
          >
            {street.name}
          </text>
        ))}

        {hint && !far && (
          <circle
            cx={hint.x}
            cy={hint.y}
            r={Math.max(12 / METRES_PER_UNIT, 22 * unit)}
            strokeWidth={3 * unit}
            strokeDasharray={`${7 * unit} ${5 * unit}`}
            className="fill-lavender/35 stroke-ink motion-safe:animate-pulse"
          />
        )}

        {me && far && (
          <line
            x1={me.x}
            y1={me.y}
            x2={CENTRE.x}
            y2={CENTRE.y}
            strokeWidth={3.5 * unit}
            strokeDasharray={`${2 * unit} ${9 * unit}`}
            strokeLinecap="round"
            className={basemap === "satellite" ? "stroke-background" : "stroke-ink"}
          />
        )}
        {far && (
          <g
            role="button"
            tabIndex={0}
            aria-label="Devon House. Zoom in to the grounds"
            className="cursor-pointer focus-visible:outline-hidden [&:focus-visible>circle]:stroke-ink"
            onClick={() => dragged.current <= 6 && glideTo(fitAll(size))}
            onKeyDown={(event) => {
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              glideTo(fitAll(size));
            }}
          >
            <circle cx={CENTRE.x} cy={CENTRE.y} r={22 * unit} fill="transparent" />
            <circle
              cx={CENTRE.x}
              cy={CENTRE.y}
              r={9 * unit}
              strokeWidth={2.5 * unit}
              className="fill-ink stroke-card"
            />
            <text
              x={CENTRE.x}
              y={CENTRE.y + 22 * unit}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={13 * unit}
              strokeWidth={3.5 * unit}
              paintOrder="stroke"
              strokeLinejoin="round"
              className="fill-ink stroke-background/90 font-semibold"
            >
              Devon House
            </text>
          </g>
        )}

        {(far ? [] : places).map((place) => {
          const selected = place.id === selectedId;
          const labelled = selected || !place.minor || zoomedIn;
          const radius = (selected ? 9 : 6.5) * unit;
          const offset = radius + 5 * unit;
          return (
            <g
              key={place.id}
              role="button"
              tabIndex={0}
              aria-label={place.name}
              aria-pressed={selected}
              className="cursor-pointer focus-visible:outline-hidden [&:focus-visible>circle]:stroke-ink"
              onClick={() => dragged.current <= 6 && onSelect(place.id)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                onSelect(place.id);
              }}
            >
              <circle cx={place.point.x} cy={place.point.y} r={20 * unit} fill="transparent" />
              <circle
                cx={place.point.x}
                cy={place.point.y}
                r={radius}
                strokeWidth={2.5 * unit}
                className={cn(
                  "stroke-card",
                  selected || place.id === "booth" ? "fill-ink" : "fill-primary",
                )}
              />
              {labelled && (
                <text
                  x={
                    place.point.x +
                    (place.label === "right" ? offset : place.label === "left" ? -offset : 0)
                  }
                  y={place.point.y + (place.label === "below" ? offset + 8 * unit : 0)}
                  textAnchor={
                    place.label === "right" ? "start" : place.label === "left" ? "end" : "middle"
                  }
                  dominantBaseline="central"
                  fontSize={13 * unit}
                  strokeWidth={3.5 * unit}
                  paintOrder="stroke"
                  strokeLinejoin="round"
                  className={cn(
                    "fill-ink stroke-background/90",
                    selected ? "font-semibold" : "font-medium",
                  )}
                >
                  {place.name}
                </text>
              )}
            </g>
          );
        })}

        {me && (
          <g
            aria-hidden="true"
            className="motion-safe:transition-transform motion-safe:duration-700"
            style={{ transform: `translate(${me.x}px, ${me.y}px)` }}
          >
            <circle r={me.accuracy / METRES_PER_UNIT} className="fill-[oklch(0.6_0.17_255)]/15" />
            <circle
              r={8 * unit}
              strokeWidth={3 * unit}
              className="fill-[oklch(0.55_0.19_255)] stroke-white"
            />
            {far && (
              <text
                y={21 * unit}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={13 * unit}
                strokeWidth={3.5 * unit}
                paintOrder="stroke"
                strokeLinejoin="round"
                className="fill-ink stroke-background/90 font-semibold"
              >
                You
              </text>
            )}
          </g>
        )}
      </svg>

      <div data-map-control className="absolute top-3 right-3 flex flex-col gap-2">
        <button
          type="button"
          aria-label="Show where I am"
          className={cn(control, "rounded-full shadow-md")}
          onClick={onLocate}
        >
          <LocateFixed className={cn("size-5", locating && "motion-safe:animate-spin")} />
        </button>
        <button
          type="button"
          aria-label="Show all of Devon House"
          className={cn(control, "rounded-full shadow-md")}
          onClick={() => glideTo(fitAll(size))}
        >
          <Maximize2 className="size-4.5" />
        </button>
        <div className="relative">
          <button
            type="button"
            aria-label="Change map style"
            aria-expanded={choosing}
            className={cn(control, "rounded-full shadow-md")}
            onClick={() => setChoosing((open) => !open)}
          >
            <Layers className="size-5" />
          </button>
          {choosing && (
            <div
              role="group"
              aria-label="Map style"
              className="absolute top-0 right-13 flex animate-in flex-col overflow-hidden rounded-2xl bg-card shadow-lg duration-150 fade-in zoom-in-95 motion-reduce:animate-none"
            >
              {basemaps.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={basemap === option.id}
                  onClick={() => {
                    chooseBasemap(option.id);
                    setChoosing(false);
                  }}
                  className="flex min-h-11 items-center justify-between gap-5 px-4 text-sm font-medium hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:ring-inset"
                >
                  {option.label}
                  <Check className={cn("size-4", basemap !== option.id && "invisible")} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="hidden flex-col divide-y divide-border overflow-hidden rounded-full shadow-md md:flex">
          <button
            type="button"
            aria-label="Zoom in"
            className={control}
            onClick={() => glideTo(zoomed(current.current, 0.6))}
          >
            <Plus className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            className={control}
            onClick={() => glideTo(zoomed(current.current, 1.6))}
          >
            <Minus className="size-5" />
          </button>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-7 left-2 md:bottom-1.5 rounded bg-background/85 px-1.5 pt-1 text-[0.65rem] text-ink">
        <div className="border-b-2 border-ink" style={{ width: scale.pixels }} />
        {scale.label}
      </div>
      <Attribution basemap={basemap} />
    </div>
  );
}
