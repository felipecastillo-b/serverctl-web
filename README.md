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
tsconfig.json               extends astro/tsconfigs/strict
src/
  pages/index.astro         the single page, composing all sections
  layouts/Base.astro        <head> metadata: title, description, canonical, Open Graph, favicon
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
  assets/                   demo.gif and the five PNG screenshots
public/favicon.svg          terminal-prompt favicon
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

Screenshots and the animated demo live in `src/assets/` and are supplied by the maintainer from
the serverctl repo's `docs/assets/`. The build imports them through Astro's asset pipeline; it
never fetches or copies them from another repository. `demo.gif` is rendered with a plain `<img>`
(GIFs are not optimized by Astro); the PNGs use `astro:assets` `<Image>` / `getImage`.

## Deployment

Hosting is **Cloudflare Pages** with Git integration, serving the custom domain
`https://serverctl.opencodex.app` from the domain root.

### Cloudflare Pages settings

- **Production branch:** `main`
- **Framework preset:** `Astro`
- **Build command:** `pnpm build`
- **Build output directory:** `dist`
- **Root directory:** `/`
- **Environment variables:** `NODE_VERSION=22.23.4` and `PNPM_VERSION=11.22.0`

Pushes to `main` trigger a build and deployment; each build counts toward the Free plan's 500
builds/month. Because `opencodex.app` is a Cloudflare zone, adding
`serverctl.opencodex.app` under the Pages project's **Custom domains** creates the `CNAME`
record (`serverctl` -> `<project>.pages.dev`) and the TLS certificate automatically.

`astro.config.mjs` sets:

```js
site: 'https://serverctl.opencodex.app',
```

No `base` path is set. Internal links and anchors read `import.meta.env.BASE_URL`, so they keep
working if a subpath is configured later. `public/robots.txt` and `public/sitemap.xml` declare
the canonical URL for search crawlers.

Cloudflare's 2026 documentation recommends Workers Builds/Static Assets for new Git-connected
projects; Pages remains supported and the same `dist/` deploys there with a Wrangler config
pointing at `dist/`.

### Other static hosts

The build is plain static files (`pnpm build` -> `dist/`), so it can also be served from any
static host or CDN (for example S3 + CloudFront, Cloudflare R2, nginx) by uploading `dist/`,
pointing DNS for `serverctl.opencodex.app` at it, and enabling TLS. Update `site` in
`astro.config.mjs` if the domain changes, and add `base` if served from a subpath.

### Indexing

After the first deploy, submit `https://serverctl.opencodex.app/sitemap.xml` in Google Search
Console and Bing Webmaster Tools, and verify domain ownership via DNS if prompted.

## Constraints

- No backend, API routes, forms, cookies, analytics, or third-party requests
- No external fonts or badge images; system fonts and plain text chips only
- No client framework, islands, or Astro integrations; the only script is the copy button
- Static output only (`output: 'static'`), no SSR adapter
- Respects `prefers-reduced-motion` (hero swaps `demo.gif` for `dashboard.png`) and
  `prefers-color-scheme` (dark default TUI palette, light palette tokens)

## Related

- [serverctl repository](https://github.com/felipecastillo-b/serverctl)
- [serverctl docs](https://github.com/felipecastillo-b/serverctl/tree/main/docs)
- [serverctl releases](https://github.com/felipecastillo-b/serverctl/releases)
- [serverctl roadmap](https://github.com/felipecastillo-b/serverctl/blob/main/ROADMAP.md)

## License

MIT © Felipe Castillo — see [LICENSE](LICENSE).
