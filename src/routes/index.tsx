import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, MessageCircle, Nfc, Search } from "lucide-react";

import { ArchPhoto } from "@/components/site/ArchPhoto";
import { Eyebrow, PillLink, SiteFooter, SiteHeader } from "@/components/site/chrome";
import { InstagramIcon, LeafSprig } from "@/components/site/decor";
import { ToteArt, type ToteDesign } from "@/components/site/ToteArt";
import {
  moreKeychains,
  nfc,
  patoisKeychains,
  phoneStand,
  photos,
  planter,
  tote,
  zipperPouch,
  type Product,
} from "@/content/shop";
import { about, hero, market, orderSteps, site } from "@/content/site";
import { formatPrice, joinList } from "@/lib/format";

const description =
  "3D printed patois keychains, planters and hand-painted totes, handmade in Kingston, Jamaica. Order via Instagram DM.";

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

const toteDesigns: ToteDesign[] = ["arches", "hibiscus", "cherries", "stripes"];
const stepIcons = [Search, MessageCircle, MapPin];

function OrderButton({ className }: { className?: string }) {
  return (
    <PillLink href={site.krafts.dm} {...(className ? { className } : {})}>
      <InstagramIcon className="size-4" />
      Order via DM
    </PillLink>
  );
}

function ProductCard({ product }: { product: Product }) {
  return (
    <li className="flex flex-col items-center text-center">
      <ArchPhoto
        photo={product.photo}
        alt={`${product.name} keychain`}
        placeholderLabel={product.name}
        shape="dome"
        className="aspect-[7/6] w-full"
      />
      <h3 className="mt-3 font-display text-lg leading-tight">{product.name}</h3>
      {product.meaning && (
        <p className="mt-1 text-sm italic text-muted-foreground">“{product.meaning}”</p>
      )}
      <p className="mt-1.5 text-sm font-medium">{formatPrice(product.price)}</p>
    </li>
  );
}

