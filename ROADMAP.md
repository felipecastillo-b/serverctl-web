# Roadmap serverctl-web

Roadmap for the **website repository only**. Product features and release planning live in the
[serverctl ROADMAP](https://github.com/felipecastillo-b/serverctl/blob/main/ROADMAP.md).

## Shipped (initial build)

- [x] Standalone Astro project at the repository root with static output and no adapter
- [x] Single landing page: Header, Hero, Why, Screens, Features, Install, Compare, Footer
- [x] Dark TUI palette as CSS custom properties, plus a light theme via `prefers-color-scheme`
- [x] Hero demo GIF with `prefers-reduced-motion` fallback to an optimized `dashboard.png`
- [x] Five-screenshot gallery rendered through `astro:assets` with visible captions and alt text
- [x] Install one-liner with progressive-enhancement copy button (only client JS on the page)
- [x] Zero-third-party-request posture: system fonts, no analytics, no cookies, no badges
- [x] `README.md`, `ARCHITECTURE.md`, `AGENTS.md`, `ROADMAP.md`, `CONTRIBUTING.md`, `LICENSE`
- [x] Cloudflare Workers Static Assets config (`wrangler.jsonc`, assets-only with no Worker
      script) and Workers Builds deployment settings documented (`pnpm build` -> `dist/`)
- [x] Configured custom domain `https://serverctl.opencodex.app` (`site`) plus `public/robots.txt`
      and `public/sitemap.xml` for search indexing

## Next (maintenance and verification)

- [ ] Connect the repository to Cloudflare Workers Builds (Worker `serverctl-web`), add the
      custom domain `serverctl.opencodex.app`, and submit the sitemap to Google Search Console /
      Bing Webmaster Tools for indexing
- [ ] Run Lighthouse against the deployed site and confirm Performance, Accessibility, Best
      Practices and SEO are all ≥ 95
- [ ] Check the built page from 360px to 1440px+ with JavaScript disabled and enabled
- [ ] Confirm every external docs/release link resolves after each serverctl release
- [ ] Add a pull-request check that runs `pnpm build` (Workers Builds handles `main` and previews)
- [ ] Decide whether to keep the version chip; if yes, keep it in sync with each release

## Release sync checklist (repeat per serverctl release)

- [ ] Update the version chip in `src/components/Header.astro`
- [ ] Update the meta line in `src/components/Hero.astro` and the version in `package.json`
- [ ] Replace screenshots in `src/assets/` when the TUI screens change; keep alt text accurate
- [ ] Re-check feature bullets in `Features.astro` and `Compare.astro` against the serverctl
      README and docs
- [ ] Rebuild and spot-check the deployed page

## Non-goals

- No backend, API routes, auth, database, or server runtime
- No analytics, cookies, tracking pixels, or third-party embeds
- No client framework or Astro integrations
- No external webfonts or externally hosted badge images
- No duplicated product documentation on this site; link to the serverctl docs instead
- No multi-page marketing funnel, carousels, or scroll-jacking
