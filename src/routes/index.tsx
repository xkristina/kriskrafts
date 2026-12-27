import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, MapPin, MessageCircle, Nfc, Search } from "lucide-react";
import { useState } from "react";

import { CutPiece, Paper, PhotoCutDefs } from "@/components/site/CutPaper";
import { Eyebrow, PillLink, SiteFooter, SiteHeader } from "@/components/site/chrome";
import { InstagramIcon, LeafSprig } from "@/components/site/decor";
import { MarketBar, MarketPopup } from "@/components/site/MarketAnnouncement";
import { Hero } from "@/components/site/Hero";
import { delay, useScrollReveal } from "@/components/site/motion";
import {
  availableFirst,
  keychainGroups,
  keychains,
  nfc,
  phoneStand,
  planter,
  planters,
  dominoTiles,
  tote,
  totePhotos,
  zipperPouch,
  type Look,
  type Product,
} from "@/content/shop";
import { about, colours, flair, market, orderSteps, showPrices, site } from "@/content/site";
import { formatPrice, joinList } from "@/lib/format";
import { DominoTiles } from "@/components/site/DominoTiles";

const description =
  "3D printed keychains, planters and hand-painted totes, handmade in Kingston, Jamaica. Order via Instagram DM.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kris Krafts | Handmade in Kingston, Jamaica" },
      { name: "description", content: description },
      { property: "og:title", content: "Kris Krafts | Handmade in Kingston, Jamaica" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

/** The sample designs shown as a matching tote and pouch. */
const stepIcons = [Search, MessageCircle, MapPin];

function OrderButton({ className, variant }: { className?: string; variant?: "solid" | "light" }) {
  return (
    <PillLink
      href={site.krafts.dm}
      {...(variant ? { variant } : {})}
      {...(className ? { className } : {})}
    >
      <InstagramIcon className="size-4 transition-transform duration-300 group-hover/pill:-rotate-12 group-hover/pill:scale-110" />
      Order via DM
      <ArrowUpRight
        className="-ml-0.5 size-3.5 transition-transform duration-300 group-hover/pill:translate-x-0.5 group-hover/pill:-translate-y-0.5"
        aria-hidden="true"
      />
    </PillLink>
  );
}

function ComingSoonBadge({ className }: { className?: string }) {
  return (
    <span
      className={`inline-block rounded-full bg-lavender px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.14em] ${className ?? ""}`}
    >
      Coming soon
    </span>
  );
}

/** Shows the price (when prices are on), or a "Coming soon" badge for items that aren't available yet. */
function PriceOrSoon({ product, className }: { product: Product; className: string }) {
  if (product.comingSoon) return <ComingSoonBadge className={className} />;
  if (!showPrices) return null;
  return <p className={className}>{formatPrice(product.price)}</p>;
}

/** Big friendly section title with a little sparkle. */
function SectionTitle({ title, eyebrow, instant = false }: { title: string; eyebrow: string; instant?: boolean }) {
  return (
    <div className="text-center" data-reveal={instant ? undefined : true}>
      <h2 className="font-display text-5xl tracking-tight md:text-6xl">{title}</h2>
      <Eyebrow className="mt-3">{eyebrow}</Eyebrow>
    </div>
  );
}

function ProductCard({
  product,
  featured = false,
  index,
  kind = "keychain",
}: {
  product: Product;
  featured?: boolean;
  index: number;
  kind?: string;
}) {
  const looks: (Look & { style?: string })[] = [product, ...(product.otherStyles ?? [])];
  const [picked, setPicked] = useState(0);
  const look = looks[picked] ?? product;

  return (
    <li
      data-reveal="stick"
      style={delay(index % 4)}
      className={`kk-card group flex flex-col ${featured ? "col-span-2 lg:row-span-2" : ""}`}
    >
      <CutPiece
        look={look}
        alt={`${product.name} ${kind}${look.style ? `, ${look.style.toLowerCase()}` : ""}`}
        className="w-full"
        imgClassName="kk-swing"
      />
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 px-0.5">
        <h3
          className={`font-display leading-tight ${featured ? "text-3xl md:text-4xl" : "text-lg md:text-xl"}`}
        >
          {product.name}
        </h3>
        {showPrices && (
          <p className="shrink-0 text-sm font-medium text-muted-foreground">
            {formatPrice(product.price)}
          </p>
        )}
      </div>
      {looks.length > 1 && (
        <div className="flex gap-4 px-0.5" role="group" aria-label={`${product.name} styles`}>
          {looks.map((option, i) => (
            <button
              key={option.style}
              type="button"
              aria-pressed={i === picked}
              onClick={() => setPicked(i)}
              className="min-h-11 text-sm text-muted-foreground underline-offset-4 hover:text-foreground aria-pressed:font-medium aria-pressed:text-foreground aria-pressed:underline"
            >
              {option.style}
            </button>
          ))}
        </div>
      )}
    </li>
  );
}

/** One quiet card listing the keychains that aren't ready yet, instead of a row of empty tiles. */
function WorkbenchCard({ items, className }: { items: Product[]; className: string }) {
  return (
    <li
      data-reveal
      className={`flex flex-col justify-center rounded-[2rem] bg-background/70 p-6 md:p-8 ${className}`}
    >
      <ComingSoonBadge className="self-start" />
      <h4 className="mt-4 font-display text-2xl leading-tight">{flair.workbenchTitle}</h4>
      <p className="mt-2 text-sm leading-relaxed text-foreground/80">
        {items.map((item) => item.name).join(" · ")}
      </p>
      <p className="mt-3 text-xs text-muted-foreground">{flair.workbenchText}</p>
    </li>
  );
}

/** Lays a keychain group out as a bento: first item big, the rest around it. */
function KeychainGroup({ group }: { group: string }) {
  const inGroup = keychains.filter((product) => (product.group ?? "More") === group);
  const ready = availableFirst(inGroup).filter((p) => !p.comingSoon);
  const soon = inGroup.filter((p) => p.comingSoon);
  if (inGroup.length === 0) return null;

  // How many grid slots the "coming soon" card should fill so rows end neatly.
  const rest = Math.max(ready.length - 1, 0);
  const lgSpan = ready.length === 0 ? 4 : 4 - (rest % 4 === 0 ? 0 : rest % 4) || 4;
  const smSpan = ready.length === 0 || rest % 2 === 0 ? 2 : 1;
  const spanClass = `${smSpan === 2 ? "col-span-2" : "col-span-1"} ${
    { 1: "lg:col-span-1", 2: "lg:col-span-2", 3: "lg:col-span-3", 4: "lg:col-span-4" }[lgSpan]
  }`;

  return (
    <div className="mt-16 first:mt-12">
      <div className="flex items-center gap-5" data-reveal>
        <h3 className="font-display text-3xl md:text-4xl">{group}</h3>
        <span className="h-px flex-1 bg-foreground/15" />
      </div>
      <ul className="mt-6 grid grid-flow-dense grid-cols-2 items-start gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
        {ready.map((product, i) => (
          <ProductCard key={product.name} product={product} featured={i === 0} index={i} />
        ))}
        {soon.length > 0 && <WorkbenchCard items={soon} className={spanClass} />}
      </ul>
    </div>
  );
}

function Index() {
  useScrollReveal();

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <PhotoCutDefs />
      <MarketBar />
      <SiteHeader page="home" />
      <main>
        {/* 1. Hero */}
        <Hero cta={<OrderButton />} />

        {/* 2. Keychains */}
        <section id="keychains" className="bg-secondary/60">
          <div className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-24">
            <SectionTitle title="Keychains" eyebrow="3D printed · cute, fun text" />
            {keychainGroups.map((group) => (
              <KeychainGroup key={group} group={group} />
            ))}
            <div className="mt-16 rounded-[2rem] bg-background/70 p-6 md:p-8" data-reveal>
              <Eyebrow>Domino keychains</Eyebrow>
              <h3 className="mt-2 font-display text-3xl md:text-4xl">{dominoTiles.title}</h3>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">{dominoTiles.text}</p>
              <div className="mt-6">
                <DominoTiles />
              </div>
            </div>
            <div
              className="mt-14 flex flex-wrap items-center justify-center gap-x-7 gap-y-3"
              data-reveal
            >
              <OrderButton />
              <Link
                to="/gallery"
                className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium underline decoration-foreground/30 underline-offset-4 hover:decoration-primary"
              >
                See the full gallery
                <ArrowRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </section>

        {/* 3. Planters and phone stands */}
        <section id="planters" className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6" data-reveal>
            <div className="max-w-xl">
              <Eyebrow>For your plant babies</Eyebrow>
              <h2 className="mt-2 font-display text-5xl leading-[1.02] md:text-6xl">{planter.name}</h2>
              {planter.description && (
                <p className="mt-3 text-muted-foreground">{planter.description}</p>
              )}
              {planter.note && <p className="mt-2 text-sm italic text-clay">{planter.note}</p>}
            </div>
            <div className="flex flex-col items-start gap-3">
              <PriceOrSoon product={planter} className="text-lg font-medium" />
              <OrderButton />
            </div>
          </div>
          <ul className="mt-10 grid grid-cols-2 items-start gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
            {planters.map((product, i) => (
              <ProductCard key={product.name} product={product} index={i} kind="planter" />
            ))}
          </ul>
          <div
            data-reveal
            style={delay(2, 90)}
            className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-sage-soft p-7 md:p-9"
          >
            <div>
              <Eyebrow>For your desk</Eyebrow>
              <h3 className="mt-2 font-display text-3xl leading-tight md:text-4xl">{phoneStand.name}</h3>
              {phoneStand.description && (
                <p className="mt-2 text-sm text-foreground/75">{phoneStand.description}</p>
              )}
            </div>
            <PriceOrSoon product={phoneStand} className="text-base font-medium" />
          </div>
        </section>

        {/* 4. Totes and zipper pouches */}
        <section id="totes" className="bg-secondary/60">
          <div className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-24">
            <div className="grid gap-12 md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] md:items-center">
              <div data-reveal>
                <Eyebrow>Art you can carry</Eyebrow>
                <h2 className="mt-3 font-display text-5xl leading-[1.02] md:text-6xl">
                  {tote.name}
                </h2>
                <p className="mt-4 max-w-md text-muted-foreground">{tote.description}</p>
                <PriceOrSoon product={tote} className="mt-4 text-lg font-medium" />

                <div className="mt-8 border-t border-border pt-6">
                  <h3 className="font-display text-2xl md:text-3xl">{zipperPouch.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{zipperPouch.description}</p>
                  <PriceOrSoon product={zipperPouch} className="mt-3 font-medium" />
                </div>
                <OrderButton className="mt-8" />
              </div>

              <div data-reveal style={delay(2, 90)}>
                <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {totePhotos.map((t, i) => (
                    <li key={t.label} className={`group ${i % 3 === 1 ? "sm:mt-8" : ""}`}>
                      <div className="relative aspect-[4/5]">
                        <Paper
                          shape={t.shape}
                          tone={t.tone}
                          className={`absolute -inset-x-[2%] top-[14%] w-[104%] ${i % 2 ? "rotate-12" : "-rotate-12"}`}
                        />
                        <img
                          src={t.photo}
                          alt={`${t.label} hand-painted tote`}
                          loading="lazy"
                          className="absolute inset-[7%] size-[86%] object-contain drop-shadow-[0_10px_14px_rgba(40,20,50,0.22)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:-rotate-1"
                        />
                      </div>
                      <p className="mt-2 text-center font-display text-lg italic">{t.label}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-center text-[0.7rem] uppercase tracking-[0.14em] text-muted-foreground">
                  Each tote is one of a kind · DM to order
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. NFC keychains */}
        <section id="nfc" className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-24">
          <div
            data-reveal
            className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-5 overflow-hidden rounded-[2rem] bg-lavender-soft p-7 md:p-12"
          >
            <div className="relative min-w-0">
              <span className="inline-block rounded-full bg-lavender px-3 py-1 text-xs font-medium uppercase tracking-[0.14em]">
                {nfc.status}
              </span>
              <h2 className="mt-4 font-display text-4xl leading-tight md:text-6xl">{nfc.title}</h2>
              <p className="mt-3 max-w-md text-sm text-foreground/75 md:text-base">{nfc.text}</p>
            </div>
            <div className="relative grid size-24 shrink-0 place-items-center md:size-40">
              {[0, 1.3].map((d) => (
                <span
                  key={d}
                  aria-hidden="true"
                  className="kk-ripple absolute inset-0 rounded-full border border-lavender"
                  style={{ animationDelay: `${d}s` }}
                />
              ))}
              <div className="relative grid size-full place-items-center rounded-full bg-lavender">
                <Nfc className="size-10 md:size-16" strokeWidth={1.4} aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>

        {/* 5b. Filament colours */}
        <section id="colours" className="mx-auto max-w-6xl px-4 pb-16 md:px-8 md:pb-24">
          <SectionTitle title={colours.title} eyebrow={colours.eyebrow} instant />
          <p className="mx-auto mt-4 max-w-md text-center text-sm text-foreground/75 md:text-base">
            {colours.text}
          </p>
          <ul className="mt-10 grid grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-6 md:grid-cols-11">
            {colours.list.map((c) => (
              <li key={c.name} className="flex flex-col items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="kk-chip relative block aspect-[4/5] w-full max-w-[4.5rem] rounded-[0.9rem]"
                  style={{ backgroundColor: c.hex }}
                  data-finish={c.finish}
                >
                  <span className="absolute left-1/2 top-[14%] size-[22%] -translate-x-1/2 rounded-full bg-background shadow-[inset_0_1px_2px_rgba(0,0,0,0.25)]" />
                </span>
                <span className="text-center text-xs font-medium md:text-sm">{c.name}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center text-xs text-foreground/60">{colours.note}</p>
        </section>

        {/* 6. How to order */}
        <section id="how-to-order" className="mx-auto max-w-6xl px-4 pb-16 md:px-8 md:pb-24">
          <SectionTitle title="How to order" eyebrow="Three simple steps" />
          <ol className="relative mt-14 grid gap-12 md:grid-cols-3 md:gap-6">
            <li
              aria-hidden="true"
              className="absolute top-10 right-[16%] left-[16%] hidden border-t border-foreground/15 md:block"
            />
            {orderSteps.map((step, index) => {
              const Icon = stepIcons[index] ?? Search;
              return (
                <li
                  key={step.title}
                  data-reveal
                  style={delay(index, 140)}
                  className="group relative flex flex-col items-center px-4 text-center"
                >
                  <span className="relative grid size-20 place-items-center rounded-full bg-secondary transition-transform duration-500 group-hover:scale-105">
                    <Icon className="size-7" strokeWidth={1.5} aria-hidden="true" />
                    <span className="absolute -top-1 -right-1 grid size-8 place-items-center rounded-full bg-primary font-display text-base text-primary-foreground">
                      {index + 1}
                    </span>
                  </span>
                  <h3 className="mt-5 font-display text-2xl">{step.title}</h3>
                  <p className="mt-2 max-w-xs text-sm text-muted-foreground">{step.text}</p>
                </li>
              );
            })}
          </ol>
          <div className="mt-12 flex justify-center" data-reveal>
            <OrderButton />
          </div>
        </section>

        {/* 7. Craft market banner */}
        {market.show && (
          <section className="bg-primary text-primary-foreground">
            <div className="relative mx-auto max-w-6xl overflow-hidden px-4 py-14 text-center md:px-8 md:py-20">
              <LeafSprig className="absolute top-4 -left-1 h-32 w-16 -rotate-12 opacity-30" />
              <LeafSprig className="absolute right-0 bottom-2 h-32 w-16 rotate-12 opacity-30" />
              <div data-reveal>
                <p className="text-xs uppercase tracking-[0.22em] opacity-80">Come say hi</p>
                <h2 className="mx-auto mt-4 max-w-3xl font-display text-4xl leading-tight md:text-6xl">
                  {market.title}
                </h2>
                {market.showFreebies && (
                  <p className="mx-auto mt-5 max-w-md text-sm opacity-90 md:text-base">
                    Freebies with purchases over {joinList(market.giftLevels.map(formatPrice))}.
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 8. Thrift with Kris sneak peek */}
        <section className="theme-thrift bg-background">
          <Link
            to="/thrift"
            className="group mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)] items-center gap-5 px-4 py-14 md:gap-10 md:px-8 md:py-20"
          >
            <div data-reveal="stick" className="w-28 md:w-56">
              <Paper
                shape="paper-petals"
                tone="plum"
                className="aspect-square w-full transition-transform duration-700 group-hover:rotate-12"
              />
            </div>
            <div className="min-w-0" data-reveal>
              <Eyebrow>Sneak peek · Thrift with Kris</Eyebrow>
              <h2 className="mt-2 font-display text-3xl leading-tight md:text-6xl">
                Pre-loved pieces coming soon
              </h2>
              <span className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4 group-hover:text-primary">
                Take a peek
                <ArrowRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1.5"
                  aria-hidden="true"
                />
              </span>
            </div>
          </Link>
        </section>

        {/* Meet Kris */}
        <section className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-24">
          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-6 md:mx-auto md:max-w-3xl md:gap-12">
            <div data-reveal="stick">
              {about.photo ? (
                <CutPiece look={{ photo: about.photo }} alt="Kris, the maker behind Kris Krafts" />
              ) : (
                <Paper shape="paper-palm" tone="leaf" className="aspect-square w-full" />
              )}
            </div>
            <div className="min-w-0" data-reveal style={delay(1, 90)}>
              <h2 className="font-display text-4xl md:text-5xl">{about.title}</h2>
              <p className="mt-3 text-sm text-muted-foreground md:text-base">{about.text}</p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <MarketPopup />
    </div>
  );
}
