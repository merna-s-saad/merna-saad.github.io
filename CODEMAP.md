# CODEMAP.md

built-at: 9b30eef

Navigation map for the merna.org portfolio repo. Read this before exploring;
open only what the task needs. Grep only when this map does not answer the
question.

## What this repo is

A Quarto website. Source `.qmd` at the root and under `projects/`, rendered into
`docs/`, which is committed and served by GitHub Pages at `merna.org`.

One subfolder, `_vercel-olist/`, is a **separate standalone site** deployed to
Vercel. It is gitignored and never committed.

## Entry points

| Path | What it is |
|---|---|
| `_quarto.yml` | Site config. 44 lines. `type: website`, `output-dir: docs`. |
| `index.qmd` | Homepage. Full-bleed video, glass card overlay. 100 lines. |
| `styles.css` | The whole site's stylesheet. 2,653 lines. `:root` tokens at the top. |
| `CLAUDE.md` | Standing conventions. Read first; the rules there override defaults. |
| `CONTEXT.md` | Architecture, decisions, gotchas, open loose ends. |
| `CNAME` | Custom domain. |

## Page map

| Source | Rendered to | Notes |
|---|---|---|
| `index.qmd` | `docs/index.html` | Homepage |
| `about-me/index.qmd` | `docs/about-me/` | Trestles layout |
| `my-story/index.qmd` | `docs/my-story/` | GSAP theater, 13 scenes |
| `projects/index.qmd` | `docs/projects/` | Manual HTML cards, NOT Quarto listings |
| `projects/<name>/index.qmd` | `docs/projects/<name>/` | 11 posts |

Projects: `ab-testing`, `charitable-giving`, `clusters`, `irhythm-intro`,
`maxdiff`, `multiple-testing`, `olist`, `poisson-mle`, `selection-bias`,
`variable-importance`, plus `_claude-universe`.

Shared assets live in `assets/` only. Never create per-page asset folders.

## The Olist page: where things are

`projects/olist/index.qmd` is 3,158 lines and holds five separate widgets. Line
numbers below are for the **`_vercel-olist/index.html`** twin (3,690 lines),
which runs a few hundred lines ahead of the `.qmd` because Quarto supplies its
own page chrome.

| Region | Approx. line | What |
|---|---|---|
| `:root` / theme CSS | 1-700 | Page-local styles |
| Code drawer CSS | 262-420 | `.oc-drawer`, `.oc-scrim`, `ghx-` GitHub chrome. Dark, `z-index` 1990/2000. |
| `.ol-notes` pill CSS | 696-735 | Story note pill, reused by the slide deck |
| `.ol-viewer:fullscreen` rules | 605-640 | Extended to `.od-viewer` for deck notes |
| Project hub nav | 958-1060 | `oh-` prefix, **52 items** in 6 groups: The story, Dashboard, Pipeline (SQL), Documentation, Deliverables, Team. 51 carry an `.oh-tip-src` tooltip. |
| Code drawer markup | 1062-1098 | `#oc-drawer` + `#oc-scrim`, **direct children of `<body>`** |
| `var REPO / BRANCH / BLOB` | 1297-1299 | `rsm-aaljarallah/mgta457-olist`, `main` |
| `absolutizeMarkdownImages` | 1510 | Rewrites relative `<img src>` in rendered `.md` to `raw.githubusercontent.com` |
| `openFile(blobUrl)` | 1528 | Fetches raw text, renders md or highlighted code, opens the drawer |
| `hostInFullscreen` / `restoreToBody` | 1364-1376 | Moves the drawer into the fullscreen element and back |
| `window.olOpenCode(path)` | ~1380 | The slides' entry point into the drawer |
| Story viewer markup | 1660-1700 | `ol-` prefix, `#ol-stage`, `#ol-notes` |
| `var panels = [...]` | 1801+ | **30 story panels**, each `{webp, mp4, section, alt, note}` |
| Story `goTo(n)` | 1988 | Commits behind a 200ms fade. Space scripted clicks wider than that. |
| Technical deep dive | 2082+ | `#ol-blog` |
| Deck markup | 2113+ | `od-` prefix, `#od-stage`, `#od-counter` |
| `.od-sources` / `.od-chip` CSS | 2227-2250 | Sources chip row at the foot of each slide |
| `var SLIDES = [...]` | 2528+ | **13 slides**, each `{title, q, eyebrow, note, html(), play()}` |
| Deck `render(n)` / `goTo(n)` | 3029 / 3048 | `render` injects `.od-head-block` + `.od-fit`, then calls `wireSlide`, `fitScene`, `fitSlide` |
| Deck click-to-advance | 3067 | Returns early on `button, a`; tiles also `stopPropagation()` |
| `SLIDE_LINKS` / `SLIDE_SOURCES` | 3099 | Per-slide tile-to-file and chip maps |
| `wireSlide(n)` | 3121 | Matches tile text (or a `sel:` CSS selector), binds click + Enter/Space, appends the Sources row |
| `fitSlide()` | 3163 | Scales `.od-fit` to its box. `FIT_MAX` 1.15, `FIT_MIN` 0.5 |
| `fitScene()` | 3218 | Sets `--od-scale` in fullscreen from the 1280x720 design box |
| Deck key handler | 3230 | `window.olKeys.register({el, isFull, onKey})` |

