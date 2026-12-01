# niceholds

A React + TypeScript + Tailwind CSS app, built with Vite and managed with pnpm.

## Getting started

```bash
pnpm install
pnpm dev
```

## Scripts

| Command        | Description                         |
| -------------- | ----------------------------------- |
| `pnpm dev`     | Start the dev server with HMR       |
| `pnpm build`   | Type-check and build for production |
| `pnpm preview` | Preview the production build        |
| `pnpm lint`    | Run oxlint                          |

## Structure

- `src/App.tsx` — routes between the hold list and hold detail pages
- `src/pages/HoldsPage.tsx` — catalogue grid
- `src/pages/CheckoutPage.tsx` — cart review and checkout UI
- `src/components/HoldDetail.tsx` — reusable hold detail and purchase controls
- `src/components/HoldViewer.tsx` — React wrapper around the three.js GLB viewer
- `src/data/holds.yaml` — hold catalogue data
- `src/data/holds.ts` — YAML loader, hold codes, and price formatting
- `src/data/cart.ts` — localStorage-backed cart and total calculations
- `public/models/` — GLB models referenced by the catalogue
- `src/components/icons.tsx` — inline SVG icons
