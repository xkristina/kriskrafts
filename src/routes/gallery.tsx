import * as Dialog from "@radix-ui/react-dialog";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useRef, useState } from "react";

import { PillLink, SiteFooter, SiteHeader } from "@/components/site/chrome";
import { CutPiece, Paper, PhotoCutDefs } from "@/components/site/CutPaper";
import { InstagramIcon } from "@/components/site/decor";
import { delay, useScrollReveal } from "@/components/site/motion";
import type { Tone } from "@/content/shop";
import { gallery, showPrices, site } from "@/content/site";
import { formatPrice } from "@/lib/format";
import { galleryPieces, type GalleryPiece } from "@/lib/gallery";
import { cn } from "@/lib/utils";

const description =
  "Every Kris Krafts keychain and planter up close, handmade in Kingston, Jamaica. Order via Instagram DM.";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery | Kris Krafts" },
      { name: "description", content: description },
      { property: "og:title", content: "Gallery | Kris Krafts" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GalleryPage,
});

const pieces = galleryPieces();
const filters = ["All", ...new Set(pieces.map((item) => item.group))];

/** The page colour behind an opened piece: always a contrast to the piece's own paper. */
const room: Record<Tone, string> = {
  coral: "bg-pop-lilac text-ink",
  sun: "bg-pop-lagoon text-background",
  lagoon: "bg-pop-sun text-ink",
  plum: "bg-pop-coral text-ink",
  lilac: "bg-pop-plum text-background",
  leaf: "bg-pop-lilac text-ink",
};

const fullName = (item: GalleryPiece) => (item.style ? `${item.name}, ${item.style}` : item.name);