### Editing both copies at once

`_vercel-olist/index.html` and `projects/olist/index.qmd` are near-identical.
Differences are only Quarto normalisation: `viewBox` to `viewbox`, `disabled` to
`disabled=""`, and an added `anchored` class on headings. **Anchor scripted
edits on strings common to both**, for example
`<span class="oh-label">Live Databricks dashboard</span></a>` or
`counterEl.textContent = (n + 1) + ' / ' + SLIDES.length;`.

### The in-page code viewer

One drawer serves the Project hub, the slide tiles and the Sources chips. A
`document`-level click listener intercepts `a.oh-item` links whose `href` starts
with `BLOB` and calls `openFile`; `window.olOpenCode(path)` is the same door for
the deck. Binaries (`docx|pptx|xlsx|pdf|png|jpe?g|gif|zip`) fall through to
GitHub instead of being rendered as mojibake.

**Fullscreen.** A fullscreen element renders only its own subtree, and the
drawer lives on `<body>`, outside `#od-viewer`. `hostInFullscreen()` moves the
drawer and scrim into whatever element is fullscreen before opening;
`restoreToBody()` puts them back 300 ms after close (long enough for the
slide-out) and on `fullscreenchange`. The deck never leaves fullscreen.

### Measuring in fullscreen

`.od-viewer:fullscreen .od-scene` is a fixed 1280x720 box carrying
`transform: scale(var(--od-scale))`. So `getBoundingClientRect()` returns
**screen** pixels while `clientWidth` returns **layout** pixels. `fitSlide()`
divides every rect by `amb = sceneRect.width / scene.clientWidth` before
comparing. Any new measuring code in the deck has to do the same, or it will
read the box as roughly twice as roomy as it is.

## Rebuilt dashboards

Three standalone pages, mirrored into three locations.

```
_vercel-olist/dashboards/          <- deployed to Vercel
projects/olist/dashboards/         <- merna.org source
docs/projects/olist/dashboards/    <- merna.org published output
```

Each holds:

| File | Role |
|---|---|
| `dashboard-1.html` | What broken promises cost. 7 KPI tiles, 4 charts, filters month/region/category. |
| `dashboard-2.html` | Where promises break. Routes table, trust tables, 3 charts, 2 counters, filters month/seller state/region. |
| `dashboard-3.html` | Where local sellers would help. Scatter, 2 bars, shares, filters region/state/category. |
| `dash.css` | Shared styling. Re-declares the site tokens plus the storyboard pastels. |
| `dash.js` | Shared `window.Dash`: cube filter/group/sum, ratio, exact median from histogram, formatting, Vega-Lite config and render. |
| `data/d1.json` 813 KB | dims + `cube` (4,385) + `cubeBucket` (13,313) + `cubeBand` (12,668) |
| `data/d2.json` 242 KB | routes, checks, rules, quarantine, deliveries, fairness + `cube` (2,560) |
| `data/d3.json` 573 KB | states + `cube` (2,848) + `dayHist` (22,685) |

**Reading the cubes.** Each cube row is `[...dimension indices, ...components]`.
`compKeys` names the components in order. Every KPI is a ratio of summed
components, so filtering is exact. `dash.js` `filter()` takes a map of dimension
position to a Set of allowed indices.

