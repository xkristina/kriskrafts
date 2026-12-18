import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarPlus, Check, Copy, HelpCircle, Lock, MapPin, Share2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";

import { HuntMap } from "@/components/hunt/HuntMap";
import {
  useLocation,
  useNow,
  useRemembered,
  useShare,
  type Location,
} from "@/components/hunt/hooks";
import {
  BigButton,
  Confetti,
  HeatMeter,
  PrizePhoto,
  PrizePicker,
  Step,
  bigButton,
} from "@/components/hunt/parts";
import { InstagramIcon, LeafSprig } from "@/components/site/decor";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  areaMetres,
  clues,
  farAway,
  hunt,
  huntConsolation,
  huntCopy,
  huntRules,
  type HuntPlaceId,
} from "@/content/hunt";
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
import { heatFor } from "@/lib/heat";
import { cn } from "@/lib/utils";

const title = "Treasure Hunt at Devon House | Kris Krafts";
const description =
  "Pick a keychain, follow the clues and find a gold tag at Devon House to win it free.";

export const Route = createFileRoute("/hunt")({
  validateSearch: z.object({
    setup: z.coerce.number().optional().catch(undefined),
    /** For the owner: /hunt?preview=2 shows clue 2 as if it had just dropped. */
    preview: z.coerce.number().int().min(1).max(clues.length).optional().catch(undefined),
  }),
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
        note: "That's us! Bring your gold tag here.",
        point: project(hunt.booth),
        label: "right",
      },
      ...basePlaces,
    ]
  : basePlaces;

/** Until the booth has a spot of its own, it's "somewhere on the South Lawn". */
const spotFor = (id: HuntPlaceId): HuntPlaceId =>
  id === "booth" && !hunt.booth ? "south-lawn" : id;
const findPlace = (id: string | null) => places.find((place) => place.id === id);
const boothPlace = findPlace(spotFor("booth"))!;

const formatDistance = (metres: number) => {
  if (metres < 1000) return `${Math.max(5, Math.round(metres / 5) * 5)} m`;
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
  if (hours > 0) return `${hours}h ${pad(minutes)}m`;
  return minutes > 0 ? `${minutes}m ${pad(seconds % 60)}s` : `${seconds}s`;
}

const directionsTo = (point: Point) => {
  const { lat, lng } = unproject(point);
  return `https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(6)},${lng.toFixed(6)}`;
};

