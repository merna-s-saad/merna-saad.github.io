# CONTEXT.md

updated-at: 03c1545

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

## Tech stack

- Quarto 1.9.38, `output-dir: docs`
- GSAP 3.12.5 from Cloudflare CDN for the story theaters
- Vega-Lite 5.16.3 + Vega 5.25 + vega-embed 6.22 from jsDelivr, for the rebuilt
  dashboards only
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

Group: Merna, AJ, Ruby. The analysis lives in a separate repo
(`MSBA_classes/MGTA_457`) with its own CONTEXT.md; this repo holds the public
presentation of it.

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
- A Project hub nav (`oh-` prefix) pinned at any scroll position
- A technical deep dive blog section
- As of 2026-12-02, three rebuilt dashboard pages under `dashboards/`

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
6. `goTo(n)` in the story viewer commits behind a 200ms fade
   (`index.html:1778`). Any script that drives the Next button must space clicks
   wider than 200ms or every click acts on the same stale index.

### Speech bubbles and characters

`.gs-bubble`: cream `#faf6ef` with subtle gradient, 1px border at 15% navy,
navy text, Kalam, 1.5rem desktop, rotated -1.5deg, no tail, soft shadow.

Both persona SVGs (`persona-guide`, `persona-analyst`) face right. Put the
character on the LEFT, bubble on the RIGHT. `.gs-char-scene` uses
`display: inline-flex` plus `text-align: center` on the parent so the pair
centres as a tight unit. Character 320px wide, max-height 480px, gap 2rem.

## Session of 2026-12-02: what changed

Four pieces of work, all live on both sites.

### 1. Story panel notes (commit f49abcb)

Replaced all 30 `note:` strings in the `panels` array with the "Say out loud"
text from `assets/presentation_script.md`, Storyboard section, matched by panel
number. Dropped bold labels, `(key)` markers, parenthetical stage directions
(panels 18-21) and the "Hand to Ruby" handoff on panel 30.

### 2. Slide speaker notes (commit a683b3f)

Added a `note:` field to each of the 13 `SLIDES` entries from Part 3 of the
script. Slide 4 has no quote of its own ("same words as section 2.1"), so its
line comes from the four-traps quote in section 2.1.

The notes pill **reuses the story viewer's own `.ol-notes` and `.ol-ctrl-btn`
classes** rather than a copy, so the styling cannot drift. Added `#od-notes`,
`#od-notes-text`, `#od-notes-close`, `#od-notes-toggle`, the N key, and extended
the existing `.ol-viewer:fullscreen` rules to `.od-viewer`.

### 3. Rebuilt Databricks dashboards (commit 03c1545)

Three interactive pages rebuilt from the exported AI/BI dashboard definitions:

- `_vercel-olist/dashboards/dashboard-{1,2,3}.html`
- shared `dash.css` and `dash.js`
- data in `dashboards/data/d{1,2,3}.json`
- mirrored to `projects/olist/dashboards/` and `docs/projects/olist/dashboards/`

**How the data works.** The dashboards read a Unity Catalog metric view,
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

### 4. Known numeric discrepancy (open)

The "next nine routes combined" excess is **639** in live data (ranks 2-10:
167+84+76+64+58+53+49+48+40), but `presentation_script.md` slide 6 and the
storyboard say **637**. The dashboards are self-consistent; the deck number is
stale. The claim still holds, since 678 > 639. **Not yet corrected in the
script.**

## Databricks

Two CLI profiles in `~/.databrickscfg`:

- **`mine`** host `dbc-6c354b11-411a`, Merna's own workspace. Has all 35
  `olist.analytics` objects and matches AJ's. SQL warehouse
  `2f1599e0de4b6e1c`, Serverless Starter, 2X-Small, auto-stop 10 min, normally
  STOPPED. Submitting a statement auto-starts it, which costs money.
- **`chord`** host `dbc-958dee0f-3eb8`, AJ's workspace / the course one. Holds
  the published dashboards the site links to.

Only dashboard 1 has a "(Merna edit)" copy in `chord`
(`01f1ebb303b61f57b2dfab909175da7b`). Dashboards 2 and 3 exist only as base
copies. Dashboard ids in `chord`: d2 `01f1e841a0fb1eb5b5b4ef160b04ca7b`,
d3 `01f1e841a25210c9b6e19cf1678edf65`.

Each dashboard has its own filter set, not a shared one: d1 purchase month /
customer region / product category; d2 purchase month / seller state / customer
region; d3 customer region / customer state / product category.

**The Databricks web UI cannot be driven by CLI auth.** The OAuth token
authenticates the REST API (200) but the dashboard URL returns `303` to
`login.html` with or without the token; the UI is cookie-session based. A
headless browser therefore cannot log in with CLI auth. Screenshots have to come
from a real browser session.

## Standing rules agreed this session

- Back up before editing, and put the backup **outside** `_vercel-olist/`, or
  Vercel publishes it at a public URL. `_vercel-olist/.vercelignore` now excludes
  `index.html.bak-*` and `_preview-panel-*.html`.
- Commit only site files. `assets/presentation_script.md` stays untracked.
- Never write to either Databricks workspace. The query runner
  (`scratchpad/dbx.py`) refuses anything that is not SELECT/WITH.
- Aggregates only in the shipped JSON; no raw order rows.
- Report KPI mismatches rather than smoothing them over.

## Gotchas and past bugs (do not reintroduce)

- **`quarto render` with no arguments empties `docs/` first, then fails.** The
  Python-backed posts (charitable-giving) need Jupyter, which is not installed,
  so a full render cleans the output directory and dies at file 1 of 21. This
  destroyed all 377 tracked files in `docs/` once this session; recovered with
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
- `chrome-headless-shell --screenshot` always captures the viewport top and
  ignores `scrollIntoView`. To shoot something far down a page, hide the
  preceding siblings instead. Doing so collapses `fitScene()` in the slide deck,
  so the slide art goes blank in those shots; that is a capture artifact, not a
  page bug (verified against a pre-change control).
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

GitHub Pages takes roughly 1 to 3 minutes to publish after a push.

## Working preferences (Merna)

- Often away; wants work carried end to end autonomously, with a short report
  after. Has said "keep going without waiting for me" repeatedly.
- Asks before: anything costing money, any write outside a named test schema,
  any push. Approval is per task, not standing.
- Wants to be told plainly when something cannot be done, rather than worked
  around.
- Wants mismatches listed, never fudged.
- Numbered multiple-choice questions, with a recommendation marked.

## Open loose ends

- `presentation_script.md` says 637 for the next nine routes; live data says 639.
- Three en dashes remain in the Olist page `<title>` and og/twitter meta.
- Full-site `quarto render` is broken until Jupyter is installed.
- Databricks dashboard screenshots: Merna is capturing them via Claude in Chrome
  to `~/Downloads/olist{1,2,3}_part*.png`. Integration code is written
  (`scratchpad/add_screenshots.py`) and the pages already reserve a
  `<div id="d-shots">` slot plus a "View original Databricks dashboard" section.
- `docs/assets/presentation_script.md` reappears on every render.