## Data flow

```
Databricks  olist.analytics.delivery_metrics (metric view over fact_orders)
   |  scratchpad/build_data.py, read-only SELECT via Statement Execution API
   v
dashboards/data/d{1,2,3}.json   (additive components, aggregates only)
   |  fetch() at page load
   v
dash.js  filter -> sum -> ratio -> Vega-Lite spec -> SVG
```

The story panels and slides carry no live data; their numbers are prose baked
into `note:` strings, sourced from `assets/presentation_script.md`.

## Build and deploy

```bash
# merna.org  (NEVER run a bare `quarto render`, it empties docs/ then fails)
quarto render projects/olist/index.qmd
grep -c "gsap.min.js" docs/projects/olist/index.html     # expect >= 1
git add <specific files> && git commit -m "..." && git push

# Vercel
cd _vercel-olist && npx vercel --prod --yes               # vercel is not global
```

## Boundaries and things not to touch

- `docs/` is generated, but it **is committed**; Pages serves it. Do not delete
  it. If a render empties it, `git restore docs`.
- `_vercel-olist/` is gitignored. Edits there never reach merna.org; mirror them
  into `projects/olist/`.
- `assets/presentation_script.md` is untracked on purpose. Never stage it.
  It reappears at `docs/assets/` on every render; leave that unstaged too.
- `_backups/`, `_olist-panels/`, `_olist_animated/`, `_olist-sandbox/`,
  `_opuscar/` are scratch, gitignored.
- `secret.md` must stay in `.gitignore`. Verify before any push.

## Helper scripts (session scratchpad, not in the repo)

Under the session scratchpad, useful to copy forward:

| Script | Does |
|---|---|
| `dbx.py` | Read-only Databricks query runner. Refuses anything not SELECT/WITH. |
| `build_data.py` | Builds the three dashboard JSON files; self-checks against the metric view. |
| `verify_kpis.py` | Replays the pages' arithmetic in Python and compares with documented KPIs. |
| `apply_notes.py` | Rewrites the 30 story `note:` strings from the script. |
| `add_slide_notes.py` | Adds the 13 slide notes plus the notes pill, toggle and N key. |
| `add_hub_items.py` | Inserts Project hub items. |
| `add_screenshots.py` | Wires `~/Downloads/olistN_part*.png` into the dashboard pages and hub. |
| `shoot*.sh`, `shot_slide.sh` | Headless screenshots of panels, slides and dashboards. |
| `slide_links.py` | Wires the slide tiles, Sources chips and slide spacing. |
| `fs_drawer.py` | Moves the code drawer into the fullscreen element. |
| `fsdrive.mjs`, `fsfull.mjs`, `fsshot.mjs` | CDP drivers (see below). |

### Testing anything that needs real fullscreen

`chrome-headless-shell` cannot reach the fullscreen path: a synthetic
`element.click()` carries no user activation, so Chrome refuses
`requestFullscreen` and the test silently measures the windowed layout instead.
Drive Chrome over CDP and dispatch `Input.dispatchMouseEvent`, which is trusted
input. Node 24 has a global `WebSocket`, so no package is needed.

```
~/Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/
  Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing
  --headless=new --remote-debugging-port=9336
```

Also send `Emulation.setDeviceMetricsOverride` with a laptop size (1512x945).
Headless fullscreen is only 800x544, which trips the `max-width: 900px` stacked
layout and makes every slide look twice as tall as it is on a real screen.

## Where to look first

| Task | Open |
|---|---|
| Change story panel text | `panels` array, both copies |
| Change slide text or notes | `SLIDES` array, both copies |
| Change dashboard numbers | rerun `build_data.py`, then `verify_kpis.py` |
| Change dashboard layout or charts | `dashboards/dashboard-N.html` |
| Change dashboard styling | `dashboards/dash.css` |
| Add a Project hub link | hub nav near line 958, both copies. Add an `.oh-tip-src` sentence too. |
| Change which file a slide tile opens | `SLIDE_LINKS` / `SLIDE_SOURCES`, both copies |
| Slide too small or clipped | `fitSlide()`, and read the fullscreen measuring note above |
| Site-wide colour or type | `styles.css` `:root` |
