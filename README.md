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

- `src/App.tsx` — page layout and purchase controls
- `src/data/product.ts` — product copy and specifications
- `src/components/ViewerPlaceholder.tsx` — placeholder for the three.js canvas
- `src/components/icons.tsx` — inline SVG icons
