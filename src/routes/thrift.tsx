import { createFileRoute } from "@tanstack/react-router";
import { Clock, MapPin, MessageCircle } from "lucide-react";

import { ArchPhoto } from "@/components/site/ArchPhoto";
import { Eyebrow, PillLink, SiteFooter, SiteHeader } from "@/components/site/chrome";
import { InstagramIcon, LeafSprig } from "@/components/site/decor";
import { showPrices, site } from "@/content/site";
import {
  claimSteps,
  comingSoonCards,
  thriftHero,
  thriftItems,
  type ThriftItem,
} from "@/content/thrift";
import { formatPrice } from "@/lib/format";

const description =
  "Thrift with Kris: hand-picked, one-of-a-kind pre-loved pieces in Kingston, Jamaica. Coming soon.";

export const Route = createFileRoute("/thrift")({
  head: () => ({
    meta: [
      { title: "Thrift with Kris | Pre-loved pieces coming soon" },
      { name: "description", content: description },
      { property: "og:title", content: "Thrift with Kris | Pre-loved pieces coming soon" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ThriftPage,
});

const stepIcons = [MessageCircle, Clock, MapPin];

function ItemCard({ item }: { item: ThriftItem }) {
  return (
    <li className="flex flex-col rounded-2xl bg-card p-3 shadow-xs">
      <div className="relative">
        <ArchPhoto
          photo={item.photo}
          alt={item.name}
          placeholderLabel={item.name}
          className="aspect-[4/5] w-full"
        />
        {item.sold && (
          <span className="absolute top-3 right-0 rotate-6 bg-ink px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] text-background">
            Sold
          </span>
        )}
      </div>
      <h3 className="mt-3 font-display text-lg leading-tight">{item.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">Size: {item.size}</p>
      <p className="text-sm text-muted-foreground">Condition: {item.condition}</p>
      {showPrices && <p className="mt-2 text-lg font-medium">{formatPrice(item.price)}</p>}
      {item.sold ? (
        <span className="mt-3 inline-flex min-h-11 items-center justify-center rounded-full bg-muted px-4 text-sm text-muted-foreground">
          Sold
        </span>
      ) : (
        <PillLink href={site.thrift.dm} className="mt-3 w-full">
          DM to claim
        </PillLink>
      )}
    </li>
  );
}

function ComingSoonCard() {
  return (
    <li className="rounded-2xl bg-card p-3">
      <ArchPhoto
        photo={undefined}
        alt=""
        placeholderText="Coming soon"
        className="aspect-[4/5] w-full"
      />
      <div className="mt-3 h-3 w-3/4 rounded-full bg-muted" aria-hidden="true" />
      <div className="mt-2 h-3 w-1/2 rounded-full bg-muted" aria-hidden="true" />
    </li>
  );
}

function ThriftPage() {
  const hasItems = thriftItems.length > 0;

  return (
    <div className="theme-thrift min-h-screen bg-background text-foreground">
      <SiteHeader page="thrift" />
      <main>
        <section className="relative overflow-hidden bg-secondary">
          <LeafSprig className="absolute top-6 -right-2 h-36 w-16 rotate-12 text-foreground/30 md:right-10 md:h-52 md:w-24" />
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-14 md:px-8 md:py-20">
            <div className="grid aspect-[3/4] w-32 place-items-center rounded-t-full bg-accent md:w-56">
              <div className="grid aspect-[3/4] w-[78%] place-items-center rounded-t-full border border-foreground/25">
                <LeafSprig className="h-20 w-10 text-foreground/60 md:h-32 md:w-16" />
              </div>
            </div>
            <div>
              <Eyebrow>Kingston, Jamaica</Eyebrow>
              <h1 className="mt-3 font-display text-5xl leading-[1.02] tracking-tight md:text-7xl">
                {thriftHero.title}
                <span className="mt-2 block text-3xl text-primary md:text-5xl">
                  {thriftHero.subtitle}
                </span>
              </h1>
              <p className="mt-5 max-w-md text-base text-muted-foreground">{thriftHero.text}</p>
              <PillLink href={site.thrift.instagram} className="mt-7 text-left">
                <InstagramIcon className="size-4 shrink-0" />
                Follow {site.thrift.handle} for the first drop
              </PillLink>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-16">
          {hasItems ? (
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
              {thriftItems.map((item) => (
                <ItemCard key={item.name} item={item} />
              ))}
            </ul>
          ) : (
            <>
              <h2 className="text-center font-display text-3xl md:text-4xl">
                The first drop is on its way
              </h2>
              <ul
                aria-label="Preview of items coming soon"
                className="mt-8 grid grid-cols-2 gap-3 opacity-60 md:grid-cols-3 md:gap-5 lg:grid-cols-4"
              >
                {Array.from({ length: comingSoonCards }, (_, index) => (
                  <ComingSoonCard key={index} />
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="bg-secondary">
          <div className="mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
            <h2 className="text-center font-display text-4xl md:text-5xl">
              How thrift claims work
            </h2>
            <div className="mx-auto mt-5 h-px w-12 bg-foreground/50" aria-hidden="true" />
            <ol className="mt-10 grid gap-8 md:grid-cols-3 md:divide-x md:divide-border">
              {claimSteps.map((step, index) => {
                const Icon = stepIcons[index] ?? MessageCircle;
                return (
                  <li key={step.title} className="flex flex-col items-center px-4 text-center">
                    <Icon className="size-8 text-primary" strokeWidth={1.4} aria-hidden="true" />
                    <h3 className="mt-4 font-display text-xl">
                      {index + 1}. {step.title}
                    </h3>
                    <p className="mt-2 max-w-xs text-sm text-muted-foreground">{step.text}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
