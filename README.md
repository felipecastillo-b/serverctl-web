# serverctl-web

Static landing page for [serverctl](https://github.com/felipecastillo-b/serverctl), a terminal UI
(TUI) for single-host Linux server administration and monitoring.

One page, static output, no backend, no analytics, no third-party requests at load time.

- **Product source of truth:** [serverctl README](https://github.com/felipecastillo-b/serverctl/blob/main/README.md),
  [docs/](https://github.com/felipecastillo-b/serverctl/tree/main/docs),
  [ARCHITECTURE.md](https://github.com/felipecastillo-b/serverctl/blob/main/ARCHITECTURE.md)
- **Site URL:** https://serverctl.opencodex.app/
- **Stack:** Astro with `output: 'static'`, `.astro` components only, hand-written CSS, system
  fonts, no UI framework, no Astro integrations, no adapter
- **Client JavaScript:** only the install-command copy button (inline vanilla script in
  `src/components/Hero.astro`); everything else renders without JavaScript

## Requirements

- Node.js >= 22.23.4 and pnpm (Astro 7 requirement)
- No server runtime, database, or environment variables

## Commands

| Command | Action |
|---|---|
| `pnpm install` | Install dependencies from the committed lockfile |
| `pnpm dev` | Start the local Astro dev server |
| `pnpm build` | Build the static site to `dist/` |
| `pnpm preview` | Preview the production build locally |

## Project layout

```text
astro.config.mjs           site, static output
wrangler.jsonc              Cloudflare Workers Static Assets config (assets-only)
tsconfig.json               extends astro/tsconfigs/strict
src/
  pages/index.astro         the landing page, composing all sections and SoftwareApplication JSON-LD
  pages/404.astro           custom not-found page (noindex, no canonical)
  layouts/Base.astro        <head> metadata: title, description, canonical, Open Graph, Twitter card, icons
  components/
    Header.astro            wordmark, nav, version chip
    Hero.astro              headline, tagline, install command, CTAs, demo visual, copy script
    Why.astro               four capability cards
    Screens.astro           five-screenshot gallery
    Features.astro          grouped feature list
    Install.astro           install one-liner, requirements, other methods table
    Compare.astro           "Choose serverctl if…" / "Choose something else if…"
    Footer.astro            GitHub, Releases, Roadmap, Security, License
    InstallCommand.astro    command block + copy button
    CopyButton.astro        progressive-enhancement copy button
  styles/global.css         all styles and palette custom properties
  assets/                   demo.mp4 and the five PNG screenshots
public/favicon.svg          terminal-prompt favicon (vector source)
public/favicon.ico          raster favicon fallback (16/32/48)
public/favicon-32x32.png    PNG favicon fallback
public/apple-touch-icon.png 180x180 touch icon
public/icon-192.png         manifest icon (any)
public/icon-512.png         manifest icon (any)
public/icon-512-maskable.png maskable manifest icon
public/site.webmanifest     icon manifest
public/og-image.png         1200x630 social share image
public/robots.txt           search indexing rules + sitemap URL
public/sitemap.xml          single-page sitemap
```

## Content and copy

The page is English and technical, matching the serverctl README voice: direct, no hype, no
superlatives. Product facts (features, version, commands, requirements, what serverctl is not)
come from the serverctl repo. Do not invent capabilities, versions, or claims on this site.

- Install command:
  `curl -fsSL https://raw.githubusercontent.com/felipecastillo-b/serverctl/main/install.sh | sh`
- Current release shown on the page: `v0.24.0` (chip in `Header.astro`, meta line in `Hero.astro`)
- Docs, releases and source always link to absolute GitHub URLs in the serverctl repo; this
  repository never reads from a serverctl checkout at build time

See [AGENTS.md](AGENTS.md) for editing rules and the release-sync checklist.

## Assets

Screenshots and the hero demo live in `src/assets/` and are supplied by the maintainer from the
serverctl repo's `docs/assets/`. The build imports them through Astro's asset pipeline; it never
fetches or copies them from another repository. `demo.mp4` (H.264, 960×578, encoded from the
animated demo capture) is rendered with a `<video autoplay loop muted playsinline>` and a WebP
poster generated from `dashboard.png`; under `prefers-reduced-motion` the static dashboard WebP
is shown instead. The PNGs use `astro:assets` `<Image>` / `getImage`.

## Deployment

Hosting is **Cloudflare Workers Static Assets** (assets-only Worker, no Worker script) deployed
through **Workers Builds** Git integration at `https://serverctl.opencodex.app`.

### Cloudflare Workers Builds settings

- **Production branch:** `main`
- **Build command:** `pnpm build`
- **Deploy command:** `npx wrangler deploy` (Workers Builds default)
- **Root directory:** `/`
- **Build variables:** none required

`package.json` pins `packageManager: pnpm@11.22.0`, which Workers Builds selects through Corepack,
and the build image default Node 24 satisfies Astro 7's Node >= 22.23.4 requirement. To pin Node
explicitly, set `NODE_VERSION=22.23.4` in Build variables and secrets or add a `.node-version`
file.

`wrangler.jsonc` declares an assets-only Worker named `serverctl-web` with
`assets.directory: "./dist"`, `assets.not_found_handling: "404-page"` (serves `dist/404.html`
with HTTP 404 for unknown paths), and no `main` entry point. The `name` must match the Worker
name in the Cloudflare dashboard; Workers Builds fails if they differ.

Pushes to `main` trigger build and deployment; other branches create previews. Workers Builds
Free includes 3,000 build minutes/month, 1 concurrent build and a 20-minute timeout. Requests to
static assets are free and unlimited.

### Custom domain

In the Worker project: **Settings -> Domains & Routes -> Add -> Custom domain**, enter
`serverctl.opencodex.app`, and save. Because `opencodex.app` is a Cloudflare zone, Cloudflare
creates the DNS record and TLS certificate automatically; wait until the domain is active.

`astro.config.mjs` sets:

```js
site: 'https://serverctl.opencodex.app',
```

No `base` path is set. Internal links and anchors read `import.meta.env.BASE_URL`, so they keep
working if a subpath is configured later. `public/robots.txt` and `public/sitemap.xml` declare
the canonical URL for search crawlers.

### Other static hosts

The build is plain static files (`pnpm build` -> `dist/`), so it can also be served from any
static host or CDN (for example Cloudflare Pages, S3 + CloudFront, Cloudflare R2, nginx) by
uploading `dist/`, pointing DNS for `serverctl.opencodex.app` at it, and enabling TLS. Update
`site` in `astro.config.mjs` if the domain changes, and add `base` if served from a subpath.

### Indexing

After the first deploy, submit `https://serverctl.opencodex.app/sitemap.xml` in Google Search
Console and Bing Webmaster Tools, and verify domain ownership via DNS if prompted.

## Constraints

- No backend, API routes, forms, cookies, analytics, or third-party requests
- No external fonts or badge images; system fonts and plain text chips only
- No client framework, islands, or Astro integrations; the only script is the copy button
- Static output only (`output: 'static'`), no SSR adapter
- Respects `prefers-reduced-motion` (hero swaps the demo video for the static `dashboard.png`) and
  `prefers-color-scheme` (dark default TUI palette, light palette tokens)

## Related

- [serverctl repository](https://github.com/felipecastillo-b/serverctl)
- [serverctl docs](https://github.com/felipecastillo-b/serverctl/tree/main/docs)
- [serverctl releases](https://github.com/felipecastillo-b/serverctl/releases)
- [serverctl roadmap](https://github.com/felipecastillo-b/serverctl/blob/main/ROADMAP.md)

## License

MIT © Felipe Castillo — see [LICENSE](LICENSE).
