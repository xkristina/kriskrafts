import { useEffect, useState } from "react";

import { LeafSprig } from "@/components/site/decor";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { market } from "@/content/site";
import { formatPrice } from "@/lib/format";

const giftLine = market.showFreebies
  ? `Freebies with purchases over ${formatPrice(market.popupGiftLevel)}.`
  : "South Lawn, Devon House · 10am to 6pm.";

/** Slim strip at the very top of the page. */
export function MarketBar() {
  if (!market.show) return null;
  return (
    <p className="bg-primary px-4 py-2 text-center text-xs font-medium text-primary-foreground md:text-sm">
      {market.title}
    </p>
  );
}

/**
 * Pop-up shown once per visitor. Changing the market title in
 * src/content/site.ts makes it show again for the new event.
 */
export function MarketPopup() {
  const [open, setOpen] = useState(false);
  const storageKey = `kk-market-seen:${market.title}`;

  useEffect(() => {
    if (!market.show) return;
    try {
      if (window.localStorage.getItem(storageKey)) return;
    } catch {
      // Storage blocked (e.g. private mode): still show the pop-up.
    }
    setOpen(true);
  }, [storageKey]);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      try {
        window.localStorage.setItem(storageKey, "1");
      } catch {
        // Ignore: the pop-up will simply show again next visit.
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[calc(100vw-2rem)] rounded-3xl border-primary bg-primary p-8 text-center text-primary-foreground sm:max-w-md">
        <LeafSprig className="mx-auto h-14 w-7 text-primary-foreground/80" />
        <DialogHeader className="items-center text-center sm:text-center">
          <p className="text-xs uppercase tracking-[0.22em] text-primary-foreground/80">
            Come say hi
          </p>
          <DialogTitle className="font-display text-3xl leading-tight font-normal">
            {market.title}
          </DialogTitle>
          <DialogDescription className="text-base text-primary-foreground/90">
            {giftLine}
          </DialogDescription>
        </DialogHeader>
        <button
          type="button"
          onClick={() => handleOpenChange(false)}
          className="mx-auto mt-2 inline-flex min-h-11 items-center justify-center rounded-full bg-background px-6 text-sm font-medium text-foreground hover:bg-background/90"
        >
          See you there
        </button>
      </DialogContent>
    </Dialog>
  );
}
