# CONTEXT.md

updated-at: 9b30eef

The living snapshot of this project: what it is, how it is built, every standing
decision, and the gotchas a future session needs. CONTEXT.md is the snapshot;
HANDOFF.md is the diary. Regenerate this file in full, never patch it.

## What this is

Portfolio site for Merna Saad, MSBA at UCSD Rady (class of 2026). Built with
Quarto, output to `docs/`, published to GitHub Pages from the
`merna-s-saad/merna-saad.github.io` repo, custom domain `merna.org` on Porkbun
(`CNAME` at the repo root).

The aesthetic is editorial and warm, not corporate tech. Writing voice is warm,
reflective, first person. Paragraphs, not bullet points. Merna prefers "let us"
over "let's" in narrative passages. Signature phrases: "Visca Barca", "Mes que
un club", "The analyst bakes bread", "Let us build something great together".

## Hard rules (never break)

1. **No em dashes or en dashes, anywhere.** Not in content, code comments,
   commit messages, file names, or any output. Use commas, periods, semicolons,
   parentheses, or reword. Verify with grep on the rendered HTML; expect 0.
   Known exception already in the tree: `<title>` and the og/twitter meta on the
   Olist page read `Arrives Friday - Merna Saad` with an en dash. Three
   occurrences, pre-existing, still unfixed because nobody asked.
2. **Never add Claude attribution to commits.** No `Co-Authored-By`, no
   "Generated with Claude Code", no robot emoji. Commit messages are short,
   lowercase, descriptive, in Merna's voice.
3. **Never break the live posts.** `/projects/ab-testing/`,
   `/projects/charitable-giving/`, `/my-story/` and `/projects/olist/` all work.
   Verify the rendered page after any CSS or markup change.
4. **Never change a number without a source in the team repo.** Merna has asked
   for this explicitly and repeatedly.
5. **Story panels 12 to 30 keep their exact order, numbers and content.** Only
   panels 1 to 11 have ever been reordered.

## Tech stack

- Quarto 1.9.38, `output-dir: docs`
- GSAP 3.12.5 from Cloudflare CDN for the story theaters
- Vega-Lite 5.16.3 + Vega 5.25 + vega-embed 6.22 from jsDelivr, for the rebuilt
  dashboards only
- `marked` + `highlight.js`, loaded on demand by the in-page code viewer
- Python (pandas, statsmodels, pyreadstat) for the analysis posts
- Fonts: Playfair Display (headings), Inter (body), Kalam (handwritten notes),
  Caveat (some Olist art)

## Colour palette

Site-wide tokens live in `styles.css` `:root`:

- `--navy #2c3e50`, `--navy-light #3d5166`
- `--brass #b8945a`, `--brass-light #d4b483`, `--brass-subtle #f5efe6`
- `--cream #f5f2ed`, `--cream-light #faf8f5`
- `--text-primary #2a2a2a`, `--text-secondary #5a5a5a`, `--text-muted #8a8a8a`

Backgrounds are always cream, never pure white.

Extended palette for About Me travel panel and coastal themes: baby blue
`#b8dce8`, turquoise `#7cc4c2`, sage `#9fb8a1`, terracotta `#c27c5a`, rose
`#e2a69c`.

Charitable-giving chart colours: blue states control `#6a8eb8`, blue match
`#2c3e50`, red states control `#c27c5a`, red match `#7a3a3a`, 60% accent brass
`#b8945a`.

**Rebuilt Olist dashboards use a separate storyboard-pastel palette**, specified
by Merna: promise kept `#7FB8B0`, promise broken `#E8907E`, others `#A8C5A0`,
`#E6D3A3`, `#9DB4CF`.

## File structure

- `_quarto.yml` site config, `output-dir: docs`
- `index.qmd` homepage, full-bleed video with glass card overlay
- `about-me/index.qmd` trestles layout, profile + skills + history
- `my-story/index.qmd` animated story theater, 13 scenes
- `projects/index.qmd` manual HTML cards, NOT Quarto listings
- `projects/<name>/index.qmd` one per post, 12 projects
- `styles.css` shared stylesheet
- `assets/` all images and SVGs in ONE shared folder, never per-page subfolders
- `CNAME` custom domain
- `docs/` rendered output, committed and served by Pages

## The Olist project (MGTA 457 group work)

Group: Merna, AJ, Ruby. The analysis lives in the **team repo**,
`rsm-aaljarallah/mgta457-olist`, branch `main`. This repo holds the public
presentation of it. Merna's fork is no longer linked from anywhere on the site;
every GitHub link and the in-page code viewer point at team `main`.

Two public surfaces, kept in sync by hand:

