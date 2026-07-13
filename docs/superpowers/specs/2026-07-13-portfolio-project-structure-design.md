# Portfolio Project Structure — Design

**Date:** 2026-07-13
**Status:** Approved (design), pending implementation plan
**Author:** John Fritzel Macalisang (with Claude)

## Purpose

Establish a clean, scalable file structure for the portfolio **before** the project
list grows. The site's primary job is to win job applications: recruiters skim, then
click out. The thing that grows over time is the **projects** — across six types:
n8n, GoHighLevel (GHL), Power Automate, coded automations, coded applications, and
AI engineering.

The structure's goal is therefore twofold:
1. Make **adding a project** fast and consistent (no hand-written HTML per project).
2. Keep the site easy for a recruiter to scan and filter by relevance.

## Constraints & Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Build tooling | **None** — zero dependencies, no build step | Instant Vercel deploys; honest, low-maintenance stack. Site is served exactly as it sits in the repo. |
| Project data | **Data-driven** — projects live in `data/projects.json`, rendered by JS | "Add a project" = append one JSON object. Eliminates per-card HTML editing and inconsistency. |
| Project depth | **Cards + outbound links** (GitHub / demo / video) | Recruiters skim then click out. Simplest data model, no client-side routing. |
| Layout | **One filterable grid** with category tabs | Recruiter jumps to the category relevant to their role. Scales to many projects. |
| JS organization | **Native ES modules** (`<script type="module">`), one file per concern | Modularizes without a bundler. Requires HTTP for local preview (Vercel serves HTTP in prod). |
| CSS organization | **Single `css/styles.css`**, kept sectioned | 10 KB, already well-sectioned. Splitting adds sequential requests for no gain at this size. Revisit above ~30 KB. |

**Explicitly rejected (YAGNI):** `src/`↔`dist/` split, a component framework, a
static-site generator, per-project detail pages/routing, CSS partials. These add
ceremony without payoff for a ~25 KB hand-written site.

## Directory Structure

```
portfolio/
├── index.html                 # Page structure only; no project data baked in
├── assets/
│   ├── img/
│   │   ├── profile.png         # Renamed from dp.png (descriptive filename)
│   │   └── projects/           # Optional per-project thumbnails, added as needed
│   ├── favicon.svg
│   └── og-image.png            # Social preview when the link is shared
├── css/
│   └── styles.css              # Single entry, sectioned
├── js/
│   ├── main.js                 # Entry point (<script type="module">)
│   ├── theme.js                # Theme toggle + localStorage
│   ├── reveal.js               # Nav-scroll state + scroll reveal (IntersectionObserver)
│   ├── github.js               # GitHub contributions graph
│   └── projects.js             # Load projects.json, render grid, filter tabs
├── data/
│   └── projects.json           # Single source of truth for every project
├── docs/                       # Specs & plans (unchanged)
├── README.md
├── robots.txt
└── .gitignore
```

**Notes:**
- Shallow on purpose — one folder per concern, no deep nesting.
- The inline theme-flash-prevention script stays inline in `<head>` (must run before
  paint — correct as-is).
- `venv/` (Python image-processing env) and `dp-original.png` are development tools,
  not part of the site. They should be moved out of the project root into a separate
  scratch location so the repo is purely "the website." Remain gitignored regardless.

## Data Model — `data/projects.json`

A flat array of project objects:

```json
[
  {
    "id": "invoice-automation-n8n",
    "title": "Invoice Processing Automation",
    "category": "n8n",
    "description": "Automated invoice intake, validation, and ERP sync — replaced a 3-step manual process with a single triggered workflow.",
    "tags": ["n8n", "Webhooks", "REST API"],
    "links": {
      "github": "https://github.com/johnfritzel/...",
      "demo": null,
      "video": null
    },
    "featured": true
  }
]
```

