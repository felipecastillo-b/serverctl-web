# Contributing

This repository is the standalone static landing page for serverctl. Product features and
product documentation live in the
[serverctl repository](https://github.com/felipecastillo-b/serverctl).

## Local workflow

```bash
pnpm install
pnpm dev       # local dev server
pnpm build     # static build into dist/
pnpm preview   # preview the production build
```

Requires Node.js >= 22.23.4 (Astro 7) and pnpm.

## What to change where

- Section copy: `src/components/*.astro` (see `ARCHITECTURE.md` for the component map)
- Metadata and structured data: `src/layouts/Base.astro`, `src/pages/index.astro`
- 404 page: `src/pages/404.astro`
- Social image, icons, manifest: `public/og-image.png`, `public/favicon.*`,
  `public/*icon*.png`, `public/site.webmanifest`
- Styles/tokens: `src/styles/global.css`
- Screenshots and demo: `src/assets/`

Before changing product claims, check the
[serverctl README](https://github.com/felipecastillo-b/serverctl/blob/main/README.md) and
[docs](https://github.com/felipecastillo-b/serverctl/tree/main/docs). Do not add features,
versions, or claims that are not in the product docs.

## Pull requests

- Keep the site a static, single-page landing site (plus the custom 404 page) with the existing
  constraints: `.astro` components only, hand-written CSS, system fonts, no
  integrations/frameworks, no analytics/cookies/third-party requests.
- The only client JavaScript allowed is the copy-button script in `Hero.astro`.
- Keep internal links and anchors working via `import.meta.env.BASE_URL` (currently no `base`,
  served from the custom domain root).
- Include alt text/aria labels and dimensions for any media change; keep the reduced-motion
  fallback.
- Run `pnpm build` before opening a PR and verify the result with JS disabled and at 360px
  and 1440px widths.

## Deployment

Pushes to `main` build and deploy through Cloudflare Workers Builds (`pnpm build` followed by
`npx wrangler deploy`, using `wrangler.jsonc`). The Worker name in Cloudflare must match the
`name` field in `wrangler.jsonc` (`serverctl-web`). `wrangler.jsonc` keeps the Worker assets-only
(no `main` script) and sets `assets.not_found_handling: "404-page"`, so Cloudflare serves
`dist/404.html` with HTTP 404 for unknown paths. The custom domain is
`https://serverctl.opencodex.app` with no `base` path. See `README.md` for the exact settings.

## Assets

Assets are supplied by the maintainer (copied from the serverctl repo's `docs/assets/`). The
build never fetches or copies assets from another repository. If you replace an asset, keep the
alt text and captions accurate.
