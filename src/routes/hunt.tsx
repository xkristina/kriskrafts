import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy, LocateFixed, Lock } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";

import { HuntMap } from "@/components/hunt/HuntMap";
import { Logo, PillLink, SiteFooter } from "@/components/site/chrome";
import { InstagramIcon } from "@/components/site/decor";
import { clues, farAway, hunt, huntConsolation, huntCopy, huntRules } from "@/content/hunt";
import { site } from "@/content/site";
import {
  CENTRE,
  directionTo,
  distanceMetres,
  places as basePlaces,
  project,
  unproject,
  type Place,
  type Point,
} from "@/lib/devon-house";
import { cn } from "@/lib/utils";

const title = "Treasure Hunt at Devon House | Kris Krafts";
const description =
  "Follow the map, solve the clues and find a gold tag to win a free Kris Krafts keychain.";

export const Route = createFileRoute("/hunt")({
  validateSearch: z.object({ setup: z.coerce.number().optional().catch(undefined) }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HuntPage,
});

const places: Place[] = hunt.booth
  ? [
      {
        id: "booth",
        name: "Kris Krafts",
        note: "Our booth. Bring your gold tag here.",
        point: project(hunt.booth),
        label: "right",
      },
      ...basePlaces,
    ]
  : basePlaces;

const findPlace = (id: string | null) =>
  places.find((place) => place.id === (id === "booth" && !hunt.booth ? "south-lawn" : id));

/** The current time, or null until the page is running on the phone. */
function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

type Location = { lat: number; lng: number; accuracy: number };
type LocationStatus = "off" | "finding" | "on" | "blocked" | "unavailable";

function useLocation() {
  const [location, setLocation] = useState<Location | null>(null);
  const [status, setStatus] = useState<LocationStatus>("off");
  const watch = useRef<number | null>(null);

  const stop = () => {
    if (watch.current !== null) navigator.geolocation.clearWatch(watch.current);
    watch.current = null;
  };
  useEffect(() => stop, []);

  const start = () => {
    if (!("geolocation" in navigator)) {
      setStatus("unavailable");
      return;
    }
    stop();
    setStatus("finding");
    watch.current = navigator.geolocation.watchPosition(
      ({ coords }) => {
        setLocation({ lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy });
        setStatus("on");
      },
      (error) => {
        setLocation(null);
        setStatus(error.code === error.PERMISSION_DENIED ? "blocked" : "unavailable");
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 20000 },
    );
  };
  return { location, status, start };
}

const formatKm = (metres: number) => {
  if (metres < 1000) return `${Math.round(metres / 10) * 10} m`;
  const km = metres / 1000;
  return `${km < 10 ? km.toFixed(1) : Math.round(km).toLocaleString("en")} km`;
};

const pad = (value: number) => String(value).padStart(2, "0");

function countdown(milliseconds: number) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${pad(minutes)}m ${pad(seconds % 60)}s`;
  return `${minutes}m ${pad(seconds % 60)}s`;
}

function HuntPage() {
  const { setup } = Route.useSearch();
  const now = useNow();
  const { location, status, start } = useLocation();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ point: Point } | { everything: true } | null>(null);

  const me = useMemo(
    () => (location ? { ...project(location), accuracy: location.accuracy } : null),
    [location],
  );
  const selected = findPlace(selectedId);
  const metres = me && selected ? distanceMetres(me, selected.point) : null;
  const away = me ? distanceMetres(me, CENTRE) : 0;
  const nearby = me !== null && away < 400;

  const finished = now !== null && now >= Date.parse(hunt.end);
  const openCount = now === null ? 0 : clues.filter((clue) => now >= Date.parse(clue.at)).length;
  const current = openCount > 0 && !finished ? clues[openCount - 1] : undefined;
  const next = clues[openCount];
  const hintAt = current ? Date.parse(current.at) + hunt.hintAfterMinutes * 60_000 : null;
  const hintOpen = hunt.show && now !== null && hintAt !== null && now >= hintAt;
  const hint = hintOpen && current ? findPlace(current.place) : undefined;

  const select = (id: string, move = false) => {
    setSelectedId(id);
    const place = findPlace(id);
    if (move && place) setFocus({ point: place.point });
  };

  /** At Devon House: zoom to them. Anywhere else: show them and Devon House together. */
  const findMe = (at: Point, isNearby: boolean) =>
    setFocus(isNearby ? { point: { x: at.x, y: at.y } } : { everything: true });

  // Once they turn location on, bring the map to them the first time.
  const centred = useRef(false);
  useEffect(() => {
    if (!me || centred.current) return;
    centred.current = true;
    findMe(me, nearby);
  }, [me, nearby]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/70">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
          <Logo className="min-w-0" />
          <PillLink href={site.krafts.instagram} variant="outline" className="shrink-0">
            <InstagramIcon className="size-4" />
            Follow
          </PillLink>
        </div>
      </header>

      <main className="mx-auto max-w-3xl">
        <section className="px-4 pt-6 pb-5">
          <h1 className="font-display text-4xl leading-none tracking-tight md:text-5xl">
            {hunt.show ? hunt.title : "Devon House map"}
          </h1>
          {hunt.show && (
            <>
              <p className="mt-2 text-sm text-muted-foreground">
                {hunt.date} at Market at the Lawn, Devon House
              </p>
              <div className="mt-5 min-h-40 rounded-2xl bg-primary p-5 text-primary-foreground">
                {now === null ? (
                  <p>{hunt.intro}</p>
                ) : finished ? (
                  <p className="font-display text-2xl leading-snug">{hunt.finished}</p>
                ) : current ? (
                  <>
                    <p className="text-sm text-primary-foreground/85">
                      Clue {openCount} of {clues.length}
                    </p>
                    <p className="mt-2 font-display text-2xl leading-snug" aria-live="polite">
                      {current.text}
                    </p>
                    <p className="mt-4 text-sm text-primary-foreground/85 tabular-nums">
                      {hint ? (
                        <button
                          type="button"
                          className="min-h-11 underline underline-offset-4"
                          onClick={() => select(hint.id, true)}
                        >
                          {huntCopy.hintReady}
                        </button>
                      ) : (
                        hintAt && `${huntCopy.hintSoon} ${countdown(hintAt - now)}`
                      )}
                      {next && (
                        <span className="block">
                          {huntCopy.nextClue} {countdown(Date.parse(next.at) - now)}
                        </span>
                      )}
                    </p>
                  </>
                ) : (
                  <>
                    <p>{hunt.intro}</p>
                    <p className="mt-4 text-sm text-primary-foreground/85">{huntCopy.countdown}</p>
                    <p className="font-display text-3xl tabular-nums">
                      {countdown(Date.parse(hunt.start) - now)}
                    </p>
                  </>
                )}
              </div>
            </>
          )}
        </section>

        <section aria-label="Map">
          <HuntMap
            places={places}
            selectedId={selected?.id ?? null}
            onSelect={(id) => select(id)}
            me={me}
            hint={hint?.point ?? null}
            focus={focus}
          />

          <div className="border-b border-border px-4 py-4">
            <div aria-live="polite" className="min-h-12">
              {selected ? (
                <>
                  <p className="font-medium">
                    {selected.name}
                    {metres !== null && me && (
                      <span className="font-normal text-muted-foreground">
                        {metres < 8
                          ? ` · ${huntCopy.arrived}`
                          : metres < 1000
                            ? ` · about ${Math.round(metres / 5) * 5} m ${directionTo(me, selected.point)}`
                            : ` · ${formatKm(metres)} away`}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{selected.note}</p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {status === "on" ? huntCopy.tapPromptLocated : huntCopy.tapPrompt}
                </p>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (status === "on" && me) findMe(me, nearby);
                  else start();
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-background hover:bg-ink/90"
              >
                <LocateFixed className="size-4" />
                {status === "finding"
                  ? huntCopy.locating
                  : status === "on"
                    ? huntCopy.locateAgain
                    : huntCopy.locate}
              </button>
              <PillLink
                variant="outline"
                href={`https://www.google.com/maps/dir/?api=1&destination=${(() => {
                  const { lat, lng } = unproject((selected ?? findPlace("south-lawn")!).point);
                  return `${lat.toFixed(6)},${lng.toFixed(6)}`;
                })()}`}
              >
                Directions
              </PillLink>
            </div>
            {status === "on" && location && (
              <p className="mt-2 text-sm text-muted-foreground">
                {nearby
                  ? `${huntCopy.here} ${Math.round(location.accuracy)} m.`
                  : `You're ${formatKm(away)} away. ${farAway.find((step) => away < step.underKm * 1000)?.text ?? ""}`}
              </p>
            )}
            {status === "blocked" && <p className="mt-2 text-sm">{huntCopy.blocked}</p>}
            {status === "unavailable" && <p className="mt-2 text-sm">{huntCopy.notFound}</p>}
            <p className="mt-2 text-xs text-muted-foreground">{huntCopy.privacy}</p>
          </div>

          <ul
            aria-label="Places"
            className="flex gap-2 overflow-x-auto border-b border-border px-4 py-3 md:flex-wrap"
          >
            {places.map((place) => (
              <li key={place.id}>
                <button
                  type="button"
                  aria-pressed={selected?.id === place.id}
                  onClick={() => select(place.id, true)}
                  className={cn(
                    "min-h-11 rounded-full border px-4 text-sm whitespace-nowrap",
                    selected?.id === place.id
                      ? "border-ink bg-ink text-background"
                      : "border-border bg-card hover:bg-secondary",
                  )}
                >
                  {place.name}
                </button>
              </li>
            ))}
          </ul>
        </section>

        {setup === 1 && <SetupPanel location={location} status={status} onStart={start} />}

        {hunt.show && (
          <>
            <section className="px-4 py-10">
              <h2 className="font-display text-3xl">The clues</h2>
              <ol className="mt-4 divide-y divide-border">
                {clues.map((clue, index) => {
                  const open = index < openCount;
                  return (
                    <li key={clue.at} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 py-4">
                      <span className="font-medium tabular-nums">{clue.time}</span>
                      {open ? (
                        <p>{clue.text}</p>
                      ) : (
                        <p className="flex items-center gap-2 text-muted-foreground">
                          <Lock className="size-4 shrink-0" aria-hidden="true" />
                          {clue.locked}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className="bg-secondary px-4 py-10">
              <h2 className="font-display text-3xl">How to win</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5">
                {huntRules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
              <p className="mt-6">
                <strong className="font-medium">{huntConsolation.title}</strong>{" "}
                {huntConsolation.text}
              </p>
            </section>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

/** For the owner only: open /hunt?setup=1 and stand at a spot to copy its position. */
function SetupPanel({
  location,
  status,
  onStart,
}: {
  location: Location | null;
  status: LocationStatus;
  onStart: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const text = location ? `${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}` : "";

  return (
    <section className="border-b border-border bg-lavender-soft px-4 py-6">
      <h2 className="font-display text-2xl">Mark a spot</h2>
      <p className="mt-1 text-sm">
        Stand at your booth for a minute, then copy the numbers and send them to Claude to put your
        booth on the map.
      </p>
      {location ? (
        <>
          <p className="mt-3 font-medium tabular-nums select-all">{text}</p>
          <p className="text-sm text-muted-foreground">
            Within about {Math.round(location.accuracy)} m. Wait for this to drop below 10 if you
            can.
          </p>
          <button
            type="button"
            onClick={() =>
              navigator.clipboard.writeText(text).then(
                () => setCopied(true),
                () => setCopied(false),
              )
            }
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-background"
          >
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "Copied" : "Copy my spot"}
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={onStart}
          className="mt-3 inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-background"
        >
          {status === "finding" ? "Finding you…" : "Find my spot"}
        </button>
      )}
    </section>
  );
}