| Field | Type | Notes |
|-------|------|-------|
| `id` | string | Unique slug. Stable identifier. |
| `title` | string | Project name shown on the card. |
| `category` | enum | One of: `n8n`, `ghl`, `power-automate`, `coded-automation`, `coded-app`, `ai-engineering`. Drives the filter tab **and** the card's category tag. |
| `description` | string | Short scannable summary. |
| `tags` | string[] | Tech/tool chips, like the current cards. |
| `links` | object | Keys `github` / `demo` / `video`; any may be `null`. Renderer only draws buttons that exist (GHL / Power Automate work may have no public repo). |
| `featured` | boolean | Optional. Pins strongest projects to the front. |

- **No `image` field initially** — cards stay text-first, matching the current design.
  `assets/img/projects/` exists so thumbnails can be added later without restructuring.
- **Category labels** (display text like "AI Engineering") are defined **once** in
  `projects.js`, mapping the enum slug → human label. Not duplicated in data.

## Rendering & Behavior — `js/projects.js`

1. On load, `fetch('data/projects.json')`.
2. Derive the filter-tab list from the distinct `category` values present in the data,
   plus an "All" tab. **A new category in the JSON automatically produces a tab** — no
   code change required.
3. Render every project into the grid, each card carrying a `data-category` attribute.
4. Clicking a tab toggles a CSS class on the grid/cards to show/hide by category —
   **pure CSS filtering, no re-render, no dependency.**
5. An empty category simply produces no tab.
6. `featured: true` projects sort ahead of the rest (within the current view).

**Failure mode:** if the fetch fails (e.g. page opened via `file://` with no server),
render a static fallback link ("View my work on GitHub →"). This mirrors the existing
GitHub-activity graph's graceful-degradation pattern.

## JS Modularization — `js/`

`script.js` currently does four unrelated jobs in one file. Split by concern using
native ES modules (no bundler):

```
index.html  →  <script type="module" src="js/main.js"></script>

js/main.js        # imports the initializers below and calls each on DOMContentLoaded
js/theme.js       # export initTheme()     — toggle + localStorage persistence
js/reveal.js      # export initReveal()    — nav scroll state + IntersectionObserver reveal
js/github.js      # export initGitHub()    — contributions graph (moved verbatim)
js/projects.js    # export initProjects()  — fetch JSON, render grid, wire filter tabs
```

Each module has one job and one export, understandable in isolation.

**Trade-off:** ES modules require the page to be served over `http://`, not opened as a
`file://` double-click.
- **Production:** Vercel serves over HTTP — fine.
- **Local preview:** run any static server (`npx serve`, VS Code Live Server, etc.).
- This tradeoff was accepted in favor of the cleaner module split.

## Supporting Files

- **`README.md`** — what the project is, **how to add a project** (the JSON recipe),
  how to run locally (static server note), how it deploys (Vercel).
- **SEO / social `<head>` tags** — favicon, Open Graph + Twitter card tags referencing
  `assets/og-image.png`, so a pasted link renders a preview card. High value for a
  link recruiters will share.
- **`robots.txt`** — allow-all, standard hygiene.

## Migration Notes (from current state)

The current site is a working, well-built flat static site. This is a **restructure**,
not a rewrite — behavior and visual design are preserved:

- `dp.png` → `assets/img/profile.png` (update `index.html` reference).
- `styles.css` → `css/styles.css` (update `<link>` reference).
- `script.js` → split into `js/*.js` modules (logic preserved, reorganized).
- Project cards currently hard-coded in `index.html` → moved into `data/projects.json`;
  the two existing projects become the first two JSON entries. The `#projects` section
  in HTML becomes an empty grid container + filter-tab container that JS populates.
- The GitHub-activity section and its fallback pattern are preserved.

## Success Criteria

- Adding a new project requires editing **only** `data/projects.json`.
- A new category slug in the data automatically yields a working filter tab.
- The rendered site is visually and behaviorally equivalent to the current one for the
  two existing projects (plus the new filter UI).
- The site deploys to Vercel with no build step and no dependencies.
- Opening the deployed URL works; local preview works via a static server.

## Out of Scope

- Per-project detail pages / client-side routing.
- Any framework, bundler, or static-site generator.
- Content beyond projects (blog, case studies).
- Redesign of the existing visual language (colors, typography, layout of hero/nav/footer).