1. **`_vercel-olist/`** a standalone copy deployed to Vercel at
   `https://olist457.vercel.app` (project name `olist457`). **Gitignored**
   (`.gitignore:17`), so it is never committed. Deployed with
   `npx vercel --prod --yes` run from inside that folder. `vercel` is NOT
   installed globally; use `npx`.
2. **`projects/olist/index.qmd`** the merna.org version, rendered to
   `docs/projects/olist/index.html`.

The two files are near-identical in the regions that matter. Differences are
only Quarto's HTML normalisation: `viewBox` becomes `viewbox`, `disabled`
becomes `disabled=""`, and Quarto adds an `anchored` class to headings. Anchor
any scripted edit on strings common to both.

### Page anatomy

- A 30-panel story viewer (`ol-` prefix), `var panels = [...]`, innerHTML
  swapping on `#ol-stage`
- A 13-slide deck (`od-` prefix), `var SLIDES = [...]`, rendered into `#od-stage`
- A Project hub nav (`oh-` prefix) pinned at any scroll position, 52 items in
  6 groups, 51 of them carrying a hover/focus tooltip
- An in-page code viewer (`oc-` / `ghx-` prefixes) that renders any file from
  team `main` without leaving the page
- A technical deep dive blog section (`#ol-blog`)
- Three rebuilt dashboard pages under `dashboards/`

### The 13 slides

Each entry is `{title, q, eyebrow, note, html(), play()}`.

- `eyebrow` is the uppercase section label: Overview, Data sources, Pipeline,
  Data traps, Finding 1: cost, Finding 2: where, The easy fix, Why Rio, Trust
  and checks, Weekly job, AI: Genie, Recommendations, Limits.
- `q` is the question the slide answers, shown as the slide title inside the
  card.
- `note` is the speaker note, shown in the `.ol-notes` pill (N toggles it).
- Tiles, number cards, pipeline nodes and route rows are clickable: they open
  the matching repo file in the code viewer. Slide 3's three dashboard tiles
  open the live Databricks links in a new tab instead.
- Each slide ends with a **Sources** row of 1 to 3 chips, also opening files.
- Every tile and chip calls `stopPropagation()`, so a click on one does not
  advance the slide. Clicking empty space still does.

### The in-page code viewer

`#oc-drawer` and `#oc-scrim` sit at `<body>` level. A document-level click
listener intercepts `a.oh-item` links whose href starts with `BLOB` and calls
`openFile`; `window.olOpenCode(path)` is the deck's door into the same viewer.
Binaries fall through to GitHub rather than being rendered as mojibake.
Relative images in markdown are rewritten to `raw.githubusercontent.com` by
`absolutizeMarkdownImages`, which also ignores GitHub's `width=...` title.

**Fullscreen.** A fullscreen element renders only its own subtree, so a drawer
on `<body>` opens behind the fullscreen deck and is never painted.
`hostInFullscreen()` moves the drawer and scrim into the fullscreen element
before opening, and `restoreToBody()` puts them back 300 ms after close and on
`fullscreenchange`. The presentation never leaves fullscreen.

### GSAP theater pattern (reuse exactly)

1. Scripts MUST be wrapped in raw HTML blocks; Quarto strips bare `<script>`.
2. Use the savedDefine pattern for GSAP to dodge the AMD conflict: save
   `window.define`, set it undefined, load GSAP, restore it in `onload`.
3. Never use wildcard `gsap.killTweensOf('*')`; it kills theater fade-ins. Scope
   to `screen.querySelectorAll`.
4. Scenes are an array of functions swapping innerHTML on one container. Do NOT
   render all scenes into the DOM at once.
5. IntersectionObserver threshold 0.1, not 0.5, so animations fire before the
   element is fully in view.
6. `goTo(n)` in the story viewer commits behind a 200ms fade. Any script that
   drives the Next button must space clicks wider than 200ms or every click acts
   on the same stale index.

### Speech bubbles and characters

`.gs-bubble`: cream `#faf6ef` with subtle gradient, 1px border at 15% navy,
navy text, Kalam, 1.5rem desktop, rotated -1.5deg, no tail, soft shadow.

Both persona SVGs (`persona-guide`, `persona-analyst`) face right. Put the
character on the LEFT, bubble on the RIGHT. `.gs-char-scene` uses
`display: inline-flex` plus `text-align: center` on the parent so the pair
centres as a tight unit. Character 320px wide, max-height 480px, gap 2rem.

## Slide fit: how the deck sizes itself

`fitSlide()` scales `.od-fit` to its box on every render and resize.
`FIT_MAX = 1.15`, `FIT_MIN = 0.5`. Slides with slack grow, slides that would
overflow shrink, so nothing is ever clipped. Below 760px the deck drops the
fixed box and simply grows, with no scaling at all.

