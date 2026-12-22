# Kris Krafts

Website for **Kris Krafts**, a small handmade craft business in Kingston, Jamaica. It sells 3D-printed patois keychains, planters and phone stands, and hand-painted canvas totes. A sister shop, **Thrift with Kris**, sells pre-loved clothing.

**Live site:** https://kriskrafts.vercel.app

![Kris Krafts homepage](docs/homepage.jpg)

## Features

- **Showcase + DM to order.** There's no cart. Every "Order via DM" button opens an Instagram DM to [@kriskrafts.ja](https://instagram.com/kriskrafts.ja), which suits a small maker taking orders one by one.
- **Two brands, one site.** The homepage uses a minimal boho look in lavender, sage and earthy neutrals. The Thrift with Kris page (`/thrift`) gets its own muted clay-and-sage palette through a theme override, while sharing the same components.
- **Thrift "coming soon" mode.** The thrift page shows a teaser grid until pieces are added, then switches to item cards with size, condition, price, a Sold tag and a "DM to claim" button.
- **Cut-paper look.** Every backdrop is traced from one of Kris's own designs (`src/lib/shapes.ts`). In the hero, one piece of paper re-cuts itself to fit each keychain in turn.
- **Gallery.** `/gallery` shows every piece and colour with filters and a full-screen, swipeable viewer. It fills itself from the shop list.
- **Market promo.** A top banner and a once-per-visit pop-up announce the next market date and the free-gift tiers.
- **Owner-editable content.** All products, prices, photos, links and copy live in `src/content/*.ts`, so the owner can update the site without touching page code.
- **Orders and stock.** A PostgreSQL-backed order system with a REST API, a staff studio (`/studio`) with roles, stock tracking, and sales reports. See [Orders and stock](#orders-and-stock).
- **Mobile-first.** Most visitors arrive from Instagram on a phone.

## Tech stack

- [TanStack Start](https://tanstack.com/start) (React, server-side rendering) with TanStack Router
- Vite and TypeScript
- Tailwind CSS and Radix UI components
- Designed and iterated with [Lovable](https://lovable.dev), synced to GitHub
- PostgreSQL with hand-written SQL, Zod validation
- Vitest and Playwright
- Deployed on [Vercel](https://vercel.com) through Nitro's Vercel preset

## Project structure

```
src/
  content/     # products, prices, links, copy (edit here)
  routes/      # pages, and the REST API in routes/api/v1
  backend/     # orders, stock, sign-in and reports (server only)
  components/  # shared UI
  lib/         # helpers such as formatPrice (J$)
  styles.css   # design tokens, including the .theme-thrift palette
db/migrations/ # database tables (SQL)
e2e/           # browser tests
```

## Run locally

```bash
bun install
bun run dev
```

With no `DATABASE_URL` set, `bun run dev` uses a throwaway in-memory database full of made-up orders. Sign in at `/studio` as `owner` / `demo-owner` or `helper` / `demo-helper`. These sign-ins don't exist in the live build.

```bash
bun run test       # business rules, against a real Postgres engine
bun run test:e2e   # browser tests on desktop and phone sizes (needs Chrome)
```

## Orders and stock

![The studio's order list, showing made-up sample orders](docs/studio.jpg)

Customers send an order request and track it with a reference. Staff confirm it, mark it ready and complete it. Orders from DMs and markets go in the same list, so reports cover every sale.

The full write-up is in [docs/system-design.md](docs/system-design.md): requirements, data model, API, security and test cases.

**To switch it on:**

1. Create a PostgreSQL database and copy its connection string.
2. Create the tables and copy in the products: `DATABASE_URL=... bun run db:setup`. Run it again whenever products or prices change in `src/content/shop.ts`.
3. Add the owner's sign-in: `DATABASE_URL=... bun run staff:add kris owner`.
4. Add `DATABASE_URL` to the Vercel project's environment variables and redeploy.
5. Sign in at `/studio` and enter the stock you have.
6. To take orders from customers too, set `onlineOrders` to `true` in `src/content/site.ts`.

The tables in `db/migrations/` belong to this standalone database, not to Lovable Cloud.

## Deploy

The site deploys to Vercel from the `main` branch. In the Vercel project, set the environment variable `NITRO_PRESET=vercel` so the build targets Vercel instead of Lovable's default host. Every push to `main` redeploys.
