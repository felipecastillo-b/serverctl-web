# Architecture

serverctl-web is a single static page built at build time with Astro. There is no server runtime,
database, API, or client framework. `pnpm build` emits plain files to `dist/`.

## Build and runtime model

```text
src/pages/index.astro + src/pages/404.astro + components + global.css + src/assets/*
        │  astro build (static output)
        ▼
dist/index.html + dist/404.html + hashed assets (_astro/*.css, *.webp, demo.mp4)
+ favicon.svg + icon set + og-image.png + site.webmanifest
```

- Rendering happens entirely at build time; the browser receives static HTML and CSS.
- The only runtime JavaScript is the copy-button script compiled from `Hero.astro`.
- No integrations, no SSR adapter, no API routes, no middleware.
- `astro.config.mjs` sets `output: 'static'` and `site: 'https://serverctl.opencodex.app'` with
  no `base` (the site is served from the custom domain root). All internal anchors are built from
  `import.meta.env.BASE_URL`, and `Base.astro` builds the canonical URL from `site` + `base`.

## Page composition

`src/pages/index.astro` renders `Base.astro` around the sections in this order:

| Component | Section | Notes |
|---|---|---|
| `Header.astro` | Site header | Wordmark, nav (Features, Screens, Install, Docs, GitHub), static version chip `v0.24.0`. Internal anchors use the configured base. |
| `Hero.astro` | Hero | Headline, tagline, summary, install command (`InstallCommand`), primary/secondary CTAs, demo visual, meta line, and the page's only script. |
| `Why.astro` | Why serverctl | Four capability cards, including the `--demo` and `serverctl doctor` facts. |
| `Screens.astro` | Screens gallery | Five screenshots (`dashboard`, `processes`, `services`, `storage`, `network`) with visible captions and matching alt text. Dashboard spans the full grid row. |
| `Features.astro` | Features | Six grouped lists: Monitoring; Services & journal; Storage, network, packages & containers; Safety & diagnostics; Themes & accessibility; Keyboard & clipboard. |
| `Install.astro` | Install | Install one-liner with copy button, requirements note, condensed table of other methods, link to `docs/installation.md`. |
| `Compare.astro` | What it is not | Two-column honest comparison plus link to `docs/comparison.md`. |
| `Footer.astro` | Footer | GitHub, Releases, Roadmap, Security, License links; `MIT © Felipe Castillo`. |

`src/pages/404.astro` is not part of the landing-page composition. It renders `Base.astro` with
`canonical={null}` and `noindex`, plus `Header`, `Footer`, a link back to the landing page and a
link to the docs. `astro build` emits it as `dist/404.html`, and
`assets.not_found_handling: "404-page"` in `wrangler.jsonc` makes Cloudflare serve it with an
HTTP 404 status for unknown paths; `astro preview` serves the same `404.html` locally.

Shared components:

- `InstallCommand.astro` renders the monospace command block and `CopyButton`; the code element
  gets a unique `id` used as the copy target. It is used twice (hero and install section), so
  each use passes a distinct id.
- `CopyButton.astro` renders a `<button>` with the `hidden` attribute, a `data-copy` target id,
  a changing label, and a visually hidden context word. It is revealed by the script only when
  JavaScript runs; without JavaScript the command remains visible and selectable.
- `Base.astro` owns the document shell and metadata: title, description, optional canonical
  (`canonical={null}` omits it), optional `noindex`, Open Graph / Twitter metadata with the
  1200x630 `og-image.png` and `summary_large_image`, `color-scheme`, dark/light `theme-color`,
  icon links, the manifest, and a named `head` slot. `index.astro` passes the
  `SoftwareApplication` JSON-LD script through the `head` slot.

## Styling

All CSS lives in `src/styles/global.css` no Tailwind, Bootstrap, CSS-in-JS, or scoped style
blocks.

- Palette custom properties mirror the serverctl TUI's default dark theme:
  `#0f172a` background, `#e2e8f0` foreground, `#38bdf8` primary, `#818cf8` secondary,
  `#22d3ee` accent, `#34d399` success, `#fbbf24` warning, `#f87171` danger, `#64748b` muted,
  `#334155` border.
- A light theme is provided through `@media (prefers-color-scheme: light)` using the light
  palette tokens (`#f8fafc`, `#1e293b`, `#0284c7`, `#4f46e5`, `#0891b2`, `#059669`, `#b45309`,
  `#dc2626`, `#475569`, `#cbd5e1`). Two text-safe derivatives keep AA contrast on light
  surfaces: `--link: #0369a1` and `--muted-fg: #475569`. Dark theme uses `--link: var(--primary)`
  and `--muted-fg: #94a3b8` because the raw muted/primary tokens are reserved for borders,
  markers, and other non-text decoration.
