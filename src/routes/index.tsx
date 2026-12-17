import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, MapPin, MessageCircle, Nfc, Search } from "lucide-react";
import type { CSSProperties } from "react";

import { ArchPhoto } from "@/components/site/ArchPhoto";
import { Eyebrow, PillLink, SiteFooter, SiteHeader } from "@/components/site/chrome";
import { InstagramIcon, LeafSprig } from "@/components/site/decor";
import { MarketBar, MarketPopup } from "@/components/site/MarketAnnouncement";
import { Marquee, delay, useScrollReveal } from "@/components/site/motion";
import { PouchArt, ToteArt, type ToteDesign } from "@/components/site/ToteArt";
import {
  availableFirst,
  heroPhotos,
  keychainGroups,
  keychains,
  nfc,
  phoneStand,
  planter,
  tote,
  zipperPouch,
  type Product,
} from "@/content/shop";
import { about, flair, hero, market, orderSteps, site } from "@/content/site";
import { formatPrice, joinList } from "@/lib/format";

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
const sampleSets: { design: ToteDesign; label: string }[] = [
  { design: "arches", label: "Sage arches" },
  { design: "hibiscus", label: "Hibiscus" },
];
const heroArches = [
  { label: "Planters", alt: "Planter", photo: heroPhotos.planter, tint: "bg-lavender-soft" },
  { label: "Keychains", alt: "Keychains", photo: heroPhotos.keychain, tint: "bg-sage-soft" },
  {
    label: "Painted totes",
    alt: "Hand-painted tote",
    photo: heroPhotos.tote,
    tint: "bg-lavender-soft",
  },
];
const stepIcons = [Search, MessageCircle, MapPin];
const marqueeWords = [...keychains.map((k) => k.name), ...flair.marqueeExtras];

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

/** Shows the price, or a "Coming soon" badge for items that aren't available yet. */
function PriceOrSoon({ product, className }: { product: Product; className: string }) {
  if (product.comingSoon) return <ComingSoonBadge className={className} />;
  return <p className={className}>{formatPrice(product.price)}</p>;
}

/** Big friendly section title with a little sparkle. */
function SectionTitle({ title, eyebrow }: { title: string; eyebrow: string }) {
  return (
    <div className="text-center" data-reveal>
      <h2 className="font-display text-5xl tracking-tight md:text-6xl">{title}</h2>
      <Eyebrow className="mt-3">{eyebrow}</Eyebrow>
    </div>
  );
}

