import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Eyebrow, SiteFooter, SiteHeader } from "@/components/site/chrome";
import { payment } from "@/content/site";

export const Route = createFileRoute("/pay")({
  head: () => ({
    meta: [
      { title: "Pay Kris Krafts | Bank transfer details" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PayPage,
});

/** Copies text to the clipboard, with a fallback for older phone browsers. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement("textarea");
    box.value = text;
    box.setAttribute("readonly", "");
    box.style.position = "absolute";
    box.style.left = "-9999px";
    document.body.appendChild(box);
    box.select();
    const ok = document.execCommand("copy");
    box.remove();
    return ok;
  }
}

function useCopied() {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async (key: string, text: string) => {
    if (await copyText(text)) {
      setCopied(key);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 2000);
    }
  };
  return { copied, copy };
}

function PayPage() {
  const { copied, copy } = useCopied();
  const all = payment.details.map((d) => `${d.label}: ${d.value}`).join("\n");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader page="pay" />
      <main className="mx-auto max-w-md px-4 py-10 md:py-16">
        <Eyebrow>Kris Krafts</Eyebrow>
        <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight md:text-5xl">
          {payment.title}
        </h1>
        <p className="mt-3 text-muted-foreground">{payment.text}</p>

        <ul className="mt-8 divide-y divide-border rounded-2xl border border-border bg-card">
          {payment.details.map((detail) => {
            const done = copied === detail.label;
            return (
              <li key={detail.label}>
                <button
                  type="button"
                  onClick={() => copy(detail.label, detail.value)}
                  className="flex min-h-16 w-full items-center justify-between gap-4 px-4 py-3 text-left active:bg-muted"
                  aria-label={`Copy ${detail.label.toLowerCase()}: ${detail.value}`}
                >
                  <span>
                    <span className="block text-xs uppercase tracking-[0.14em] text-muted-foreground">
                      {detail.label}
                    </span>
                    <span className="mt-0.5 block text-lg font-medium tabular-nums">
                      {detail.value}
                    </span>
                  </span>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ${
                      done ? "bg-primary text-primary-foreground" : "bg-muted"
                    }`}
                  >
                    {done ? (
                      <Check className="size-4" aria-hidden="true" />
                    ) : (
                      <Copy className="size-4" aria-hidden="true" />
                    )}
                    {done ? "Copied" : "Copy"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={() => copy("all", all)}
          className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-primary-foreground"
        >
          {copied === "all" ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <Copy className="size-4" aria-hidden="true" />
          )}
          {copied === "all" ? "All details copied" : "Copy all details"}
        </button>

        <p className="mt-6 text-sm text-muted-foreground">{payment.note}</p>

        <ol className="mt-8 space-y-3">
          {payment.steps.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-lavender text-sm font-medium">
                {i + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
        <p aria-live="polite" className="sr-only">
          {copied ? "Copied to clipboard" : ""}
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
