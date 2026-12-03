# CODEMAP.md

built-at: 03c1545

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

`projects/olist/index.qmd` is 2,714 lines and holds four separate widgets. Line
numbers below are for the **`_vercel-olist/index.html`** twin, which is within a
few lines of the `.qmd`.

| Region | Approx. line | What |
|---|---|---|
| `:root` / theme CSS | 1-700 | Page-local styles |
| `.ol-notes` pill CSS | 696-735 | Story note pill, reused by the slide deck |
| `.ol-viewer:fullscreen` rules | 605-640 | Extended to `.od-viewer` for deck notes |
| Project hub nav | 899-960 | `oh-` prefix, groups: The story, Dashboard, Pipeline (SQL), Documentation, Team |
| Story viewer markup | 1427-1470 | `ol-` prefix, `#ol-stage`, `#ol-notes` |
| `var panels = [...]` | 1574-1640 | **30 story panels**, each `{webp, mp4, section, alt, note}` |
| Story `goTo(n)` | 1760 | Commits behind a 200ms fade. Space scripted clicks wider than that. |
| Deck markup | 1872-1900 | `od-` prefix, `#od-stage`, `#od-counter` |
| `var SLIDES = [...]` | 2251+ | **13 slides**, each `{title, note, html(), play()}` |
| Deck `render(n)` / `goTo(n)` | 2697 / 2707 | |
| Deck key handler | 2762 | `window.olKeys.register({el, isFull, onKey})` |
| Technical deep dive | 1854+ | `#ol-blog` |

### Editing both copies at once

`_vercel-olist/index.html` and `projects/olist/index.qmd` are near-identical.
Differences are only Quarto normalisation: `viewBox` to `viewbox`, `disabled` to
`disabled=""`, and an added `anchored` class on headings. **Anchor scripted
edits on strings common to both**, for example
`<span class="oh-label">Live Databricks dashboard</span></a>` or
`counterEl.textContent = (n + 1) + ' / ' + SLIDES.length;`.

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
| `shoot*.sh` | Headless screenshots of panels, slides and dashboards. |

## Where to look first

| Task | Open |
|---|---|
| Change story panel text | `panels` array, both copies |
| Change slide text or notes | `SLIDES` array, both copies |
| Change dashboard numbers | rerun `build_data.py`, then `verify_kpis.py` |
| Change dashboard layout or charts | `dashboards/dashboard-N.html` |
| Change dashboard styling | `dashboards/dash.css` |
| Add a Project hub link | hub nav near line 899, both copies |
| Site-wide colour or type | `styles.css` `:root` |