**The fullscreen unit trap.** `.od-viewer:fullscreen .od-scene` is a fixed
1280x720 box carrying `transform: scale(var(--od-scale))`. So
`getBoundingClientRect()` returns **screen** pixels while `clientWidth` returns
**layout** pixels. Mixing them makes the box read about twice as roomy as it is
and pins every slide to `FIT_MAX`. `fitSlide()` divides every rect by
`amb = sceneRect.width / scene.clientWidth`. Any new measuring code in the deck
must do the same.

Content sits directly under the question heading (`transform-origin: 50% 0%`,
no centring offset). A centred origin made the scaled box grow upward and cover
the heading.

## Databricks

Two CLI profiles in `~/.databrickscfg`:

- **`mine`** host `dbc-6c354b11-411a`, Merna's own workspace. Has all 35
  `olist.analytics` objects and matches AJ's. SQL warehouse
  `2f1599e0de4b6e1c`, Serverless Starter, 2X-Small, auto-stop 10 min, normally
  STOPPED. Submitting a statement auto-starts it, which costs money.
- **`chord`** host `dbc-958dee0f-3eb8`, AJ's workspace / the course one. Holds
  the published dashboards the site links to. Warehouse `667de8a20d9687ca`.

The three "(Merna edit)" published dashboards the site links to, all in `chord`
under `/dashboardsv3/<id>/published?o=7474659884819720`:

| # | Title | Id |
|---|---|---|
| 1 | What broken promises cost | `01f1ebb303b61f57b2dfab909175da7b` |
| 2 | Where promises break | `01f1eeaefa051b4abcf1d4b40e705cbc` |
| 3 | Where local sellers would help | `01f1eeb0bb4518e7a69463b98a0ba5c3` |

Each dashboard has its own filter set, not a shared one: d1 purchase month /
customer region / product category; d2 purchase month / seller state / customer
region; d3 customer region / customer state / product category.

**The Databricks web UI cannot be driven by CLI auth.** The OAuth token
authenticates the REST API (200) but the dashboard URL returns `303` to
`login.html` with or without the token; the UI is cookie-session based. A
headless browser therefore cannot log in with CLI auth. The dashboard
screenshots now in `dashboards/screenshots/` were captured by Merna in a real
browser.

### How the rebuilt dashboard data works

The dashboards read a Unity Catalog metric view,
`olist.analytics.delivery_metrics`, whose every measure is a SUM/COUNT/AVG over
`fact_orders`. So each measure decomposes into additive numerator/denominator
pairs. The JSON stores those pairs per cube cell; the page recomputes each KPI
client-side with the metric view's own arithmetic. That is what makes filtering
exact rather than approximate.

Cube grains and sizes: d1 month x region x category (4,385 rows) plus bucket
(13,313) and band (12,668) score cubes; d2 month x seller state x region x area
x outcome (2,560); d3 region x state x category x seller location (2,848) plus a
delivery-day histogram (22,685) so the median stays exact under any filter
(PERCENTILE is the one non-additive measure).

**The build self-checks.** `build_data.py` verifies the cube reproduces all 16
of the metric view's unfiltered `MEASURE()` values to 1e-9 before writing any
file. This caught a real bug: dropping rows with a NULL dimension lost the 775
orders that have no category and skewed every total. NULL is now its own
dimension member.

## Settled facts (stop relitigating these)

- **Next nine routes = 637.** The rounded per-route rows sum to 639; the exact
  total is 637. Confirmed with the team. Closed.
- **Quarantine: 30 rows total**, from `quarantine_summary` (27 geolocation
  points outside Brazil plus 3 `order_payments` rows with `not_defined`).
  Check 5's "3 of 415,201" uses a narrower base that excludes geolocation. Both
  figures are right; the slides say 30.
- **Check 26** (no schema drift) was run read-only against the team workspace on
  2026-12-02 and **passed**: "0 column differences: none". It had no stored
  result in `pipeline_checks` yet, so the trust table records it as added
  Dec 2 and passing by hand.
- The staging gate, `analytics_staging`, DEEP CLONE, `10_rerun_test.sql` and
  `publish_gate.sh` are **gone** from team main. No slide or note mentions them.
- 26 checks, all pass. 59 design document numbers, all match.

## Standing rules agreed with Merna

- **Do not wait for approval.** Standing rule since 2026-12-02: apply each
  requested change, commit, push, deploy both sites, verify live, then show a
  screenshot.
- Back up before editing, and put the backup **outside** `_vercel-olist/`, or
  Vercel publishes it at a public URL. `_vercel-olist/.vercelignore` excludes
  `index.html.bak-*` and `_preview-panel-*.html`.