- Typography uses system stacks only: monospace for headings, wordmark, labels, and commands;
  system sans for paragraphs.
- Layout: centered container with `--max-width: 1100px`; two-column grids for cards, screens,
  features, and compare on desktop, one column at `max-width: 720px`; flat surfaces, 1px borders,
  no gradients or imagery other than product screenshots.
- Accessibility: semantic landmarks (`header`, `nav`, `main`, `footer`), skip link, visible
  `:focus-visible` outlines, AA text contrast, 44px minimum interactive targets, `.sr-only`
  utility for status and context text.
- Motion: the hero demo video autoplays and the wordmark cursor blink is gated behind
  `prefers-reduced-motion: no-preference`; under `prefers-reduced-motion: reduce` the video is
  hidden in favor of the static dashboard image and smooth scrolling is disabled.

## Images

- PNG screenshots live in `src/assets/` and are imported in `Screens.astro`, then rendered with
  `<Image>` from `astro:assets` using responsive `widths`/`sizes`, explicit dimensions, and lazy
  loading (they are below the fold).
- `Hero.astro` imports `demo.mp4` and `dashboard.png`. The demo is a `<video autoplay loop muted
  playsinline>` with the imported 960×578 H.264 MP4 and a 960px WebP poster generated by
  `getImage()` from `dashboard.png`. Under `prefers-reduced-motion: reduce`, CSS hides the video
  and shows the same static WebP image instead.
- Alt text / `aria-label` and visible captions are defined alongside each image in the component
  arrays and must stay in sync with the asset being replaced.
- The site never reads, fetches, or copies assets from the serverctl repo at build time.

## Copy-button script

The inline `<script>` in `Hero.astro` is the only client script on the page.

1. Runs as a deferred module after HTML parsing; no content depends on it.
2. Finds every `[data-copy]` button and its target element, reveals the button, and wires a click
   handler.
3. Copies the target's trimmed text with `navigator.clipboard.writeText()` when available.
4. If the Clipboard API fails or is unavailable, selects the target text with the Selection API
   and attempts `document.execCommand('copy')`; if that also fails, the selection remains for
   manual copy and the status region tells the user to press Ctrl+C.
5. Updates the button label (`Copy` → `Copied` / `Selected`) and an `aria-live="polite"` status
   span inside the surrounding `.install-command`, resetting after 2 seconds.

## Deployment

Hosting is Cloudflare Workers Static Assets via Workers Builds (Git integration). There is no
Worker script: `wrangler.jsonc` declares the Worker name `serverctl-web`, a compatibility date,
`assets.directory: "./dist"`, `assets.not_found_handling: "404-page"` (serves the nearest
`404.html` with HTTP 404 for unmatched paths), and no `main` entry point.

Workers Builds settings:

- Production branch: `main`
- Build command: `pnpm build`
- Deploy command: `npx wrangler deploy` (default)
- Root directory: `/`
- Build variables: none required

`package.json` pins `packageManager: pnpm@11.22.0`; Workers Builds selects pnpm through Corepack,
and the build image default Node 24 satisfies Astro 7's Node >= 22.23.4 requirement. The Worker
name in the Cloudflare dashboard must match `name` in `wrangler.jsonc`. Pushes to `main` create
production deployments; other branches create previews. Workers Builds Free includes 3,000 build
minutes/month, 1 concurrent build, a 20-minute timeout and 90-day build logs. Requests to static
assets are free and unlimited; because there is no Worker script, Workers script quotas do not
apply.

The site targets the custom domain `https://serverctl.opencodex.app` at the root (no `base`).
`Base.astro` builds canonical and Open Graph URLs from `site` + `base`, and internal links follow
`import.meta.env.BASE_URL`. `public/robots.txt` and `public/sitemap.xml` declare the canonical
URL for search crawlers. The custom domain is added under Worker Settings -> Domains & Routes ->
Custom domain; because `opencodex.app` is a Cloudflare zone, Cloudflare creates the DNS record
and TLS certificate automatically.

Other hosts (Cloudflare Pages, S3 + CloudFront, Cloudflare R2, nginx) only need `pnpm build` and
`dist/`, mapping unknown paths to `404.html` where the host does not do so automatically. If the
site is served from a subpath, set `base` (and `site`) in `astro.config.mjs`; internal links
follow `BASE_URL` automatically.
