# TdotsSolutionsz: Toronto music video production studio site

The source of [tdotssolutionsz.com](https://tdotssolutionsz.com), the site of a Toronto music video production studio, for artists looking for a music video director in Toronto: 300+ music videos made, a cinematic catalogue of the 101 that are public, for 54 artists, plus web design and booking, built with React and Three.js.

![The /videos catalogue on tdotssolutionsz.com: search, artist filters, Top and New sorting, and the most-watched videos](docs/screenshots/2026-11-15_videos-catalogue-1280.png)

**Live:** [tdotssolutionsz.com](https://tdotssolutionsz.com)

## Quick start

```bash
git clone https://github.com/DareDev256/tdotssolutionsz-portfolio.git
cd tdotssolutionsz-portfolio
npm install
npm run dev       # http://localhost:5173
```

More commands are under [Run it](#run-it). License: MIT, see [LICENSE](LICENSE). The music videos, artist names and thumbnails belong to their owners and are not covered by it.

The catalogue is a single JSON file, and every figure on the site is derived from it at
build time. Check it yourself:

```bash
jq '.videos|length'                    src/data/videos.json   # videos
jq '[.videos[].artist]|unique|length'  src/data/videos.json   # artists
jq '[.videos[].viewCount|tonumber]|add' src/data/videos.json  # total views
```

At the current commit that is 101 videos, 54 artists, uploads from 2012 to 2025.
View counts are refreshed from the YouTube Data API at build time, so the total moves.

One figure is not counted from it: the career total, **300+ music videos made** (James, 2026-12-03; about
150 went up on his own channel and about 50 of those were taken down). It lives in `src/data/career.js`, and
the site always shows it as the career total next to the catalogue count, never with a view count on it.
The numbers in `index.html`'s `<head>` (meta, Open Graph, JSON-LD) are `{{TOKENS}}` filled at build time
from these two modules (`fillHeadFigures` in `scripts/static-copy.mjs`); the build fails on an unknown token.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # Vitest, prints the suite and case count
npm run build     # fetches YouTube data, then builds
npm run prescan   # pre-commit secret scanner
```

`YOUTUBE_API_KEY` is needed for `npm run build` only. There is no runtime API call.

## Routes

Reachable on the deployed site: `/` cinematic hub (the four floors — pod, Web Design with
all 17 shipped sites plus the Bodies In Boxes game card (on phones, two swipe rows: the top row is James's pick in his order, `RAIL_TOP` in `src/data/webProjects.js`; the bottom row is every other site), every card playing a muted scroll-through of its own site (the game card: a gameplay loop), only while that floor is on screen and the card is in view, Music Videos, Book a Session (two doors and a slide-to-send that emails tdotssolutionsz@gmail.com) — descend one continuous CN Tower plate,
`public/videos/seedance/tower-descent.webp`, on desktop and phones alike; reduced-motion
keeps the scene videos) · `/sites/` operator-site offer (static HTML; `/sites/blocks.js` carries the tilt tiles
and the slide-to-confirm CTA) · `/videos` searchable grid (search, artist filters, Top/New) · `/video/:youtubeId` shareable
per-video page · `/web-design` · `/privacy` · `/terms`.

A real static `404.html` ships at the build output root — Vercel serves it for any
static path that matches none of the `rewrites` below and has no other route.

**Readable without JavaScript (6.19.0).** AI search crawlers never run JS, so the served
`index.html` carries the hub's words as a visually hidden section inside `#root` (counts, the
most-watched films, every live site, both booking offers). `vite.config.js` renders it at build
time with `scripts/static-copy.mjs` from the same modules the hub reads (`utils/videoData`,
`data/webProjects`, `data/doors`), so it cannot drift; React replaces it on mount. A missing
`<!--STATIC-COPY-->` marker or an empty source fails the build. Check the live page with
`node ~/.claude/skills/seo-geo-audit/scripts/seo-geo-audit.mjs tdotssolutionsz.com`.

Declared in `src/main.jsx` but **not reachable in production**: `/oldvideopage` (the
original 3D city), `/lab`, `/v6`. `vercel.json` rewrites only `/videos`,
`/video/:youtubeId`, `/web-design`, `/photos`, `/privacy` and `/terms` to `index.html`,
so every other client route hard-404s at the edge before React Router sees it. Confirm
with `curl -sI https://tdotssolutionsz.com/oldvideopage` (404, `content-type: text/plain`)
against `curl -sI https://tdotssolutionsz.com/videos` (200, `text/html`). Adding them to
the `rewrites` array is the fix.

<details>
<summary>Stack and architecture</summary>

React 18, Vite 6, React Router 7, Three.js 0.170 with React Three Fiber, Drei and
postprocessing, GSAP, Vitest. Hosted on Vercel.

- **Device-aware routing.** Desktop loads the Three.js scene; mobile is served a
  no-WebGL card grid instead.
- **Build-time data.** `scripts/fetch-youtube-data.js` pulls view counts and upload dates
  at build time, so the client never calls the YouTube API.
- **Hover-scrub previews.** `scripts/build-preview-clips.mjs` cuts short webm/mp4 loops
  with yt-dlp and ffmpeg, using cropdetect debarring and signalstats frame scoring.
- **Site scroll-throughs.** `scripts/build-site-clips.mjs` records each client site at a
  1280x800 desktop with real wheel input and the CDP screencast, then encodes an 8.4 s
  640x400 loop plus its first-frame poster to `public/sites/clips/` (`--only=<slug>` for one
  site). It refuses a site that will not scroll. `scripts/verify-site-clips.mjs` serves `dist/`
  and checks which cards play on desktop and a 390 px phone.
- **Logo.** `public/brand/tdots-logo.png` is James's own logo (the G+W cut of
  his TDots Solutionsz logo PSD): the CN Tower is the T.
  Icons are `public/brand/tdots-icon-{48,180,192,512}.png`.
- **Security.** CSP with YouTube allowlists, HSTS, COOP, CORP, Permissions-Policy;
  centralised blocking of `javascript:`, `data:`, `vbscript:` and `blob:` URLs;
  prototype-pollution-safe JSON parsing on localStorage reads; a pre-commit secret
  scanner. Run `npm audit` for the current dependency state.

Deep dives: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) ·
[docs/CSP_MONITOR.md](docs/CSP_MONITOR.md) · [CHANGELOG.md](CHANGELOG.md)

</details>

<details>
<summary>Note on <code>/v6</code></summary>

`/v6` is an editorial homepage experiment that was built and parked. The owner preferred
the original hub, which is what `/` serves. It is kept in the tree for reference and is
not rewritten in `vercel.json`, so it 404s in production.

</details>