- Commit only site files. `assets/presentation_script.md` stays untracked.
- Never write to either Databricks workspace. The query runner
  (`scratchpad/dbx.py`) refuses anything that is not SELECT/WITH.
- Aggregates only in the shipped JSON; no raw order rows.
- Report KPI mismatches rather than smoothing them over.
- Never invent a file path. Only link paths that return 200 on team main.

## Gotchas and past bugs (do not reintroduce)

- **`quarto render` with no arguments empties `docs/` first, then fails.** The
  Python-backed posts (charitable-giving) need Jupyter, which is not installed,
  so a full render cleans the output directory and dies at file 1 of 21. This
  destroyed all 377 tracked files in `docs/` once; recovered with
  `git restore docs`. **Use `quarto render projects/olist/index.qmd`**, which
  does not clean. Full render stays broken until `python3 -m pip install jupyter`.
- Every render copies `assets/presentation_script.md` into `docs/assets/`. Leave
  it unstaged; it is confirmed 404 on the live site.
- Quarto strips `<script>` tags outside raw HTML blocks.
- Wildcard `gsap.killTweensOf` kills theater fade-ins.
- Rendering all theater scenes into the DOM at once breaks the viewer.
- IntersectionObserver threshold 0.5 is too conservative; use 0.1.
- Flex containers stretch children to edges; fix with `display: inline-flex`
  plus `text-align: center` on the parent.
- `route_list` returns a literal en dash for "not applicable" margins. The
  dashboard pages render those as `n/a` so no dash reaches the page.
- Spark rejects a SELECT alias in `GROUP BY`; use ordinals (`GROUP BY 1,2,3`).
- Python `urllib` is blocked in the sandbox and `curl` can lose its PATH inside
  a loop. Use `/usr/bin/curl`.
- A hub tooltip used to vanish the instant it opened on mobile: focusing an item
  scrolls the strip, and the scroll handler hid it. It repositions now instead
  of hiding.
- A `@media (max-width: 900px)` block further down the stylesheet silently
  overrode a new mobile rule added higher up. Merge into the existing block.

### Headless browser gotchas

- `chrome-headless-shell --screenshot` always captures the viewport top and
  ignores `scrollIntoView` and `scrollTop`. To shoot something far down a page,
  hide the preceding siblings instead, then fire a `resize` so `fitScene()`
  remeasures.
- `--virtual-time-budget` advances timers but **not CSS transitions**, so
  animated padding and height freeze at their start values.
- GSAP animations get caught mid-flight. Set
  `gsap.globalTimeline.timeScale(60)` then `progress(1)`, and force any inline
  opacity back to 1.
- **A synthetic `element.click()` carries no user activation, so Chrome refuses
  `requestFullscreen`.** Any fullscreen test must drive Chrome over CDP with
  `Input.dispatchMouseEvent`. Node 24 has a global `WebSocket`, so no package is
  needed; the binary is
  `~/Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/...`.
- Headless fullscreen is only 800x544, which trips the `max-width: 900px`
  stacked layout and makes every slide look twice as tall as it really is. Send
  `Emulation.setDeviceMetricsOverride` with 1512x945 first.
- The `impeccable` design hook flags Inter as an overused font on the dashboard
  pages. This is a false positive: Inter is the site's existing body font and
  Merna asked for the site's existing fonts. Left unchanged, not suppressed.

## Deployment

After any change:

1. `quarto render projects/olist/index.qmd` (not a bare `quarto render`)
2. Verify scripts survived: `grep -c "gsap.min.js" docs/projects/olist/index.html`,
   expect at least 1
3. Verify no dashes: `grep -c` for em and en dash on the rendered HTML, expect 0
   (except the 3 known title ones)
4. `git add` the specific files, commit, push
5. For Vercel: `cd _vercel-olist && npx vercel --prod --yes`

GitHub Pages takes roughly 1 to 4 minutes to publish after a push. Vercel is
live within about 15 seconds.

## Working preferences (Merna)

- Often away; wants work carried end to end autonomously, with a short report
  after. Standing instruction is to apply, deploy and verify without waiting.
- Asks before: anything costing money, any write outside a named test schema.
- Wants to be told plainly when something cannot be done, rather than worked
  around.
- Wants mismatches listed, never fudged.
- Numbered multiple-choice questions, with a recommendation marked.
- Likes a screenshot as proof, not a description of one.

## Open loose ends

- Three en dashes remain in the Olist page `<title>` and og/twitter meta.
- Full-site `quarto render` is broken until Jupyter is installed.
- `docs/assets/presentation_script.md` reappears on every render.
- Mobile title wrapping in the deck header is untidy. Merna said to leave it.
- `presentation_script.md` still reads 639 for the next nine routes. The site
  says 637, which is the confirmed figure. The script itself was never updated,
  on purpose: it is not published.
