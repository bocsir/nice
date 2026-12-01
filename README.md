# niceholds

A React + TypeScript + Tailwind CSS app, built with Vite and managed with pnpm.

## Getting started

```bash
pnpm install
pnpm dev
```

## Scripts

| Command           | Description                                      |
| ----------------- | ------------------------------------------------ |
| `pnpm dev`        | Start the dev server with HMR                    |
| `pnpm build`      | Type-check and build for production              |
| `pnpm build:pages`| Build and prepare the GitHub Pages artifact      |
| `pnpm preview`    | Preview the production build                     |
| `pnpm lint`       | Run oxlint                                       |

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
- `.github/workflows/deploy.yml` — GitHub Pages build and deploy workflow

## Deploying to GitHub Pages

1. Push the `main` branch to a GitHub repository.
2. In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Re-run the **Deploy to GitHub Pages** workflow (or push another commit).

GitHub's default Actions token cannot enable Pages for a repository, so step 2 must be done once manually. After that, every push to `main` builds and deploys automatically.

The Vite base path is detected from the repository name during a GitHub Actions build. For a custom domain, set `BASE_PATH=/` when building. Client-side routes are supported on Pages by generating a `404.html` fallback that loads the app.
