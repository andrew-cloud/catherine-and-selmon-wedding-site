# Catherine & Selmon's Wedding Site

A one-page static site (Hero with letter → RSVP → Details → Travel & Stay →
Dress Code → FAQ), built with [Eleventy](https://www.11ty.dev/) and
edited through [Decap CMS](https://decapcms.org/). Same stack as
[Jasmina's site](../jasminas_site) — see that project's README for the
underlying rationale on each choice below.

## Stack

- **Eleventy (11ty)** — static site generator, outputs plain HTML/CSS, no client-side framework. The only JS is a tiny script (`src/js/hero-photos.js`) that lets guests drag the hero photos around.
- **Decap CMS** — Git-backed content editor at `/admin`, loaded from a CDN script (no build step of its own).
- **PostCSS** (`postcss-import` + `autoprefixer` + `cssnano`) — bundles the modular CSS files into one minified stylesheet at build time.

Hosted on **GitHub Pages** at
https://andrew-cloud.github.io/catherine-and-selmon-wedding-site/ — every push
to `main` rebuilds and redeploys via `.github/workflows/deploy.yml`, which sets
`PATH_PREFIX` so links work under the repo's subfolder. The Decap CMS editor
at `/admin` only works locally for now (its `backend:` block in
`admin/config.yml` is still a placeholder). RSVP and
per-guest login are also intentionally not built yet — see "What's not built
yet" below.

## Project structure

```
src/
  _data/            One JSON file per section — these map directly to
                     Decap CMS "file" collections. See admin/config.yml.
  _includes/
    layouts/base.njk Page shell: <head>, header, footer, SEO meta, JSON-LD
    components/       One file per reusable piece (hero, details-section, ...)
  css/
    tokens.css        Design tokens — colors, type scale, spacing. Change the
                       look of the whole site by editing values here.
    base.css           Bare-element defaults (resets, headings, links, focus states)
    layout.css          Structural primitives (.container, .section, .grid)
    components/         One stylesheet per component, named to match its .njk file
    main.css             Import order — this is what gets bundled into one file
  index.njk           Assembles the one page from all the section includes
  robots.njk           →/robots.txt (templated so it can reference site.url)
  sitemap.njk           →/sitemap.xml
admin/
  index.html           Decap CMS entry point (loads from CDN)
  config.yml           Defines every editable field you see in the CMS
public/images/         Where Decap CMS writes uploaded images
```

**Design system rule:** every visual pattern used more than once lives in its
own file under `css/components/` and gets imported in `main.css`. No inline
`style=` attributes, no `!important`, no one-off CSS. If you want the whole
site to look different, start in `tokens.css`.

## What's not built yet

- **RSVP + per-guest login.** The plan is per-guest name-based lookup with
  real RSVP tracking (not just a shared password), which needs an actual
  database. That backend hasn't been set up — the RSVP section on the site
  is a placeholder ("RSVP Opening Soon") pointing people to email instead.
- **CMS on the live site.** GitHub Pages serves static files only, so the
  `/admin` editor doesn't work there yet. Using it online would need a
  GitHub OAuth helper for Decap, or moving hosting to Netlify/Cloudflare
  Pages. RSVP submissions and any password-gating face the same choice.
- **Couple's monogram/logotype.** Doesn't exist yet — `.monogram` in
  `src/_includes/components/monogram.njk` is a clearly-labeled dashed-border
  placeholder. Swap that one component out once real artwork exists.
- **Photography.** The design leans stationery/typographic for now rather
  than photo-forward, so there's no image pipeline wired up yet (unlike
  Jasmina's site, which uses `eleventy-img`). Easy to add later if photos
  come in — follow the pattern in Jasmina's `eleventy-image-helper.js`.

## Running locally

```bash
npm install

# Terminal 1 — serves the site, rebuilds on change
npm run dev

# Terminal 2 — lets the CMS work locally without a real Git host
npx decap-server
```

Then visit `http://localhost:8080/` for the site and `http://localhost:8080/admin/`
for the CMS. Local edits write straight to the files in `src/_data` and
`public/images` — commit them like any other change.

## Building for production

```bash
npm run build
```

Outputs a fully static site to `_site/` — HTML and CSS minified.
