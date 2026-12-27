# Architecture

serverctl-web is a single static page built at build time with Astro. There is no server runtime,
database, API, or client framework. `pnpm build` emits plain files to `dist/`.

## Build and runtime model

```text
src/pages/index.astro + components + global.css + src/assets/*
        │  astro build (static output)
        ▼
dist/index.html + hashed assets (_astro/*.css, *.webp, demo.gif) + favicon.svg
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

Shared components:

- `InstallCommand.astro` renders the monospace command block and `CopyButton`; the code element
  gets a unique `id` used as the copy target. It is used twice (hero and install section), so
  each use passes a distinct id.
- `CopyButton.astro` renders a `<button>` with the `hidden` attribute, a `data-copy` target id,
  a changing label, and a visually hidden context word. It is revealed by the script only when
  JavaScript runs; without JavaScript the command remains visible and selectable.
- `Base.astro` owns the document shell and metadata: title, description, canonical, Open Graph /
  Twitter text metadata, `color-scheme`, dark/light `theme-color`, and the favicon link. It has no
  `og:image` because no stable social preview asset exists in this repo.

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
- Motion: no animation except an optional wordmark cursor blink gated behind
  `prefers-reduced-motion: no-preference`; smooth scrolling is disabled under reduced motion.

## Images

- PNG screenshots live in `src/assets/` and are imported in `Screens.astro`, then rendered with
  `<Image>` from `astro:assets` using responsive `widths`/`sizes`, explicit dimensions, and lazy
  loading (they are below the fold).
- `Hero.astro` imports `demo.gif` and `dashboard.png`. The demo is rendered with a plain `<img>`
  using its imported `src`, `width`, and `height` because Astro's image service does not
  transform GIFs. A `<picture>` source with `media="(prefers-reduced-motion: reduce)"` swaps in an
  optimized WebP generated by `getImage()` from `dashboard.png`.
- Alt text and visible captions are defined alongside each image in the component arrays and
  must stay in sync with the asset being replaced.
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

Hosting is Cloudflare Pages with Git integration. Project settings:

- Production branch: `main`
- Framework preset: `Astro`
- Build command: `pnpm build`
- Build output directory: `dist`
- Root directory: `/`
- Build environment variables: `NODE_VERSION=22.23.4` and `PNPM_VERSION=11.22.0`

The committed `pnpm-lock.yaml` pins dependencies. Astro 7 needs Node.js >= 22.23.4, which matches
the Pages build image default, and `PNPM_VERSION` overrides the image default pnpm to the version
that generated the lockfile. Pushes to `main` trigger production deployments; each build counts
toward the Free plan's 500 builds/month.

The site targets the custom domain `https://serverctl.opencodex.app` at the root (no `base`).
`Base.astro` builds canonical and Open Graph URLs from `site` + `base`, and internal links follow
`import.meta.env.BASE_URL`. `public/robots.txt` and `public/sitemap.xml` declare the canonical
URL for search crawlers. Because `opencodex.app` is a Cloudflare zone, adding
`serverctl.opencodex.app` under the Pages project's Custom domains creates the `CNAME` record
(`serverctl` -> `<project>.pages.dev`) and the TLS certificate automatically.

Other hosts (S3 + CloudFront, Cloudflare R2, nginx, Workers Static Assets) only need
`pnpm build` and `dist/`; see README. If the site is served from a subpath, set `base` (and
`site`) in `astro.config.mjs`; internal links follow `BASE_URL` automatically.