function GalleryPage() {
  const [filter, setFilter] = useState("All");
  const [openId, setOpenId] = useState<string | null>(null);
  useScrollReveal(filter);

  const shown = filter === "All" ? pieces : pieces.filter((item) => item.group === filter);

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <PhotoCutDefs />
      <SiteHeader page="gallery" />
      <main>
        <section className="relative mx-auto max-w-6xl px-4 pt-12 pb-8 md:px-8 md:pt-20 md:pb-12">
          <div
            className="kk-stick absolute top-28 -right-12 w-44 md:top-4 md:right-4 md:w-80"
            style={{ animationDelay: "350ms" }}
          >
            <Paper shape="paper-petals" tone="coral" className="aspect-square w-full" />
          </div>
          <h1 className="relative font-display text-[4rem] leading-[0.95] tracking-tight md:text-8xl">
            {gallery.headline.map((line, i) => (
              <span key={line} className="kk-line">
                {i > 0 && " "}
                <span
                  className={cn("kk-line-in", i > 0 && "italic")}
                  style={{ animationDelay: `${100 + i * 130}ms` }}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p className="relative mt-5 max-w-56 text-muted-foreground md:max-w-sm md:text-lg">
            {gallery.text}
          </p>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20 md:px-8 md:pb-28">
          <div
            role="group"
            aria-label="Filter the gallery"
            className="-mx-4 flex gap-6 overflow-x-auto px-4 md:mx-0 md:gap-8 md:px-0"
          >
            {filters.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={filter === name}
                onClick={() => setFilter(name)}
                className="min-h-11 shrink-0 font-display text-2xl text-muted-foreground decoration-pop-coral decoration-[3px] underline-offset-[6px] transition-colors hover:text-foreground aria-pressed:text-foreground aria-pressed:underline md:text-3xl"
              >
                {name}
              </button>
            ))}
          </div>

          <ul
            key={filter}
            className="mt-8 grid grid-flow-dense grid-cols-2 gap-x-4 gap-y-8 md:mt-12 md:grid-cols-4 md:gap-x-8 md:gap-y-12"
          >
            {shown.map((item, i) => {
              // Every so often one is stuck up big, to give the wall some rhythm.
              const big = shown.length > 4 && i % 9 === 0;
              return (
                <li
                  key={item.id}
                  data-reveal="stick"
                  style={delay(i % 4)}
                  className={cn("kk-card group", big && "col-span-2 row-span-2")}
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(item.id)}
                    className="block w-full rounded-3xl text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background focus-visible:outline-hidden"
                  >
                    <CutPiece look={item.look} alt="" imgClassName="kk-swing" />
                    <span
                      className={cn(
                        "mt-2 block text-center font-display leading-tight",
                        big ? "text-3xl" : "text-lg md:text-xl",
                      )}
                    >
                      {item.name}
                      {item.style && (
                        <span className="text-muted-foreground italic">
                          {" "}
                          {item.style.toLowerCase()}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
      <SiteFooter />
      <Viewer items={shown} openId={openId} onChange={setOpenId} />
    </div>
  );
}

/** Full-screen look at one piece. Swipe, use the arrows or the arrow keys to move along. */
function Viewer({
  items,
  openId,
  onChange,
}: {
  items: GalleryPiece[];
  openId: string | null;
  onChange: (id: string | null) => void;
}) {
  const touchStart = useRef<number | null>(null);
  const index = items.findIndex((item) => item.id === openId);
  const item = items[index];

  const go = (by: number) => {
    const next = items[(index + by + items.length) % items.length];
    if (next) onChange(next.id);
  };
  const round =
    "grid size-12 place-items-center rounded-full border border-current transition-transform hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 focus-visible:ring-offset-transparent focus-visible:outline-hidden";

  return (
    <Dialog.Root open={Boolean(item)} onOpenChange={(open) => !open && onChange(null)}>
      <Dialog.Portal>
        {item && (
          <Dialog.Content
            aria-describedby={undefined}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") go(1);
              if (event.key === "ArrowLeft") go(-1);
            }}
            onTouchStart={(event) => {
              touchStart.current = event.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(event) => {
              const from = touchStart.current;
              const to = event.changedTouches[0]?.clientX;
              touchStart.current = null;
              if (from === null || to === undefined || Math.abs(to - from) < 50) return;
              go(to < from ? 1 : -1);
            }}
            className={cn(
              "fixed inset-0 z-50 flex touch-pan-y flex-col overflow-y-auto transition-colors duration-700 focus:outline-hidden data-[state=open]:animate-in data-[state=open]:duration-300 data-[state=open]:fade-in",
              room[item.tone],
            )}
          >
            <div className="flex items-center justify-between px-4 pt-4 md:px-8 md:pt-6">
              <p className="text-sm tabular-nums">
                {index + 1} of {items.length}
              </p>
              <Dialog.Close className={round} aria-label="Close">
                <X className="size-5" aria-hidden="true" />
              </Dialog.Close>
            </div>
            <div className="mx-auto my-auto grid w-full max-w-6xl items-center gap-6 px-6 py-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-14 md:px-8">
              <div className="kk-stick mx-auto w-full max-w-[min(100%,52vh)] md:max-w-[min(100%,74vh)]">
                <CutPiece look={item.look} alt={fullName(item)} />
              </div>
              <div className="text-center md:text-left" aria-live="polite">
                <Dialog.Title className="font-display text-4xl leading-none tracking-tight md:text-6xl">
                  {item.name}
                </Dialog.Title>
                {(item.style || showPrices || item.price === undefined) && (
                  <p className="mt-3 text-lg">
                    {item.style && (
                      <span className="font-display italic">
                        {item.style}
                        {(showPrices || item.price === undefined) && " · "}
                      </span>
                    )}
                    {item.price === undefined
                      ? gallery.askText
                      : showPrices && formatPrice(item.price)}
                  </p>
                )}
                <PillLink href={site.krafts.dm} variant="light" className="mt-5 text-foreground">
                  <InstagramIcon className="size-4" />
                  Order via DM
                </PillLink>
              </div>
            </div>
            <div className="flex justify-center gap-4 px-4 pb-6 md:justify-end md:px-8 md:pb-8">
              <button
                type="button"
                className={round}
                aria-label="Previous piece"
                onClick={() => go(-1)}
              >
                <ArrowLeft className="size-5" aria-hidden="true" />
              </button>
              <button type="button" className={round} aria-label="Next piece" onClick={() => go(1)}>
                <ArrowRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          </Dialog.Content>
        )}
      </Dialog.Portal>
    </Dialog.Root>
  );
}
