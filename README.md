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
- **Mobile-first.** Most visitors arrive from Instagram on a phone.

## Tech stack

- [TanStack Start](https://tanstack.com/start) (React, server-side rendering) with TanStack Router
- Vite and TypeScript
- Tailwind CSS and Radix UI components
- Designed and iterated with [Lovable](https://lovable.dev), synced to GitHub
- Deployed on [Vercel](https://vercel.com) through Nitro's Vercel preset

## Project structure

```
src/
  content/     # products, prices, links, copy (edit here)
  routes/      # index.tsx (homepage), gallery.tsx, thrift.tsx (Thrift with Kris)
  components/  # shared UI
  lib/         # helpers such as formatPrice (J$)
  styles.css   # design tokens, including the .theme-thrift palette
```

## Run locally

```bash
bun install
bun run dev
```

## Deploy

The site deploys to Vercel from the `main` branch. In the Vercel project, set the environment variable `NITRO_PRESET=vercel` so the build targets Vercel instead of Lovable's default host. Every push to `main` redeploys.
