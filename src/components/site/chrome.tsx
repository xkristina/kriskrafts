import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { InstagramIcon, LeafSprig } from "@/components/site/decor";
import { tote } from "@/content/shop";
import { onlineOrders, site } from "@/content/site";
import { cn } from "@/lib/utils";

const pill =
  "group/pill inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-[background-color,transform,box-shadow] duration-300 hover:-translate-y-px hover:shadow-[0_8px_20px_-12px_oklch(0.45_0.045_135/0.6)] active:translate-y-0 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** A rounded button that opens an outside link (Instagram) in a new tab. */
export function PillLink({
  href,
  children,
  variant = "solid",
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "solid" | "outline" | "light";
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        pill,
        variant === "solid" && "bg-primary text-primary-foreground hover:bg-primary/90",
        variant === "outline" &&
          "border border-foreground/30 text-foreground hover:bg-foreground/5",
        variant === "light" && "bg-background text-foreground hover:bg-background/90",
        className,
      )}
    >
      {children}
    </a>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2", className)}>
      <LeafSprig className="h-9 w-5 shrink-0" />
      <span className="flex flex-col">
        <span className="font-display text-2xl leading-none">{site.name}</span>
        <span className="mt-1 text-[0.55rem] uppercase tracking-[0.2em] opacity-70">
          {site.tagline}
        </span>
      </span>
    </Link>
  );
}

const homeNav = [
  { label: "Keychains", hash: "keychains" },
  { label: "Planters", hash: "planters" },
  { label: "Totes", hash: "totes", soon: tote.comingSoon },
  { label: "NFC keychains", hash: "nfc" },
  { label: "How to order", hash: "how-to-order" },
];

export function SiteHeader({
  page,
}: {
  page: "home" | "gallery" | "thrift" | "pay" | "links" | "order";
}) {
  const cta =
    page !== "thrift"
      ? { href: site.krafts.dm, label: "Order via DM" }
      : { href: site.thrift.instagram, label: "Follow" };

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-3 md:flex md:justify-between md:px-8">
        <Logo className="min-w-0" />
        <nav
          aria-label="Main"
          className="order-last col-span-2 -mx-4 mt-2 flex gap-5 overflow-x-auto px-4 pb-1 text-sm whitespace-nowrap md:order-none md:mx-0 md:mt-0 md:px-0 md:pb-0"
        >
          <Link
            to="/gallery"
            className={cn(
              "py-1.5 hover:text-primary",
              page === "gallery" && "underline underline-offset-4",
            )}
          >
            Gallery
          </Link>
          {homeNav.map((item) => (
            <Link
              key={item.hash}
              to="/"
              hash={item.hash}
              className="relative py-1.5 after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:text-primary hover:after:scale-x-100"
            >
              {item.label}
              {"soon" in item && item.soon && (
                <span className="ml-1.5 rounded-full bg-lavender px-1.5 py-0.5 align-middle text-[0.6rem] font-medium uppercase tracking-[0.1em]">
                  Soon
                </span>
              )}
            </Link>
          ))}
          <Link
            to="/thrift"
            className={cn(
              "py-1.5 hover:text-primary",
              page === "thrift" && "underline underline-offset-4",
            )}
          >
            Thrift with Kris
          </Link>
        </nav>
        <PillLink href={cta.href} className="shrink-0">
          <InstagramIcon className="size-4" />
          {cta.label}
        </PillLink>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const accounts = [
    { label: "Kris Krafts", ...site.krafts },
    { label: "Thrift with Kris", ...site.thrift },
  ];
  return (
    <footer className="bg-ink text-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-8">
        <div>
          <Logo />
          <p className="mt-4 text-sm opacity-70">{site.location}</p>
          {onlineOrders && (
            <p className="mt-2 flex gap-5 text-sm">
              <Link to="/order" className="py-2 underline underline-offset-4 hover:opacity-80">
                Order online
              </Link>
              <Link to="/track" className="py-2 underline underline-offset-4 hover:opacity-80">
                Track an order
              </Link>
            </p>
          )}
        </div>
        <ul className="flex flex-col gap-3 sm:flex-row sm:gap-8">
          {accounts.map((account) => (
            <li key={account.handle}>
              <a
                href={account.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center gap-3 hover:opacity-80"
              >
                <InstagramIcon className="size-6 shrink-0" />
                <span className="flex flex-col text-sm">
                  <span className="opacity-70">{account.label}</span>
                  <span className="font-medium">{account.handle}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

/** Small uppercase label above a heading. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-xs uppercase tracking-[0.22em] text-muted-foreground", className)}>
      {children}
    </p>
  );
}