function FeatureCard({ product, eyebrow }: { product: Product; eyebrow: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-5">
      <ArchPhoto
        photo={product.photo}
        alt={product.name}
        placeholderLabel={product.name}
        className="aspect-[3/4] w-full"
      />
      <div className="min-w-0">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h3 className="mt-2 font-display text-2xl leading-tight md:text-3xl">{product.name}</h3>
        {product.description && (
          <p className="mt-2 text-sm text-muted-foreground">{product.description}</p>
        )}
        <p className="mt-3 text-base font-medium">{formatPrice(product.price)}</p>
      </div>
    </div>
  );
}

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader page="home" />
      <main>
        {/* 1. Hero */}
        <section className="relative overflow-hidden">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-10 pb-14 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-center md:px-8 md:pt-16 md:pb-20">
            <div>
              <Eyebrow>{hero.eyebrow}</Eyebrow>
              <h1 className="mt-4 font-display text-5xl leading-[1.02] tracking-tight md:text-6xl">
                {hero.headline.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h1>
              <p className="mt-5 max-w-md text-base text-muted-foreground">{hero.text}</p>
              <OrderButton className="mt-7" />
            </div>

            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute inset-x-[8%] top-0 h-[70%] rounded-t-full bg-sage-soft"
              />
              <div
                aria-hidden="true"
                className="absolute top-[4%] right-[10%] size-10 rounded-full bg-clay/80 md:size-14"
              />
              <LeafSprig className="absolute -top-2 right-0 h-24 w-12 rotate-12 text-foreground/70 md:h-32 md:w-16" />
              <ul className="relative grid grid-cols-3 items-end gap-2 pt-12 md:gap-3 md:pt-16">
                <li>
                  <ArchPhoto
                    photo={planter.photo}
                    alt="Planter"
                    placeholderLabel="Planter"
                    className="aspect-[3/5] w-full bg-background/80"
                  />
                  <p className="mt-2 text-center text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
                    Planters
                  </p>
                </li>
                <li>
                  <ArchPhoto
                    photo={photos.heroKeychain}
                    alt="Two pink Mi Dear patois keychains fresh off the 3D printer"
                    priority
                    className="aspect-[3/5] w-full"
                  />
                  <p className="mt-2 text-center text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
                    Patois keychains
                  </p>
                </li>
                <li>
                  {tote.photo ? (
                    <ArchPhoto photo={tote.photo} alt="Hand-painted tote" className="aspect-[3/5] w-full" />
                  ) : (
                    <div className="relative flex aspect-[3/5] w-full items-end justify-center overflow-hidden rounded-t-full bg-sand">
                      <ToteArt design="arches" className="w-[92%]" />
                      <span className="absolute inset-x-0 bottom-0 bg-background/85 py-1 text-center text-[0.6rem] uppercase tracking-[0.12em] text-muted-foreground">
                        Sample design
                      </span>
                    </div>
                  )}
                  <p className="mt-2 text-center text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
                    Painted totes
                  </p>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 2. Say it in patois */}
        <section id="keychains" className="bg-secondary/60">
          <div className="mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
            <div className="text-center">
              <h2 className="font-display text-4xl md:text-5xl">Say it in patois</h2>
              <Eyebrow className="mt-3">
                3D printed keychains · {formatPrice(patoisKeychains[0]?.price ?? 0)} each
              </Eyebrow>
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4">
              {patoisKeychains.map((product) => (
                <ProductCard key={product.name} product={product} />
              ))}
            </ul>

            <img
              src={photos.keychainGroup}
              alt="A spread of Kris Krafts 3D printed keychains and desk signs"
              width={1500}
              height={960}
              loading="lazy"
              className="mt-14 aspect-[25/16] w-full rounded-2xl object-cover md:aspect-[5/2]"
            />

            <h3 className="mt-14 text-center font-display text-3xl md:text-4xl">More keychains</h3>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
              {moreKeychains.map((product) => (
                <ProductCard key={product.name} product={product} />
              ))}
            </ul>
            <div className="mt-10 flex justify-center">
              <OrderButton />
            </div>
          </div>
        </section>

        {/* 3. Planters and phone stands */}
        <section id="planters" className="mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
          <div className="grid gap-12 md:grid-cols-2 md:gap-10 md:divide-x md:divide-border">
            <FeatureCard product={planter} eyebrow="For your plant babies" />
            <div className="md:pl-10">
              <FeatureCard product={phoneStand} eyebrow="For your desk" />
            </div>
          </div>
        </section>

        {/* 4. Totes and zipper pouches */}
        <section id="totes" className="bg-secondary/60">
          <div className="mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
            <div className="grid gap-10 md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] md:items-center">
              <div>
                <Eyebrow>Art you can carry</Eyebrow>
                <h2 className="mt-3 font-display text-4xl md:text-5xl">{tote.name}</h2>
                <p className="mt-3 max-w-md text-muted-foreground">{tote.description}</p>
                <p className="mt-3 text-lg font-medium">{formatPrice(tote.price)}</p>

                <div className="mt-7 border-t border-border pt-6">
                  <h3 className="font-display text-2xl">{zipperPouch.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{zipperPouch.description}</p>
                  <p className="mt-2 font-medium">{formatPrice(zipperPouch.price)}</p>
                </div>
                <OrderButton className="mt-7" />
              </div>

              <div>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4">
                  {toteDesigns.map((design) => (
                    <li
                      key={design}
                      className="flex aspect-[3/4] items-end justify-center overflow-hidden rounded-t-full bg-background"
                    >
                      <ToteArt design={design} className="w-[88%]" />
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-center text-[0.7rem] uppercase tracking-[0.14em] text-muted-foreground">
                  Illustrated sample designs · real tote photos coming soon
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. NFC keychains */}
        <section id="nfc" className="mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
          <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-5 rounded-3xl bg-lavender-soft p-6 md:p-10">
            <div className="min-w-0">
              <span className="inline-block rounded-full bg-lavender px-3 py-1 text-xs font-medium uppercase tracking-[0.14em]">
                {nfc.status}
              </span>
              <h2 className="mt-4 font-display text-3xl leading-tight md:text-5xl">{nfc.title}</h2>
              <p className="mt-2 max-w-md text-sm text-foreground/75 md:text-base">{nfc.text}</p>
            </div>
            <div className="grid size-20 shrink-0 place-items-center rounded-full bg-lavender md:size-32">
              <Nfc className="size-9 md:size-14" strokeWidth={1.4} aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* 6. How to order */}
        <section id="how-to-order" className="mx-auto max-w-6xl px-4 pb-14 md:px-8 md:pb-20">
          <div className="text-center">
            <h2 className="font-display text-4xl md:text-5xl">How to order</h2>
            <Eyebrow className="mt-3">Three simple steps</Eyebrow>
          </div>
          <ol className="mt-10 grid gap-8 md:grid-cols-3 md:divide-x md:divide-border">
            {orderSteps.map((step, index) => {
              const Icon = stepIcons[index] ?? Search;
              return (
                <li key={step.title} className="flex flex-col items-center px-4 text-center">
                  <span className="grid size-14 place-items-center rounded-full bg-secondary">
                    <Icon className="size-6" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-xl">
                    {index + 1}. {step.title}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-muted-foreground">{step.text}</p>
                </li>
              );
            })}
          </ol>
          <div className="mt-10 flex justify-center">
            <OrderButton />
          </div>
        </section>

        {/* 7. Craft market banner */}
        {market.show && (
          <section className="bg-primary text-primary-foreground">
            <div className="relative mx-auto max-w-6xl overflow-hidden px-4 py-12 text-center md:px-8 md:py-16">
              <LeafSprig className="absolute top-4 -left-1 h-28 w-14 -rotate-12 opacity-40" />
              <LeafSprig className="absolute right-0 bottom-2 h-28 w-14 rotate-12 opacity-40" />
              <p className="text-xs uppercase tracking-[0.22em] opacity-80">Come say hi</p>
              <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl leading-tight md:text-5xl">
                {market.title}
              </h2>
              <p className="mx-auto mt-4 max-w-md text-sm opacity-90 md:text-base">
                Free gifts on purchases over {joinList(market.giftLevels.map(formatPrice))}.
              </p>
            </div>
          </section>
        )}

        {/* 8. Thrift with Kris sneak peek */}
        <section className="theme-thrift bg-background">
          <div className="mx-auto grid max-w-6xl grid-cols-[auto_minmax(0,1fr)] items-center gap-5 px-4 py-12 md:gap-10 md:px-8 md:py-16">
            <div className="grid aspect-[3/4] w-24 place-items-center rounded-t-full bg-accent md:w-36">
              <LeafSprig className="h-16 w-8 text-foreground/60" />
            </div>
            <div className="min-w-0">
              <Eyebrow>Sneak peek · Thrift with Kris</Eyebrow>
              <h2 className="mt-2 font-display text-3xl leading-tight md:text-5xl">
                Pre-loved pieces coming soon
              </h2>
              <Link
                to="/thrift"
                className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4 hover:text-primary"
              >
                Take a peek
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Meet Kris */}
        <section className="mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-6 md:mx-auto md:max-w-3xl md:gap-10">
            <ArchPhoto
              photo={about.photo}
              alt="Kris, the maker behind Kris Krafts"
              placeholderLabel="Photo of Kris"
              className="aspect-[4/5] w-full"
            />
            <div className="min-w-0">
              <h2 className="font-display text-3xl md:text-4xl">{about.title}</h2>
              <p className="mt-3 text-sm text-muted-foreground md:text-base">{about.text}</p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
