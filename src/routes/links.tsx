import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Instagram, Landmark, ShoppingBag } from "lucide-react";

import { Eyebrow, SiteFooter, SiteHeader } from "@/components/site/chrome";

export const Route = createFileRoute("/links")({
  head: () => ({
    meta: [{ title: "Kris Krafts | Links" }],
  }),
  component: LinksPage,
});

const links = [
  {
    label: "Follow Kris Krafts",
    sub: "@kriskrafts.ja on Instagram",
    href: "https://www.instagram.com/kriskrafts.ja/",
    icon: Instagram,
  },
  {
    label: "Follow Thrift with Kris",
    sub: "@thriftwithkris.ja on Instagram",
    href: "https://www.instagram.com/thriftwithkris.ja/",
    icon: Instagram,
  },
  {
    label: "Pay by bank transfer",
    sub: "Tap to copy our NCB details",
    href: "/pay",
    icon: Landmark,
  },
  {
    label: "Shop the website",
    sub: "Browse everything, then DM to order",
    href: "/",
    icon: ShoppingBag,
  },
];

const codes = [
  { title: "Kris Krafts", note: "Scan to follow", src: "/qr/kriskrafts-instagram.webp" },
  { title: "Thrift with Kris", note: "Scan to follow", src: "/qr/thriftwithkris-instagram.webp" },
  { title: "Bank transfer", note: "Scan for bank transfer details", src: "/qr/pay.webp" },
];

function LinksPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader page="links" />
      <main className="mx-auto max-w-md px-4 py-10 md:py-16">
        <Eyebrow>Kris Krafts</Eyebrow>
        <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight md:text-5xl">
          All our links
        </h1>

        <ul className="mt-8 space-y-3">
          {links.map(({ label, sub, href, icon: Icon }) => {
            const inner = (
              <>
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lavender">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="flex-1">
                  <span className="block font-medium">{label}</span>
                  <span className="block text-sm text-muted-foreground">{sub}</span>
                </span>
                <ArrowUpRight className="size-5 text-muted-foreground" aria-hidden="true" />
              </>
            );
            const cls =
              "flex min-h-16 items-center gap-4 rounded-2xl border border-border bg-card px-4 py-3 active:bg-muted";
            return (
              <li key={label}>
                {href.startsWith("/") ? (
                  <Link to={href} className={cls}>
                    {inner}
                  </Link>
                ) : (
                  <a href={href} target="_blank" rel="noreferrer" className={cls}>
                    {inner}
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        <h2 className="mt-12 font-display text-2xl">Show a QR code</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Hold your screen up so someone can scan it.
        </p>
        <div className="mt-5 space-y-6">
          {codes.map((c) => (
            <figure key={c.title} id={c.title.toLowerCase().replace(/\s+/g, "-")}>
              <img
                src={c.src}
                alt={`${c.title} QR code: ${c.note}`}
                className="w-full rounded-2xl border border-border"
                loading="lazy"
              />
              <figcaption className="mt-2 text-center text-sm text-muted-foreground">
                {c.title} · {c.note}
              </figcaption>
            </figure>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
