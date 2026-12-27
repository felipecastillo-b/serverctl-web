# Roadmap serverctl-web

Roadmap for the **website repository only**. Product features and release planning live in the
[serverctl ROADMAP](https://github.com/felipecastillo-b/serverctl/blob/main/ROADMAP.md).

## Shipped (initial build)

- [x] Standalone Astro project at the repository root with static output and no adapter
- [x] Single landing page: Header, Hero, Why, Screens, Features, Install, Compare, Footer
- [x] Dark TUI palette as CSS custom properties, plus a light theme via `prefers-color-scheme`
- [x] Hero demo video (H.264 MP4) with WebP poster and `prefers-reduced-motion` fallback to an
      optimized `dashboard.png`
- [x] Five-screenshot gallery rendered through `astro:assets` with visible captions and alt text
- [x] Install one-liner with progressive-enhancement copy button (only client JS on the page)
- [x] Zero-third-party-request posture: system fonts, no analytics, no cookies, no badges
- [x] `README.md`, `ARCHITECTURE.md`, `AGENTS.md`, `ROADMAP.md`, `CONTRIBUTING.md`, `LICENSE`
- [x] Cloudflare Workers Static Assets config (`wrangler.jsonc`, assets-only with no Worker
      script) and Workers Builds deployment settings documented (`pnpm build` -> `dist/`)
- [x] Configured custom domain `https://serverctl.opencodex.app` (`site`) plus `public/robots.txt`
      and `public/sitemap.xml` for search indexing

## Next (maintenance and verification)

- [ ] Connect the repository to Cloudflare Workers Builds (Worker `serverctl-web`) and add the
      custom domain `serverctl.opencodex.app`
- [ ] Run Lighthouse against the deployed site and confirm Performance, Accessibility, Best
      Practices and SEO are all ≥ 95
- [ ] Check the built page from 360px to 1440px+ with JavaScript disabled and enabled
- [ ] Confirm every external docs/release link resolves after each serverctl release
- [ ] Add a pull-request check that runs `pnpm build` (Workers Builds handles `main` and previews)
- [ ] Decide whether to keep the version chip; if yes, keep it in sync with each release

## SEO and indexing

- [x] Add a custom 404 page: `src/pages/404.astro` builds to `dist/404.html` with `noindex`,
      links back to home/docs/GitHub, and no root canonical (`Base.astro` hardcodes canonical to
      `/`); set `assets.not_found_handling: "404-page"` in `wrangler.jsonc` so Cloudflare serves
      it with HTTP 404
- [x] Add a social share image: 1200x630 PNG in `public/` with absolute `og:image` /
      `twitter:image` URLs (width, height, alt) and `twitter:card` set to `summary_large_image`
- [x] Add JSON-LD `SoftwareApplication` structured data: name, description, url, license,
      operatingSystem Linux, applicationCategory, offers (free), downloadUrl, sameAs repo, author
- [x] Add icon fallbacks: `favicon.ico`/PNG and `apple-touch-icon` 180x180 (optional
      `site.webmanifest`)
- [x] Verify the domain in Google Search Console and Bing Webmaster Tools and submit
      `sitemap.xml` (Bing can import from Google Search Console); no analytics required for
      indexing
- [ ] Validate after deploy: Rich Results Test, PageSpeed Insights, request indexing via Search
      Console URL Inspection, unknown URL returns 404, `robots.txt` and `sitemap.xml` return 200
      (2026-12-27: live 404/robots/sitemap/assets OK; Schema Markup Validator 0 errors; hero
      `demo.gif` replaced by a 960x578 MP4 + WebP poster, page weight 1,407 KiB -> 502 KiB, local
      Lighthouse desktop 96 / mobile 84-94 with 100s elsewhere; re-run live PageSpeed Insights;
      pending Search Console request indexing)
- [ ] Optional: `og:locale` `en_US`; if more pages are added, per-page canonical/OG in
      `Base.astro` and manual `sitemap.xml` updates (no Astro integrations)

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
