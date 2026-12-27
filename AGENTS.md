# AGENTS.md working in serverctl-web

This repository is the standalone static landing page for **serverctl**, a terminal UI for
single-host Linux server administration and monitoring. The repository root is the Astro project
root. Read this file before editing.

## Source of truth for product facts

- Product README: https://github.com/felipecastillo-b/serverctl/blob/main/README.md
- Product docs: https://github.com/felipecastillo-b/serverctl/tree/main/docs
- Product architecture: https://github.com/felipecastillo-b/serverctl/blob/main/ARCHITECTURE.md

Never invent features, versions, requirements, metrics, or claims. If copy needs a product fact,
take it from the serverctl README/docs or from the current page copy and docs in this repo. This
repo does not read from a serverctl checkout at build time; links to docs, releases, and source
are absolute GitHub URLs.

Current facts embedded in the page:

- Release: `v0.24.0`; license MIT © Felipe Castillo
- Tagline: "Single-host Linux server administration and monitoring in your terminal over SSH,
  no browser, no daemon."
- Requirements: Linux with systemd, glibc 2.34+ (musl/Alpine unsupported); Arch Linux verified;
  Debian/Ubuntu and Fedora/RHEL package counts fixture-tested; containers optional
- Install command:
  `curl -fsSL https://raw.githubusercontent.com/felipecastillo-b/serverctl/main/install.sh | sh`

## Commands

- Install: `pnpm install`
- Develop: `pnpm dev`
- Build (writes `dist/`): `pnpm build`
- Preview production build: `pnpm preview`
- Node.js >= 22.23.4 (Astro 7 requirement); package manager is pnpm (lockfile: `pnpm-lock.yaml`)

## Hard constraints

- Static output only: `output: 'static'`; no SSR adapter, no API routes/endpoints, no middleware.
  The Cloudflare Worker is assets-only: `wrangler.jsonc` has `assets.directory: "./dist"` and no
  `main` Worker script.
- `.astro` components only: no React/Vue/Svelte/Solid, no Astro integrations, no islands
- No Tailwind/Bootstrap/UI kit; all CSS is hand-written in `src/styles/global.css` with custom
  properties
- System fonts only; no webfonts, no external requests at load time
- No analytics, cookies, forms, third-party embeds, or shields.io badges; use plain text chips
- The only client JavaScript is the copy-button `<script>` in `src/components/Hero.astro`.
  Content must render and be usable with JavaScript disabled.
- The copy button starts `hidden` and is revealed by the script. Keep that progressive
  enhancement pattern.
- Internal links/anchors must include the configured base via `import.meta.env.BASE_URL`. The
  current config targets the custom domain root (`site: 'https://serverctl.opencodex.app'`, no
  `base`), so base is empty. Docs, releases, GitHub, and source links are absolute serverctl
  GitHub URLs.
- Every image needs alt text and explicit dimensions. PNGs use `astro:assets` `<Image>` (or
  `getImage` for the poster and reduced-motion WebP); the hero demo is an MP4 in a `<video>`
  (`autoplay loop muted playsinline`) with the dashboard WebP as poster. Keep the
  `prefers-reduced-motion` static-image fallback intact.
- Respect `prefers-reduced-motion` and `prefers-color-scheme`; keep WCAG AA contrast, visible
  focus rings, semantic landmarks, and 44px touch targets.
- Do not commit `dist/`, `node_modules/`, or `.astro/` (gitignored).

## Where things live

- Page composition: `src/pages/index.astro` (section order is part of the brief) and
  `src/pages/404.astro` (custom not-found page, built to `404.html`, `noindex`, no canonical)
- Metadata and document shell: `src/layouts/Base.astro` (canonical, Open Graph/Twitter card with
  `public/og-image.png`, icons and manifest, optional `canonical={null}` and `noindex`, named
  `head` slot); `SoftwareApplication` JSON-LD lives in `src/pages/index.astro`
- Sections: `src/components/*.astro` Header, Hero, Why, Screens, Features, Install, Compare,
  Footer; shared `InstallCommand.astro` and `CopyButton.astro`
- Styles and palette tokens: `src/styles/global.css`
- Assets: `src/assets/` (`demo.mp4`, `dashboard.png`, `processes.png`, `services.png`,
  `storage.png`, `network.png`)
- Deployment: Cloudflare Workers Static Assets via Workers Builds. `wrangler.jsonc` is the
  assets-only Worker config (`name` must match the Worker in Cloudflare) with
  `assets.not_found_handling: "404-page"` serving `dist/404.html` with HTTP 404; no Worker script
  runs. Build command `pnpm build`, deploy command `npx wrangler deploy` (default), root directory
  `/`; no build variables required. `astro.config.mjs` holds `site` (optional `base`);
  `public/robots.txt`, `public/sitemap.xml`, `public/og-image.png`, the icon set, and
  `public/site.webmanifest` handle indexing and share previews
- Repo docs: `README.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `CONTRIBUTING.md`

## Editing rules

- Copy is English, direct, and technical, matching the README voice. No hype, superlatives, or
  filler. Reuse exact phrases where possible: "Read-only by default", "whitelisted, confirmed,
  polkit-gated and audited", "no browser, no daemon".
- State limits honestly in `Compare.astro` (not a multi-host/fleet manager, not a metrics
  database, not a web UI or remote API, not a package manager, not a systemd unit editor, not a
  replacement for btop, Glances or Cockpit).
- Keep the single-page section order: Header → Hero → Why → Screens → Features → Install →
  Compare/What it is not → Footer.
- Design direction: terminal-native, utilitarian, flat surfaces, crisp 1px borders, TUI dark
  palette as tokens; no gradients, glassmorphism, stock illustrations, carousels, or
  scroll-jacking.
- Do not add dependencies unless truly required. Astro is the only dependency; no integrations.
- When changing styles, keep the token names and both dark/light values consistent and verify
  contrast.

## Release sync checklist

1. Update the version chip in `src/components/Header.astro` and the hero meta line in
   `src/components/Hero.astro`; keep `package.json` version in step.
2. Replace `src/assets/*` screenshots and the hero demo when the product screens change. Keep
   file names, alt captions, and dimensions coherent. PNGs are 1266×762; `demo.mp4` is H.264
   960×578 encoded from the 1266×762 animated demo capture (same aspect ratio). Keep the aspect
   ratio or the component `widths`/`sizes` assumptions consistent.
3. Re-check feature bullets (`Features.astro`, `Why.astro`), install methods/requirements
   (`Install.astro`), and comparison claims (`Compare.astro`) against the serverctl README/docs.
4. Verify the install one-liner still matches the serverctl README exactly.
5. Run `pnpm build` and check the output in `dist/`; preview and spot-check the page.

## Verification before finishing

- `pnpm build` succeeds and emits static files in `dist/`
- The built `index.html` and CSS contain no third-party requests and no unexpected JS
- Copy button hidden without JS, visible and functional with JS; install command is selectable
- No horizontal scroll at 360px or 1440px; screenshots have alt text and intrinsic dimensions
- `prefers-reduced-motion` swaps the hero video for the static dashboard image
- Lighthouse targets: ≥ 95 on Performance, Accessibility, Best Practices, and SEO
