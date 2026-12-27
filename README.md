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
public/CNAME                custom domain for GitHub Pages
public/robots.txt           search indexing rules + sitemap URL
public/sitemap.xml          single-page sitemap
public/.nojekyll            keep _astro/ assets on GitHub Pages
.github/workflows/pages.yml GitHub Pages deployment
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

## Deployment and hosting

The site is fully static: `pnpm build` writes `dist/`, which any static host can serve. It is
configured for the custom domain `https://serverctl.opencodex.app` at the domain root:

```js
// astro.config.mjs
site: 'https://serverctl.opencodex.app',
```

No `base` path is set. Internal links and anchors read `import.meta.env.BASE_URL`, so they keep
working if a subpath is configured later. `public/CNAME` pins the custom domain for GitHub Pages
(harmless on other hosts; remove it if you do not use GitHub Pages).

### Hosting options

- **GitHub Pages (workflow included):** Push to `main` runs `.github/workflows/pages.yml`
  (`actions/checkout@v7`, `withastro/action@v6`, `actions/deploy-pages@v5`). In the repository
  settings, set **Pages -> Build and deployment -> Source** to **GitHub Actions**. For
  `serverctl.opencodex.app`, create a DNS `CNAME` record for `serverctl` pointing to
  `felipecastillo-b.github.io` (or follow GitHub's custom domain UI), set the custom domain in
  Pages, and enable **Enforce HTTPS**.
- **Cloudflare Pages:** Connect the GitHub repo, build command `pnpm build`, output directory
  `dist`. Add `serverctl.opencodex.app` under Custom domains and create the DNS record
  Cloudflare shows.
- **Netlify:** Add a new site from Git, build command `pnpm build`, publish directory `dist`.
  Add the custom domain and point DNS as Netlify instructs.
- **Vercel:** Import the repo, framework Astro, build command `pnpm build`, output directory
  `dist`. Add the domain in project settings and configure DNS.
- **Any static host or object storage + CDN** (for example S3 + CloudFront, Cloudflare R2,
  nginx): upload `dist/`, point the `serverctl` DNS record at it, and enable TLS.

For search indexing the repo ships `public/robots.txt` and `public/sitemap.xml` for
`https://serverctl.opencodex.app/`. After deploying, submit the domain in Google Search Console
(or Bing Webmaster Tools) and verify ownership via DNS if prompted.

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