function HuntPage() {
  const { setup, preview } = Route.useSearch();
  const previewTime = preview
    ? Date.parse(clues[preview - 1]!.at) + (hunt.hintAfterMinutes - 0.5) * 60_000
    : undefined;
  const now = useNow(previewTime);
  const { location, status, start } = useLocation();
  const { share, copied } = useShare();
  const [prize, setPrize] = useRemembered<string | null>("kk-hunt-prize", null);
  const [started, setStarted] = useRemembered("kk-hunt-started", false);
  const [found, setFound] = useRemembered("kk-hunt-found", false);
  const [confirming, setConfirming] = useState(false);
  const [party, setParty] = useState(false);
  const [peek, setPeek] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ point: Point } | { everything: true } | null>(null);

  const me = useMemo(
    () => (location ? { ...project(location), accuracy: location.accuracy } : null),
    [location],
  );
  const away = me ? distanceMetres(me, CENTRE) : null;
  const nearby = away !== null && away < 400;
  const selected = findPlace(selectedId);

  const finished = now !== null && now >= Date.parse(hunt.end);
  const openCount = now === null ? 0 : clues.filter((clue) => now >= Date.parse(clue.at)).length;
  const current = openCount > 0 && !finished ? clues[openCount - 1] : undefined;
  const hintAt = current ? Date.parse(current.at) + hunt.hintAfterMinutes * 60_000 : null;
  const hintOpen = now !== null && hintAt !== null && now >= hintAt;
  const spot = current ? findPlace(spotFor(current.place)) : undefined;
  const hunting = hunt.show && started && !found && current !== undefined;

  const fromSpot =
    hunting && me && nearby && spot && current
      ? Math.max(0, distanceMetres(me, spot.point) - areaMetres[spotFor(current.place)])
      : null;
  const heat = fromSpot === null ? null : heatFor(fromSpot);

  // Only call it warmer or colder after a real move, because GPS wobbles.
  const lastMove = useRef<{ clue: number; metres: number } | null>(null);
  const [trend, setTrend] = useState<"warmer" | "colder" | null>(null);
  useEffect(() => {
    if (fromSpot === null) return;
    const last = lastMove.current;
    if (!last || last.clue !== openCount) {
      lastMove.current = { clue: openCount, metres: fromSpot };
      setTrend(null);
    } else if (Math.abs(fromSpot - last.metres) >= 6) {
      setTrend(fromSpot < last.metres ? "warmer" : "colder");
      lastMove.current = { clue: openCount, metres: fromSpot };
    }
  }, [fromSpot, openCount]);

  // A little buzz when they get warmer, on phones that can.
  const lastHeat = useRef(heat);
  useEffect(() => {
    if (heat !== null && lastHeat.current !== null && heat > lastHeat.current)
      navigator.vibrate?.(heat === 4 ? [80, 60, 80] : 60);
    lastHeat.current = heat;
  }, [heat]);

  // A new clue always takes over the card.
  useEffect(() => {
    setPeek(null);
    setConfirming(false);
  }, [openCount]);

  // The map walks with them until they drag it or look at something else.
  const following = useRef(false);
  const findMe = (at: Point, isNearby: boolean) => {
    following.current = isNearby;
    setFocus(isNearby ? { point: { x: at.x, y: at.y } } : { everything: true });
  };
  const lookAt = (point: Point) => {
    following.current = false;
    setFocus({ point });
  };

  const centred = useRef(false);
  useEffect(() => {
    if (!me || (centred.current && !(following.current && nearby))) return;
    centred.current = true;
    findMe(me, nearby);
  }, [me, nearby]);

  const locate = () => {
    if (status === "on" && me) findMe(me, nearby);
    else start();
  };
  const show = (place: Place) => {
    setSelectedId(place.id);
    lookAt(place.point);
  };

  const locationProblem =
    status === "blocked" ? huntCopy.blocked : status === "unavailable" ? huntCopy.notFound : null;
  const shareButton = (text: string, label: string) => (
    <BigButton kind="second" className="flex-1" onClick={() => void share(text)}>
      <Share2 className="size-4.5" />
      {label}
    </BigButton>
  );

  const card = () => {
    if (selected) {
      const metres = me ? distanceMetres(me, selected.point) : null;
      return (
        <Step id={`place-${selected.id}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl leading-tight">{selected.name}</h2>
              {me && metres !== null && (
                <p className="mt-0.5 text-sm font-medium">
                  {metres < 8
                    ? "You're standing on it!"
                    : metres < 1000
                      ? `${formatDistance(metres)} ${directionTo(me, selected.point)} of you`
                      : `${formatDistance(metres)} away`}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setSelectedId(null)}
              className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-secondary"
            >
              <X className="size-5" />
            </button>
          </div>
          <p className="mt-2 text-muted-foreground">{selected.note}</p>
          <div className="mt-4 flex gap-2">
            <BigButton className="flex-1" onClick={() => setSelectedId(null)}>
              Got it
            </BigButton>
            <a
              href={directionsTo(selected.point)}
              target="_blank"
              rel="noopener noreferrer"
              className={bigButton("second", "flex-1")}
            >
              Directions
            </a>
          </div>
        </Step>
      );
    }

    if (!hunt.show)
      return (
        <Step id="map-only">
          <h1 className="font-display text-3xl">Devon House map</h1>
          <p className="mt-2 text-muted-foreground">Tap a pin to see what's there.</p>
        </Step>
      );

    if (now === null) return <div className="h-64" />;

    if (found)
      return (
        <Step id="found">
          <div className="flex items-center gap-4">
            <PrizePhoto name={prize} className="size-24" />
            <div>
              <h1 className="font-display text-3xl leading-tight">{huntCopy.wonTitle}</h1>
              <p className="mt-1">
                {huntCopy.wonText}
                {prize ? ` and ask for ${prize}.` : "."}
              </p>
            </div>
          </div>
          <BigButton className="mt-5 w-full" onClick={() => show(boothPlace)}>
            <MapPin className="size-5" />
            {huntCopy.booth}
          </BigButton>
          <div className="mt-2 flex">{shareButton(huntCopy.winText, huntCopy.shareWin)}</div>
          <BigButton kind="quiet" className="mt-1 w-full" onClick={() => setFound(false)}>
            {huntCopy.undo}
          </BigButton>
        </Step>
      );

    if (finished)
      return (
        <Step id="finished">
          <h1 className="font-display text-3xl">That's a wrap!</h1>
          <p className="mt-2">{hunt.finished}</p>
          <p className="mt-2 text-muted-foreground">{huntConsolation.text}</p>
          <BigButton className="mt-5 w-full" onClick={() => show(boothPlace)}>
            <MapPin className="size-5" />
            {huntCopy.booth}
          </BigButton>
        </Step>
      );

    if (!started)
      return (
        <Step id="intro">
          <h1 className="font-display text-3xl leading-tight">{huntCopy.introTitle}</h1>
          <p className="mt-1.5 mb-3 text-muted-foreground">{huntCopy.introText}</p>
          <PrizePicker value={prize} onChange={setPrize} />
          <BigButton
            className="mt-4 w-full"
            onClick={() => {
              setStarted(true);
              if (current) start();
            }}
          >
            {prize ? `Hunt for ${prize}` : "Start hunting"}
          </BigButton>
          {current && (
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {huntCopy.introLocation}
            </p>
          )}
        </Step>
      );

    if (!current)
      return (
        <Step id="waiting">
          <div className="flex items-center gap-4">
            <PrizePhoto name={prize} className="size-20" />
            <div>
              <h1 className="text-sm text-muted-foreground">{huntCopy.countdown}</h1>
              <p className="font-display text-4xl leading-tight tabular-nums">
                {countdown(Date.parse(hunt.start) - now)}
              </p>
              <p className="text-sm text-muted-foreground">{hunt.date}, 11am at Devon House</p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <a href="/hunt.ics" className={bigButton("main", "flex-1")}>
              <CalendarPlus className="size-5" />
              {huntCopy.remind}
            </a>
            {shareButton(huntCopy.shareText, huntCopy.share)}
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {copied
                ? huntCopy.shared
                : away !== null && !nearby
                  ? farLine(away)
                  : huntCopy.waiting}
            </p>
            <BigButton kind="quiet" className="px-0" onClick={() => setStarted(false)}>
              Change prize
            </BigButton>
          </div>
        </Step>
      );

    if (confirming)
      return (
        <Step id="confirm">
          <h1 className="font-display text-3xl">{huntCopy.confirmTitle}</h1>
          <p className="mt-1.5 text-muted-foreground">{huntCopy.confirmText}</p>
          <div className="mt-5 flex gap-2">
            <BigButton
              className="flex-1"
              onClick={() => {
                setFound(true);
                setConfirming(false);
                setParty(true);
                navigator.vibrate?.([60, 40, 60, 40, 160]);
                window.setTimeout(() => setParty(false), 5000);
              }}
            >
              {huntCopy.confirmYes}
            </BigButton>
            <BigButton kind="second" className="flex-1" onClick={() => setConfirming(false)}>
              {huntCopy.confirmNo}
            </BigButton>
          </div>
        </Step>
      );

    const shown = peek ?? openCount - 1;
    const shownClue = clues[shown]!;
    const next = clues[openCount];
    return (
      <>
        <div className="-mx-1.5 flex items-center justify-between gap-2">
          <div className="flex" role="group" aria-label="Clues">
            {clues.map((clue, index) => {
              const open = index < openCount;
              return (
                <button
                  key={clue.at}
                  type="button"
                  aria-label={`Clue ${index + 1}, ${open ? "open" : `opens at ${clue.time}`}`}
                  aria-pressed={index === shown}
                  onClick={() => setPeek(index === openCount - 1 ? null : index)}
                  className="grid size-11 place-items-center rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
                >
                  <span
                    className={cn(
                      "grid size-8 place-items-center rounded-full text-sm font-semibold transition-colors",
                      index === shown
                        ? "bg-ink text-background"
                        : open
                          ? "bg-sage-soft"
                          : "bg-muted text-muted-foreground",
                    )}
                  >
                    {open ? index + 1 : <Lock className="size-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
          {next && (
            <p className="pr-1.5 text-right text-xs text-muted-foreground tabular-nums">
              Next clue
              <br />
              {countdown(Date.parse(next.at) - now)}
            </p>
          )}
        </div>

        <Step id={`clue-${shown}`}>
          <h1 className="mt-2 font-display text-[1.45rem] leading-snug">
            {shown < openCount ? shownClue.text : shownClue.locked}
          </h1>
        </Step>

        {peek === null ? (
          <>
            <div className="mt-4">
              {heat !== null ? (
                <HeatMeter heat={heat} trend={trend} />
              ) : away !== null ? (
                <p className="text-muted-foreground">{farLine(away)}</p>
              ) : (
                <>
                  <BigButton
                    kind="second"
                    className="w-full"
                    disabled={status === "finding"}
                    onClick={start}
                  >
                    {status === "finding" ? huntCopy.locating : huntCopy.warmer}
                  </BigButton>
                  {locationProblem && <p className="mt-2 text-sm">{locationProblem}</p>}
                </>
              )}
            </div>
            {away !== null && !nearby ? (
              <a
                href={directionsTo(CENTRE)}
                target="_blank"
                rel="noopener noreferrer"
                className={bigButton("main", "mt-4 w-full")}
              >
                Directions to Devon House
              </a>
            ) : (
              <BigButton className="mt-4 w-full" onClick={() => setConfirming(true)}>
                {huntCopy.foundButton}
              </BigButton>
            )}
            <div className="mt-1 text-center">
              {hintOpen && spot ? (
                <BigButton kind="quiet" onClick={() => lookAt(spot.point)}>
                  {huntCopy.hintReady}
                </BigButton>
              ) : (
                hintAt && (
                  <p className="pt-2 text-sm text-muted-foreground tabular-nums">
                    {huntCopy.hintSoon} {countdown(hintAt - now)}
                  </p>
                )
              )}
            </div>
          </>
        ) : (
          <BigButton className="mt-5 w-full" onClick={() => setPeek(null)}>
            Back to clue {openCount}
          </BigButton>
        )}
      </>
    );
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-background text-foreground">
      <header className="z-10 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border/70 pr-2 pl-4">
        <Link to="/" className="flex min-h-11 items-center gap-2" aria-label="Kris Krafts home">
          <LeafSprig className="h-8 w-4 shrink-0" />
          <span className="font-display text-xl leading-none">
            {site.name}
            {preview && (
              <span className="ml-2 rounded-full bg-lavender px-2 py-0.5 font-sans text-xs">
                Preview
              </span>
            )}
          </span>
        </Link>
        <div className="flex items-center">
          <a
            href={site.krafts.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Follow ${site.krafts.handle} on Instagram`}
            className="grid size-11 place-items-center rounded-full hover:bg-secondary"
          >
            <InstagramIcon className="size-5.5" />
          </a>
          <HelpDialog />
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col md:flex-row-reverse">
        <section aria-label="Map" className="min-h-0 min-w-0 flex-1">
          <HuntMap
            places={places}
            selectedId={selected?.id ?? null}
            onSelect={setSelectedId}
            me={me}
            hint={hunting && hintOpen && spot ? spot.point : null}
            focus={focus}
            onLocate={locate}
            locating={status === "finding"}
            onExplore={() => {
              following.current = false;
            }}
          />
        </section>

        <section
          aria-label="Your hunt"
          className="relative z-10 -mt-5 max-h-[64dvh] shrink-0 overflow-y-auto overscroll-contain rounded-t-3xl bg-background px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_-12px_oklch(0.21_0.012_110/0.35)] md:mt-0 md:max-h-none md:w-[25rem] md:rounded-none md:border-r md:border-border md:pt-8 md:shadow-none"
        >
          {setup === 1 ? (
            <SetupPanel location={location} finding={status === "finding"} onStart={start} />
          ) : (
            <>
              {card()}
              {locationProblem && !hunting && <p className="mt-3 text-sm">{locationProblem}</p>}
            </>
          )}
        </section>
      </main>
      {party && <Confetti />}
    </div>
  );
}

const farLine = (metres: number) =>
  `You're ${formatDistance(metres)} away. ${farAway.find((step) => metres < step.underKm * 1000)?.text ?? ""}`;

function HelpDialog() {
  return (
    <Dialog>
      <DialogTrigger
        aria-label="How it works"
        className="grid size-11 place-items-center rounded-full hover:bg-secondary"
      >
        <HelpCircle className="size-5.5" strokeWidth={1.8} />
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-3xl sm:max-w-md">
        <DialogTitle className="font-display text-3xl font-normal">How it works</DialogTitle>
        <DialogDescription className="text-base text-foreground">
          A new clue drops every hour from 11am to 3pm. Solve it, let warmer or colder guide you,
          and bring the gold tag to our booth.
        </DialogDescription>
        <ul className="list-disc space-y-2 pl-5 text-sm">
          {huntRules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <p className="text-sm">
          <strong className="font-semibold">{huntConsolation.title}</strong> {huntConsolation.text}
        </p>
        <p className="text-sm text-muted-foreground">
          {huntCopy.taken} {huntCopy.privacy}
        </p>
        <p className="text-xs text-muted-foreground">
          Satellite pictures: Esri, Vantor, Earthstar Geographics and the GIS User Community. Map
          data © OpenStreetMap contributors.
        </p>
        <a
          href={site.krafts.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className={bigButton("main")}
        >
          <InstagramIcon className="size-5" />
          Follow {site.krafts.handle}
        </a>
      </DialogContent>
    </Dialog>
  );
}

/** For the owner only: open /hunt?setup=1 and stand at a spot to copy its position. */
function SetupPanel({
  location,
  finding,
  onStart,
}: {
  location: Location | null;
  finding: boolean;
  onStart: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const text = location ? `${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}` : "";

  return (
    <>
      <h1 className="font-display text-2xl">Mark a spot</h1>
      <p className="mt-1 text-sm">
        Stand at your booth for a minute, then copy the numbers and send them to Claude to put your
        booth on the map.
      </p>
      {location ? (
        <>
          <p className="mt-3 text-lg font-medium tabular-nums select-all">{text}</p>
          <p className="text-sm text-muted-foreground">
            Within about {Math.round(location.accuracy)} m. Wait for this to drop below 10 if you
            can.
          </p>
          <BigButton
            className="mt-4 w-full"
            onClick={() =>
              void navigator.clipboard.writeText(text).then(
                () => setCopied(true),
                () => setCopied(false),
              )
            }
          >
            {copied ? <Check className="size-5" /> : <Copy className="size-5" />}
            {copied ? "Copied" : "Copy my spot"}
          </BigButton>
        </>
      ) : (
        <BigButton className="mt-4 w-full" onClick={onStart}>
          {finding ? huntCopy.locating : "Find my spot"}
        </BigButton>
      )}
    </>
  );
}