function ProductCard({
  product,
  featured = false,
  index,
}: {
  product: Product;
  featured?: boolean;
  index: number;
}) {
  return (
    <li
      data-reveal
      style={delay(index)}
      className={`kk-card group flex flex-col ${featured ? "col-span-2 lg:row-span-2" : ""}`}
    >
      <div className="relative flex min-h-0 flex-col transition-transform lg:flex-1 duration-500 ease-out group-hover:-translate-y-1.5">
        <ArchPhoto
          photo={product.photo}
          alt={`${product.name} keychain`}
          placeholderLabel={product.name}
          shape="dome"
          className={`w-full transition-shadow duration-500 group-hover:shadow-[0_24px_40px_-28px_oklch(0.21_0.012_110/0.55)] ${featured ? "aspect-[7/6] lg:aspect-auto lg:flex-1" : "aspect-[7/6]"}`}
          imgClassName="kk-swing transition-[scale] duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3 px-0.5">
        <h3
          className={`font-display leading-tight ${featured ? "text-2xl md:text-3xl" : "text-lg md:text-xl"}`}
        >
          {product.name}
        </h3>
        <p className="shrink-0 text-sm font-medium text-muted-foreground">
          {formatPrice(product.price)}
        </p>
      </div>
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
      <ul className="mt-6 grid grid-flow-dense grid-cols-2 items-start gap-x-4 gap-y-8 lg:grid-cols-4 lg:items-stretch lg:gap-x-5">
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
  const lastLine = hero.headline.length - 1;

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <MarketBar />
      <SiteHeader page="home" />
      <main>
        {/* 1. Hero */}
        <section className="relative overflow-hidden">
          <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pt-10 pb-16 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:px-8 md:pt-16 md:pb-24">
            <div className="kk-rise">
              <Eyebrow>{hero.eyebrow}</Eyebrow>
              <h1 className="mt-4 font-display text-[3.4rem] leading-[0.98] tracking-tight md:text-7xl">
                {hero.headline.map((line, index) => (
                  <span key={line} className="block">
                    {/* Space between lines so the text reads "makes. Big" (it is still two lines). */}
                    {index > 0 && " "}
                    {index === lastLine ? (
                      <span className="italic text-primary">{line}</span>
                    ) : (
                      line
                    )}
                  </span>
                ))}
              </h1>
              <p className="mt-7 max-w-md text-base text-muted-foreground md:text-lg">
                {hero.text}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <OrderButton />
                <a
                  href="#keychains"
                  className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium"
                >
                  <span className="underline decoration-foreground/30 underline-offset-4 transition-colors group-hover:decoration-primary">
                    See the keychains
                  </span>
                  <ArrowRight
                    className="size-4 rotate-90 transition-transform duration-300 group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>

            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute inset-x-[4%] top-0 h-[72%] rounded-t-full bg-sage-soft"
              />
              <div
                aria-hidden="true"
                className="absolute top-[3%] right-[8%] size-12 rounded-full bg-clay/80 md:size-16"
              />
              <LeafSprig className="absolute -top-4 -right-1 h-28 w-14 rotate-12 text-foreground/70 md:h-36 md:w-18" />
              <ul className="relative grid grid-cols-3 items-end gap-2.5 pt-14 md:gap-4 md:pt-20">
                {heroArches.map((arch, i) => (
                  <li
                    key={arch.label}
                    className="kk-rise"
                    style={{ animationDelay: `${150 + i * 140}ms` } as CSSProperties}
                  >
                    <div className={i === 1 ? "md:-translate-y-6" : ""}>
                      {arch.photo ? (
                        <ArchPhoto
                          photo={arch.photo}
                          alt={arch.alt}
                          priority
                          className={`aspect-[3/5] w-full shadow-[0_24px_48px_-28px_oklch(0.21_0.012_110/0.7)] ${i === 1 ? "md:aspect-[3/5.6]" : ""}`}
                          imgClassName="transition-[scale] duration-700 hover:scale-105"
                        />
                      ) : (
                        <div
                          className={`relative flex aspect-[3/5] w-full items-end justify-center overflow-hidden rounded-t-full ${arch.tint} shadow-[0_24px_48px_-28px_oklch(0.21_0.012_110/0.7)]`}
                        >
                          <ToteArt
                            design="hibiscus"
                            className="w-[118%] max-w-none translate-y-[6%]"
                          />
                          <span className="absolute top-[22%] rounded-full bg-lavender px-2.5 py-1 text-[0.6rem] font-medium uppercase tracking-[0.14em] md:text-[0.65rem]">
                            Soon
                          </span>
                        </div>
                      )}
                    </div>
                    <p className="mt-3 text-center text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground md:text-xs">
                      {arch.label}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Scrolling name strip */}
        <div className="border-y border-border py-3 text-xs uppercase tracking-[0.22em] text-muted-foreground md:py-4">
          <Marquee items={marqueeWords} speed={60} separator="·" />
        </div>

        {/* 2. Keychains */}
        <section id="keychains" className="bg-secondary/60">
          <div className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-24">
            <SectionTitle title="Keychains" eyebrow="3D printed · cute, fun text" />
            {keychainGroups.map((group) => (
              <KeychainGroup key={group} group={group} />
            ))}
            <div className="mt-14 flex justify-center" data-reveal>
              <OrderButton />
            </div>
          </div>
        </section>

        {/* 3. Planters and phone stands */}
        <section id="planters" className="mx-auto max-w-6xl px-4 py-16 md:px-8 md:py-24">
          <div className="grid items-center gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-12">
            <div
              data-reveal
              className="kk-card group grid items-center gap-6 sm:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]"
            >
              <div className="relative">
                <ArchPhoto
                  photo={planter.photo}
                  alt={planter.name}
                  placeholderLabel={planter.name}
                  className="relative aspect-[3/4] w-full shadow-[0_24px_48px_-28px_oklch(0.21_0.012_110/0.7)]"
                  imgClassName="transition-[scale] duration-700 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0">
                <Eyebrow>For your plant babies</Eyebrow>
                <h2 className="mt-2 font-display text-4xl leading-tight md:text-5xl">
                  {planter.name}
                </h2>
                {planter.description && (
                  <p className="mt-3 text-muted-foreground">{planter.description}</p>
                )}
                <PriceOrSoon product={planter} className="mt-4 text-lg font-medium" />
                {planter.note && <p className="mt-3 text-sm italic text-clay">{planter.note}</p>}
                <OrderButton className="mt-6" />
              </div>
            </div>

            <div
              data-reveal
              style={delay(2, 90)}
              className="rounded-[2rem] bg-sage-soft p-7 md:p-9"
            >
              <Eyebrow>For your desk</Eyebrow>
              <h3 className="relative mt-2 font-display text-3xl leading-tight md:text-4xl">
                {phoneStand.name}
              </h3>
              {phoneStand.description && (
                <p className="relative mt-2 text-sm text-foreground/75">{phoneStand.description}</p>
              )}
              <PriceOrSoon product={phoneStand} className="relative mt-4 text-base font-medium" />
            </div>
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
                <ul className="grid grid-cols-2 gap-4">
                  {sampleSets.map((set, i) => (
                    <li
                      key={set.design}
                      className={`group text-center ${i === 1 ? "md:mt-12" : ""}`}
                    >
                      <div
                        className={`flex aspect-[3/4] items-end justify-center overflow-hidden rounded-t-full ${i === 0 ? "bg-sage-soft" : "bg-lavender-soft"}`}
                      >
                        <ToteArt
                          design={set.design}
                          className="w-[92%] transition-transform duration-500 group-hover:-translate-y-2"
                        />
                      </div>
                      <div className="mt-3 flex aspect-[3/2] items-center justify-center overflow-hidden rounded-2xl bg-background">
                        <PouchArt
                          design={set.design}
                          className="w-[82%] transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <p className="mt-2 font-display text-lg italic">{set.label}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-center text-[0.7rem] uppercase tracking-[0.14em] text-muted-foreground">
                  Illustrated samples · matching tote and pouch · photos coming soon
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
                <p className="mx-auto mt-5 max-w-md text-sm opacity-90 md:text-base">
                  Freebies with purchases over {joinList(market.giftLevels.map(formatPrice))}.
                </p>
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
            <div
              data-reveal
              className="grid aspect-[3/4] w-24 place-items-center rounded-t-full bg-accent transition-transform duration-500 group-hover:-translate-y-1 md:w-40"
            >
              <LeafSprig className="h-16 w-8 text-foreground/60 md:h-24 md:w-12" />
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
            <div data-reveal>
              <ArchPhoto
                photo={about.photo}
                alt="Kris, the maker behind Kris Krafts"
                placeholderLabel="Photo of Kris"
                className="aspect-[4/5] w-full"
              />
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
