# Flipper Hackspace — landing page

The public homepage and the [member guide](https://flipperhackspace.org/welcome/)
are served as static HTML. The [member Wiki](https://hackspacewiki.netlify.app/)
is a separate site.

## GitHub Pages

The site GitHub Pages serves is the plain HTML in `docs/`, committed to `main`.
On every push to `main`, the **Publish GitHub Pages** workflow uploads `docs/`
exactly as committed; nothing is built on GitHub. In **Settings → Pages** keep
the source on **GitHub Actions** and the custom domain on
`flipperhackspace.org`, and tick **Enforce HTTPS**. (Deploying from the branch,
folder `/docs`, would serve the same files without the workflow.)

After changing anything in `src/` or `public/`, run `npm run build:pages` and
commit the updated `docs/` in the same commit. The build empties `docs/` first,
writes readable (unminified) HTML, CSS and JS, and fails if a private page or
a missing asset would be published.

The public build starts from the two wrappers in `github-pages/pages/`. They
render the original Astro pages. The full site at `src/pages/hq/` stays in
source and is excluded from this build. GitHub Pages does not apply Netlify's
password rules. Never upload the Netlify `dist/` folder to Pages.

Use Node 22 to build locally. The default public URL comes from `CNAME`.
Set `PAGES_URL` to test another deployment, including a project path.

```bash
npm ci
npm run check
npm run build:pages
# Local preview for the custom domain build
python3 -m http.server 8080 --directory docs
```

The original Netlify build is still available with `npm run build`. Use
`npm run dev` to work on the Astro sources, including the local /hq/ page.

## Where things are

| | |
|---|---|
| `src/data/site.ts` | Site details, shared links and homepage copy. |
| `src/data/welcome.ts` | First-visit steps, floor descriptions and member Wiki links. |
| `src/styles/global.css` | The whole design system — tokens, themes, every section. |
| `src/components/` | One component per page section, in page order. |
| `src/assets/` | Source photography, processed at build time by `astro:assets`. |
| `public/` | Files served as-is: pixel mark, favicon, OG image, robots.txt. |
| `src/pages/` | The video homepage, `welcome.astro` (member guide) and `hq/` (full site). |
| `scripts/` | GitHub Pages export and Netlify access rules. |

## Design system notes

**Themes.** `:root` carries the full light palette. The dark palette is redefined
twice — in `@media (prefers-color-scheme: dark)` (guarded with
`:root:not([data-theme="light"])`) and under `:root[data-theme="dark"]` — so an
explicit choice wins either way. Never declare a colour only inside one of those
blocks; it will be missing in the un-stamped state.

**Constant slabs.** The orange hero, the yellow location band and the near-black
join section keep the same colours in both themes. They use `--on-bright` and
`--slab` / `--on-slab`, which never flip. Anything drawn on them must take its
colour from those tokens.

**Orange has two values.** `--orange` (`#FF8200`) is for fills. `--orange-text`
is for text on the page ground — plain `#FF8200` measures 1.76:1 on the light
ground and fails contrast.

**Long words.** `MEMBERSHIPS` is wider than its column at full display size.
Headings drop to `wdth: 100` under 620px and every mobile grid track is
`minmax(0, 1fr)` so it can shrink. Check narrow widths after changing headline copy.

**The building scan is collapsed on load.** It is a `<details>` whose closed row
borrows the `.dir__row` grid, so it reads as the first line of the floor
directory below it. Opening it builds both the Splatica iframe and its dither
ground for the first time — a third-party WebGL frame and its scene never load
for a reader who does not open the panel.

**The dither painter is shared.** `src/scripts/dither.ts` paints every
`canvas.dither` on import and repaints on theme change. Two knobs: `data-w` sets
the grain (the 170-dot default suits a ~300px plate; a wider box upscales into
blocks without it), and `data-defer` skips the load-time paint for a caller that
will call `paintDither` itself. Cost scales with the square of `data-w` — the
scan's 460 is ~50ms of main thread, which is why it is deferred.

**`.scan__frame` needs its `max-width`.** With `aspect-ratio` set, `min-height`
resolves by *widening* the box, and it breaks out of the column on mobile.

**Images in `.plate`.** They are portrait boxes holding landscape photos under
`object-fit: cover`, so `sizes` describes the *painted* width, not the box width.
See the comment in `Plates.astro` before changing it. The grid is 3-up, then
2-up from 560px with the third plate spanning the row as a 2:1 letterbox, then
1-up — three stacked portraits made a 2,900px-tall section on a tablet.
`sizesFor()` describes all three.

**Wide screens.** `--max` (120rem) is where the layout stops widening: past it
the surplus becomes `--gutter`, which `--pad` and `--rail` add to, so the content
column on a 4K display is the width it has at 1920 while backgrounds, rules and
the photo band still run edge to edge. Nothing changes below 1920 — lower `--max`
to pull wide screens in further. Anything that sets its own horizontal padding
*inside* a full-bleed row, like the `.strip` cells, must use `--pad-base`, or
every cell gets its own gutter.

**Small screens.** `.mono` floors at `.7rem`: at `.62rem` it rendered at 9.9px on
every screen under 1378px, phone and laptop alike. The handful of labels that set
their own size are lifted in the `max-width: 760px` block. Tap areas on the nav
and footer links are grown with a transparent `::after` rather than padding, so
the bars keep their height — keep that vertical reach smaller than the row gap,
or wrapped links start stealing each other's taps.

**No mobile menu.** Below 700px the nav drops everything but Apply, which is the
design as drawn. The page is one scroll with the sections in order and the footer
repeats the outbound links, so nothing is unreachable — but if the sections need
to be jumpable on a phone, that is a menu to add, not a bug to fix.

## Member welcome page

Share `/welcome/` with new members. The page is public by direct link, marked
`noindex` and excluded from the sitemap. Keep access credentials and private
chat invitations off it. The member handbook lives at [Flipper Hackspace Wiki](https://hackspacewiki.netlify.app/).

## Before launch

The public page uses the supplied wordmark and a single **Join hackspace**
link to `https://join.flipperhackspace.org/`. The unlisted full page is still at `/hq/`.
Visit it directly. The video placeholder has no admin gestures or links.

The browser can start loading the silent loop before JavaScript runs.
Every screen gets `public/hackspace-web-optimised.mp4`, a 720p fast-start
H.264 file. Update it and the first-frame poster `public/hackspace.webp`
together. Reduced motion keeps the poster visible.
The animated traces are drawn by `src/scripts/landing.ts`.

The earlier placeholder is preserved at commit `3b9970f`. To restore its
layout, run `git restore --source=3b9970f -- src/pages/index.astro`.

### Setting the Netlify password

`scripts/admin-headers.mjs` writes `dist/_headers` at build time with a
basic-auth rule on `/hq`, reading the credentials from `ADMIN_BASIC_AUTH`
(`user:password`, space-separated for more than one pair). Set it in Netlify →
Site configuration → Environment variables. Netlify does not substitute
environment variables inside `netlify.toml`, which is why this is generated
rather than written there — and why the password is never in the repo.

A Netlify build **fails** if `ADMIN_BASIC_AUTH` is missing, rather than quietly
publishing the full site. Local builds only warn, and `npm run dev` serves
`/hq/` openly: neither the dev server nor `astro preview` reads `_headers`.

Path-scoped basic auth is a [Netlify **Pro** feature][basic-auth]. On a cheaper
plan the rule is ignored and `/hq/` is public, so check after the first deploy —
this must answer `401`:

```bash
curl -I https://hackspace.flipper.net/hq/
```

### What it does not cover

Basic auth guards the HTML at `/hq/`, not the images and scripts under
`/_astro/`, which stay public under their content-hashed names. The section
photographs are reachable by anyone who knows the exact URL; nothing links to
them, and the names are hashes. If that is not good enough, the full site has to
come out of the production build altogether rather than be hidden inside it.

### Launching the full site on Netlify

1. Move `src/pages/hq/index.astro` to `src/pages/index.astro`, replacing the
   placeholder. Adjust the relative imports and drop `noindex` from its `<Base>`.
   Retire the homepage MP4 file, `public/hackspace.webp` and `src/scripts/landing.ts` when no longer needed.
2. Delete `src/components/Soon.astro`, the `placeholder` block and `links.admin`
   in `src/data/site.ts`, the `.soon` and `.nav__tag` rules in `global.css`, the
   `minimal` props on `Nav` and `Footer`, and the `soon` mode in
   `FlipperScreen.astro`.
3. Delete `scripts/admin-headers.mjs` and the `build:headers` step, the `hq` exclusion
   in `astro.config.mjs` (keep the `welcome` exclusion), and `ADMIN_BASIC_AUTH` in Netlify.

[basic-auth]: https://docs.netlify.com/manage/security/secure-access-to-sites/basic-authentication-with-custom-http-headers/

## Not done yet

- **Newsletter has no backend.** `Join.astro` holds a stub that shows a success
  state and sends nothing. To go live: add a Netlify Function calling the Resend
  contacts API (the key cannot ship in the browser), set `data-endpoint` on the
  form, un-comment the fetch. Add a honeypot and rate limiting on that endpoint.
- **Sanity is not wired.** `src/data/site.ts` is shaped to become the schemas —
  each exported collection maps to a document type. Components read those names
  only, so the swap touches that one file.
- **Content is placeholder.** Prices, kit quantities, session hosts, opening
  date and the 40/148 counts are invented and need real values.
- **The splat viewer is unverified in a real browser.** `app.splatica.com` is
  unreachable from the build sandbox, so the query string in `scan.src`
  (`src/data/site.ts`) was carried over as supplied and the frame has never
  actually painted. Confirm the scene appears — in particular that `loadScene=0`
  does not leave an empty viewer now that `no_ui=1` hides the controls — and
  that Splatica does not send `X-Frame-Options: DENY`.
- **One photo missing.** The third plate in section 01 renders a dithered
  placeholder captioned "Photo needed" — a shot of two people over one board.

## Deploy

`netlify.toml` sets the build command, publish dir and cache headers.

One environment variable is required: `ADMIN_BASIC_AUTH`, the password on
`/hq/` — see [Before launch](#before-launch). The build fails without it. The
newsletter function, when it exists, will need a second one.
