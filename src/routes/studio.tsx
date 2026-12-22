import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { Button, Field, inputClass, Problem } from "@/components/orders/fields";
import { NewOrder } from "@/components/orders/NewOrder";
import { OrdersPanel } from "@/components/orders/OrdersPanel";
import { ReportsPanel } from "@/components/orders/ReportsPanel";
import { StockPanel } from "@/components/orders/StockPanel";
import { Eyebrow, Logo } from "@/components/site/chrome";
import { callApi } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/studio")({
  head: () => ({
    meta: [{ title: "Studio | Kris Krafts" }, { name: "robots", content: "noindex" }],
  }),
  component: Studio,
});

type Session = { staff: { username: string; role: "owner" | "helper" } | null };
type Tab = "Orders" | "New order" | "Stock" | "Reports";

function Studio() {
  const client = useQueryClient();
  const [tab, setTab] = useState<Tab>("Orders");
  const session = useQuery({
    queryKey: ["session"],
    queryFn: () => callApi<Session>("/session"),
    retry: false,
  });
  const signOut = useMutation({
    mutationFn: () => callApi("/session", "DELETE"),
    onSuccess: () => {
      client.removeQueries({ queryKey: ["studio"] });
      client.setQueryData<Session>(["session"], { staff: null });
    },
  });

  const staff = session.data?.staff;
  // Helpers handle orders. Stock counts and money are the owner's.
  const tabs: Tab[] =
    staff?.role === "owner" ? ["Orders", "New order", "Stock", "Reports"] : ["Orders", "New order"];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-8">
          <Logo />
          {staff && (
            <Button
              variant="outline"
              onClick={() => signOut.mutate()}
              disabled={signOut.isPending}
              className="shrink-0"
            >
              Sign out
            </Button>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <Problem error={session.error ?? signOut.error} />
        {session.isPending && <p role="status">Opening the studio…</p>}
        {session.data && !staff && <SignIn />}
        {staff && (
          <>
            <Eyebrow>
              Signed in as {staff.username} ({staff.role})
            </Eyebrow>
            <h1 className="mt-2 font-display text-4xl tracking-tight">{tab}</h1>
            <nav aria-label="Studio" className="mt-5 flex gap-2 overflow-x-auto pb-2">
              {tabs.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-current={tab === name ? "page" : undefined}
                  onClick={() => setTab(name)}
                  className={cn(
                    "min-h-11 shrink-0 rounded-full px-4 text-sm font-medium",
                    tab === name ? "bg-lavender" : "bg-secondary hover:bg-lavender-soft",
                  )}
                >
                  {name}
                </button>
              ))}
            </nav>
            <div className="mt-6">
              {tab === "Orders" && <OrdersPanel />}
              {tab === "New order" && <NewOrder />}
              {tab === "Stock" && <StockPanel />}
              {tab === "Reports" && <ReportsPanel />}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function SignIn() {
  const client = useQueryClient();
  const signIn = useMutation({
    mutationFn: (login: { username: string; password: string }) =>
      callApi<Session>("/session", "POST", login),
    onSuccess: (session) => client.setQueryData(["session"], session),
  });
  return (
    <form
      className="mx-auto max-w-sm space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        signIn.mutate({
          username: String(form.get("username")),
          password: String(form.get("password")),
        });
      }}
    >
      <h1 className="font-display text-4xl tracking-tight">Studio sign in</h1>
      <Field label="Username">
        <input
          name="username"
          required
          autoComplete="username"
          autoCapitalize="none"
          className={inputClass}
        />
      </Field>
      <Field label="Password">
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={inputClass}
        />
      </Field>
      <Problem error={signIn.error} />
      <Button type="submit" disabled={signIn.isPending} className="w-full">
        {signIn.isPending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
