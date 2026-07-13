# Portfolio Project Structure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restructure the portfolio from a flat set of files into a folder-organized, data-driven site — projects move to `data/projects.json` (rendered by JS with category filter tabs), JS splits into native ES modules, and assets/CSS get dedicated folders — with zero build tooling and no behavior regressions.

**Architecture:** Pure static site, no bundler. `index.html` keeps its markup but sheds hardcoded project cards in favor of two empty containers (`#projects-tabs`, `#projects-grid`) populated at runtime by `js/projects.js`, which fetches `data/projects.json`. Existing inline JS (`script.js`) splits into four single-purpose ES modules imported by `js/main.js`. CSS and images move into `css/` and `assets/img/`.

**Tech Stack:** HTML5, CSS3 (custom properties, no preprocessor), vanilla JavaScript (native ES modules, no bundler/framework), static JSON data file. Local preview via `npx serve` (dev-time only, not a project dependency).

## Global Constraints

- No build step, no bundler, no framework, no new runtime dependencies (per spec: "Build tooling — None").
- `data/projects.json` is the single source of truth for project content; no project data may be hardcoded in `index.html` after this plan completes.
- Category values are restricted to this exact enum: `n8n`, `ghl`, `power-automate`, `coded-automation`, `coded-app`, `ai-engineering`.
- `links.github` / `links.demo` / `links.video` may each be `null`; the renderer must only draw a button for a link that is non-null.
- JS uses native ES modules (`<script type="module">`); local preview therefore requires an HTTP server, not `file://`.
- Existing visual design (colors, typography, layout of hero/nav/footer) must not change — this is a restructure, not a redesign.
- No per-project detail pages or client-side routing (cards + outbound links only).

---

## Task 1: Relocate the profile photo into `assets/img/`

**Files:**
- Create dir: `assets/img/`
- Move: `dp.png` → `assets/img/profile.png`
- Modify: `index.html:51`

**Interfaces:**
- Produces: `assets/img/profile.png` — used by Task 8 (OG/Twitter meta tags) as the interim social-preview image.

- [ ] **Step 1: Create the target directory and move the file with git**

```bash
mkdir -p assets/img
git mv dp.png assets/img/profile.png
```

- [ ] **Step 2: Update the `<img>` reference in `index.html`**

Change line 51 from:
```html
<img src="dp.png" alt="Portrait of John Fritzel Macalisang" class="hero-photo" width="168" height="168">
```
to:
```html
<img src="assets/img/profile.png" alt="Portrait of John Fritzel Macalisang" class="hero-photo" width="168" height="168">
```

- [ ] **Step 3: Verify the file is reachable at its new path**

Run:
```bash
npx --yes serve -l 4173 . &
SERVER_PID=$!
sleep 1
curl -sI http://localhost:4173/assets/img/profile.png | head -n 1
kill $SERVER_PID
```
Expected: `HTTP/1.1 200 OK` (or `HTTP/1.0 200 OK`).

- [ ] **Step 4: Manually confirm the hero photo still renders**

Start `npx --yes serve -l 4173 .`, open `http://localhost:4173/` in a browser, confirm the circular profile photo appears in the hero section exactly as before.

- [ ] **Step 5: Commit**

```bash
git add dp.png assets/img/profile.png index.html
git commit -m "refactor: move profile photo to assets/img/"
```

---

## Task 2: Relocate CSS into `css/`

**Files:**
- Create dir: `css/`
- Move: `styles.css` → `css/styles.css`
- Modify: `index.html:20`

**Interfaces:**
- Produces: `css/styles.css` — referenced by `index.html` for the remainder of the plan.

- [ ] **Step 1: Move the stylesheet with git**

```bash
mkdir -p css
git mv styles.css css/styles.css
```

- [ ] **Step 2: Update the `<link>` reference in `index.html`**

Change line 20 from:
```html
<link rel="stylesheet" href="styles.css">
```
to:
```html
<link rel="stylesheet" href="css/styles.css">
```

- [ ] **Step 3: Verify the stylesheet is reachable and applied**

Run:
```bash
npx --yes serve -l 4173 . &
SERVER_PID=$!
sleep 1
curl -sI http://localhost:4173/css/styles.css | head -n 1
kill $SERVER_PID
```
Expected: `HTTP/1.1 200 OK`.

Then open `http://localhost:4173/` in a browser and confirm the dark theme, fonts, and layout look unchanged (no unstyled flash-of-plain-HTML).

- [ ] **Step 4: Commit**

```bash
git add styles.css css/styles.css index.html
git commit -m "refactor: move stylesheet to css/"
```

---

## Task 3: Split `script.js` into native ES modules

**Files:**
- Create: `js/package.json`
- Create: `js/theme.js`
- Create: `js/reveal.js`
- Create: `js/github.js`
- Create: `js/main.js`
- Delete: `script.js`
- Modify: `index.html:162`

**Interfaces:**
- Produces:
  - `js/theme.js` → `export function initTheme()`
  - `js/reveal.js` → `export function initReveal()`
  - `js/github.js` → `export function initGitHub()`
  - `js/main.js` — entry point, imports and calls the above three (Task 6 will add a fourth import: `initProjects` from `js/projects.js`).

- [ ] **Step 1: Create `js/package.json`**

Node determines whether a plain `.js` file is CommonJS or an ES module by looking for the nearest `package.json` with a `"type"` field, defaulting to CommonJS if none exists anywhere in the tree. Browsers ignore this entirely (that's what `<script type="module">` is for), but Task 5 needs to run these files under Node for its test scripts, so `js/` needs its own marker:

```json
{
  "type": "module"
}
```

This file has no `dependencies`, no `scripts`, and lives inside `js/`, not the repo root — Vercel's zero-config static-site detection inspects the repository root, so this does not turn the deploy into a Node build. It exists purely so Node resolves `js/*.js` as ES modules during local test runs.

- [ ] **Step 2: Create `js/theme.js`**

```js
export function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  themeToggle.addEventListener('click', () => {
    const root = document.documentElement;
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    if (next === 'light') {
      root.dataset.theme = 'light';
    } else {
      delete root.dataset.theme;
    }
    try {
      localStorage.setItem('theme', next);
    } catch (_) { /* private mode: theme lasts for the session only */ }
  });
}
```

- [ ] **Step 2: Create `js/reveal.js`**

```js
export function initReveal() {
  const nav = document.getElementById('nav');
  const updateNav = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  const revealEls = document.querySelectorAll('.reveal');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.15 });
    revealEls.forEach((el) => io.observe(el));
  }
}
```

- [ ] **Step 3: Create `js/github.js`**

```js
export function initGitHub() {
  renderContributions().catch(() => { /* fallback link remains visible */ });
}

async function renderContributions() {
  const section = document.getElementById('github-activity');
  const inner = section.querySelector('.gh-inner');
  const wrap = section.querySelector('.gh-wrap');
  const fallback = section.querySelector('.gh-fallback');
  const res = await fetch('https://github-contributions-api.jogruber.de/v4/johnfritzel?y=last');
  if (!res.ok) throw new Error('contributions API returned ' + res.status);
  const data = await res.json();
  const days = data.contributions;
  if (!Array.isArray(days) || days.length === 0) throw new Error('no contribution data');

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const firstDay = new Date(days[0].date + 'T00:00:00').getDay();
  const cells = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (const day of days) cells.push(day);
  const numWeeks = Math.ceil(cells.length / 7);

  const chart = document.createElement('div');
  chart.className = 'gh-chart';

  const months = document.createElement('div');
  months.className = 'gh-months';
  months.style.gridTemplateColumns = 'repeat(' + numWeeks + ', 11px)';
  const starts = [];
  let prevMonth = -1;
  for (let w = 0; w < numWeeks; w += 1) {
    let month = -1;
    for (let r = 0; r < 7; r += 1) {
      const c = cells[w * 7 + r];
      if (c) { month = new Date(c.date + 'T00:00:00').getMonth(); break; }
    }
    if (month !== -1 && month !== prevMonth) {
      starts.push({ month: month, week: w });
      prevMonth = month;
    }
  }
  starts.forEach((s, i) => {
    const nextWeek = starts[i + 1] ? starts[i + 1].week : numWeeks;
    const span = nextWeek - s.week;
    if (span < 2) return;
    const label = document.createElement('span');
    label.className = 'gh-month';
    label.textContent = MONTHS[s.month];
    label.style.gridColumn = (s.week + 1) + ' / span ' + span;
    months.appendChild(label);
  });

  const daysCol = document.createElement('div');
  daysCol.className = 'gh-days';
  ['', 'Mon', '', 'Wed', '', 'Fri', ''].forEach((text) => {
    const span = document.createElement('span');
    span.textContent = text;
    daysCol.appendChild(span);
  });

  const grid = document.createElement('div');
  grid.className = 'gh-grid';
  let total = 0;
  for (const c of cells) {
    const cell = document.createElement('span');
    if (!c) {
      cell.className = 'gh-cell gh-empty';
    } else {
      total += c.count;
      cell.className = 'gh-cell gh-level-' + c.level;
      cell.title = c.count + ' contribution' + (c.count === 1 ? '' : 's') + ' on ' + c.date;
    }
    grid.appendChild(cell);
  }

  chart.appendChild(months);
  chart.appendChild(daysCol);
  chart.appendChild(grid);

  const legend = document.createElement('div');
  legend.className = 'gh-legend';
  const less = document.createElement('span');
  less.className = 'gh-legend-text';
  less.textContent = 'Less';
  legend.appendChild(less);
  for (let level = 0; level <= 4; level += 1) {
    const swatch = document.createElement('span');
    swatch.className = 'gh-cell gh-level-' + level;
    legend.appendChild(swatch);
  }
  const more = document.createElement('span');
  more.className = 'gh-legend-text';
  more.textContent = 'More';
  legend.appendChild(more);

  document.getElementById('gh-total').textContent =
    total.toLocaleString() + ' contributions in the last year';
  fallback.remove();
  wrap.appendChild(chart);
  inner.appendChild(legend);
}
```

- [ ] **Step 4: Create `js/main.js`**

```js
import { initTheme } from './theme.js';
import { initReveal } from './reveal.js';
import { initGitHub } from './github.js';

initTheme();
initReveal();
initGitHub();
```

Note: module scripts execute after the DOM is parsed (same timing as `defer`), so no `DOMContentLoaded` listener is needed here.

- [ ] **Step 5: Delete the old script and update `index.html`**

```bash
git rm script.js
```

Change `index.html:162` from:
```html
<script src="script.js"></script>
```
to:
```html
<script type="module" src="js/main.js"></script>
```

- [ ] **Step 6: Verify all three behaviors still work**

Run:
```bash
npx --yes serve -l 4173 . &
SERVER_PID=$!
sleep 1
curl -sI http://localhost:4173/js/main.js | head -n 1
kill $SERVER_PID
```
Expected: `HTTP/1.1 200 OK`.

Then start `npx --yes serve -l 4173 .`, open `http://localhost:4173/` in a browser, and manually confirm:
- Clicking the theme toggle switches between dark and light and persists after a reload.
- Scrolling down adds a background/blur to the nav bar; scrolling back to the top removes it.
- Each section fades/slides into view the first time it enters the viewport.
- The GitHub Activity card renders a contribution heatmap with a "Less…More" legend (not the fallback link).
- The browser console shows no errors.

- [ ] **Step 7: Commit**

```bash
git add js/package.json js/theme.js js/reveal.js js/github.js js/main.js script.js index.html
git commit -m "refactor: split script.js into ES modules (theme, reveal, github, main)"
```

---

## Task 4: Create `data/projects.json`

**Files:**
- Create: `data/projects.json`

**Interfaces:**
- Produces: `data/projects.json` — an array of project objects, consumed by `js/projects.js` (Tasks 5–7). Each object has shape:
  ```
  {
    id: string, title: string, category: string, description: string,
    tags: string[], links: { github: string|null, demo: string|null, video: string|null },
    featured: boolean
  }
  ```

- [ ] **Step 1: Create the file with the two existing projects migrated from `index.html`**

The "No-Code / Low-Code Automation" card currently spans two tool categories (n8n and Power Automate). Since a project has exactly one `category`, it's filed under `n8n` (its primary tool) with `Power Automate` kept as a tag — this preserves the existing copy exactly. When distinct n8n-only and Power-Automate-only projects are added later, this entry can be split.

```json
[
  {
    "id": "coded-automation",
    "title": "Coded Automation",
    "category": "coded-automation",
    "description": "Pipelines, scripts, and API integrations built in Python and JavaScript that move data between systems and automate business processes end to end — scheduled jobs, data cleaning, and reporting handled without manual steps.",
    "tags": ["Python", "JavaScript", "SQL"],
    "links": {
      "github": "https://github.com/johnfritzel",
      "demo": null,
      "video": null
    },
    "featured": true
  },
  {
    "id": "nocode-lowcode-automation",
    "title": "No-Code / Low-Code Automation",
    "category": "n8n",
    "description": "Business-process workflows orchestrated in n8n and Power Automate — approvals, notifications, data syncs, and integrations between everyday tools, delivered without custom code and easy for teams to maintain.",
    "tags": ["n8n", "Power Automate", "Power BI"],
    "links": {
      "github": "https://github.com/johnfritzel",
      "demo": null,
      "video": null
    },
    "featured": true
  }
]
```

- [ ] **Step 2: Verify it's valid JSON**

Run:
```bash
node -e "const data = require('./data/projects.json'); console.log(Array.isArray(data) && data.length, data.map(p => p.id));"
```
Expected: `2 [ 'coded-automation', 'nocode-lowcode-automation' ]`

- [ ] **Step 3: Commit**

```bash
git add data/projects.json
git commit -m "feat: extract project data into data/projects.json"
```

---

## Task 5: Implement pure logic in `js/projects.js` (category derivation, filtering, sorting)

**Files:**
- Create: `js/projects.js`

**Interfaces:**
- Consumes: `data/projects.json` shape from Task 4.
- Produces (this task): `deriveCategories(projects)`, `filterProjects(projects, category)`, `sortFeaturedFirst(projects)` — all pure functions, exported from `js/projects.js`. Task 6 adds DOM-rendering functions and `initProjects()` to this same file.

- [ ] **Step 1: Write the failing test**

Create a temporary scratch file `scratch-test-projects-logic.mjs` in the project root (not committed — deleted in Step 4):

```js
import assert from 'node:assert';
import { deriveCategories, filterProjects, sortFeaturedFirst } from './js/projects.js';

const sample = [
  { id: 'a', category: 'n8n', featured: false },
  { id: 'b', category: 'coded-automation', featured: true },
  { id: 'c', category: 'n8n', featured: false },
];

assert.deepStrictEqual(
  deriveCategories(sample),
  [
    { slug: 'n8n', label: 'n8n' },
    { slug: 'coded-automation', label: 'Coded Automation' },
  ]
);

assert.deepStrictEqual(
  filterProjects(sample, 'n8n').map((p) => p.id),
  ['a', 'c']
);
assert.deepStrictEqual(
  filterProjects(sample, 'all').map((p) => p.id),
  ['a', 'b', 'c']
);

const sorted = sortFeaturedFirst(sample);
assert.strictEqual(sorted[0].id, 'b');

console.log('OK');
```

- [ ] **Step 2: Run it to verify it fails**

Run: `node scratch-test-projects-logic.mjs`
Expected: fails with an import/module error (e.g. `Cannot find module './js/projects.js'` or similar) — `js/projects.js` does not exist yet.

- [ ] **Step 3: Create `js/projects.js` with the pure logic**

```js
const CATEGORY_LABELS = {
  'n8n': 'n8n',
  'ghl': 'GHL',
  'power-automate': 'Power Automate',
  'coded-automation': 'Coded Automation',
  'coded-app': 'Coded Apps',
  'ai-engineering': 'AI Engineering',
};

export function deriveCategories(projects) {
  const seen = [];
  for (const project of projects) {
    if (!seen.includes(project.category)) seen.push(project.category);
  }
  return seen.map((slug) => ({ slug, label: CATEGORY_LABELS[slug] || slug }));
}

export function filterProjects(projects, category) {
  if (category === 'all') return projects;
  return projects.filter((p) => p.category === category);
}

export function sortFeaturedFirst(projects) {
  return [...projects].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
}
```

- [ ] **Step 4: Run the test to verify it passes, then delete the scratch file**

Run:
```bash
node scratch-test-projects-logic.mjs
rm scratch-test-projects-logic.mjs
```
Expected: prints `OK`, then the scratch file is removed (it must not be committed).

- [ ] **Step 5: Commit**

```bash
git add js/projects.js
git commit -m "feat: add project category/filter/sort logic"
```

---

## Task 6: Render project cards and filter tabs; wire into the page

**Files:**
- Modify: `js/projects.js` (add rendering + `initProjects()`)
- Modify: `js/main.js`
- Modify: `index.html` (projects section markup)
- Modify: `css/styles.css` (tab styles; remove now-unused rule)

**Interfaces:**
- Consumes: `deriveCategories`, `filterProjects`, `sortFeaturedFirst` from Task 5 (same file).
- Produces: `initProjects()`, exported from `js/projects.js`, called by `js/main.js`. Expects `index.html` to contain elements with ids `projects-tabs`, `projects-grid`, `projects-fallback`.

- [ ] **Step 1: Append rendering functions and `initProjects()` to `js/projects.js`**

Add below the existing pure functions:

```js
export async function initProjects() {
  const grid = document.getElementById('projects-grid');
  const tabsEl = document.getElementById('projects-tabs');
  const fallback = document.getElementById('projects-fallback');
  if (!grid || !tabsEl) return;

  let projects;
  try {
    const res = await fetch('data/projects.json');
    if (!res.ok) throw new Error('projects.json returned ' + res.status);
    projects = await res.json();
    if (!Array.isArray(projects) || projects.length === 0) throw new Error('no project data');
  } catch (err) {
    tabsEl.remove();
    grid.remove();
    if (fallback) fallback.hidden = false;
    return;
  }

  const sorted = sortFeaturedFirst(projects);
  const categories = deriveCategories(sorted);

  renderTabs(tabsEl, categories, (selected) => {
    renderGrid(grid, filterProjects(sorted, selected));
  });
  renderGrid(grid, sorted);
}

function renderTabs(container, categories, onSelect) {
  container.innerHTML = '';
  container.appendChild(createTabButton('all', 'All', true));
  categories.forEach(({ slug, label }) => {
    container.appendChild(createTabButton(slug, label, false));
  });

  container.addEventListener('click', (event) => {
    const button = event.target.closest('.projects-tab');
    if (!button) return;
    container.querySelectorAll('.projects-tab').forEach((btn) => {
      btn.classList.toggle('active', btn === button);
    });
    onSelect(button.dataset.category);
  });
}

function createTabButton(category, label, active) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'projects-tab' + (active ? ' active' : '');
  button.dataset.category = category;
  button.textContent = label;
  return button;
}

function renderGrid(container, projects) {
  container.innerHTML = '';
  projects.forEach((project) => container.appendChild(createProjectCard(project)));
}

function createProjectCard(project) {
  const article = document.createElement('article');
  article.className = 'project-card';
  article.dataset.category = project.category;

  const title = document.createElement('h3');
  title.className = 'project-title';
  title.textContent = project.title;

  const desc = document.createElement('p');
  desc.className = 'project-desc';
  desc.textContent = project.description;

  const tags = document.createElement('ul');
  tags.className = 'project-tags';
  project.tags.forEach((tag) => {
    const li = document.createElement('li');
    li.textContent = tag;
    tags.appendChild(li);
  });

  article.appendChild(title);
  article.appendChild(desc);
  article.appendChild(tags);

  const linkEntries = [
    ['github', 'View on GitHub →'],
    ['demo', 'View live demo →'],
    ['video', 'Watch video →'],
  ];
  linkEntries.forEach(([key, label]) => {
    const url = project.links && project.links[key];
    if (!url) return;
    const a = document.createElement('a');
    a.className = 'project-link';
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = label;
    article.appendChild(a);
  });

  return article;
}
```

- [ ] **Step 2: Wire `initProjects` into `js/main.js`**

Replace the full contents of `js/main.js` with:

```js
import { initTheme } from './theme.js';
import { initReveal } from './reveal.js';
import { initGitHub } from './github.js';
import { initProjects } from './projects.js';

initTheme();
initReveal();
initGitHub();
initProjects();
```

- [ ] **Step 3: Replace the hardcoded projects section in `index.html`**

Replace the entire `<section class="section" id="projects">...</section>` block (currently lines 113–139) with:

```html
<section class="section" id="projects">
  <div class="section-inner reveal">
    <h2 class="section-heading">Projects</h2>
    <div class="projects-tabs" id="projects-tabs" role="tablist" aria-label="Filter projects by category"></div>
    <div class="projects-grid" id="projects-grid"></div>
    <a class="gh-fallback" id="projects-fallback" href="https://github.com/johnfritzel" target="_blank" rel="noopener" hidden>View my work on GitHub →</a>
  </div>
</section>
```

- [ ] **Step 4: Add tab styles to `css/styles.css`**

Insert immediately before the `/* ---------- Projects ---------- */` comment:

```css
/* ---------- Projects tabs ---------- */
.projects-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 24px;
}

.projects-tab {
  font-family: inherit;
  font-size: 0.85rem;
  padding: 8px 16px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: none;
  color: var(--text-muted);
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.projects-tab:hover { border-color: var(--text-muted); color: var(--text); }

.projects-tab.active {
  background: var(--accent);
  color: var(--accent-contrast);
  border-color: var(--accent);
}
```

- [ ] **Step 5: Verify in a browser**

Start `npx --yes serve -l 4173 .`, open `http://localhost:4173/`, scroll to Projects, and confirm:
- An "All" tab plus one tab per distinct category in `data/projects.json` (currently: All, Coded Automation, n8n) render above the grid.
- Both project cards render with title, description, tags, and a "View on GitHub →" link.
- Clicking the "n8n" tab shows only the "No-Code / Low-Code Automation" card; clicking "All" shows both.
- The active tab is visually highlighted (inverted background).
- No console errors.

- [ ] **Step 6: Commit**

```bash
git add js/projects.js js/main.js index.html css/styles.css
git commit -m "feat: render projects from JSON with category filter tabs"
```

---

## Task 7: Add graceful fallback when `projects.json` fails to load

**Files:**
- Test: manual (temporary path break, described below)

**Interfaces:**
- Consumes: the `try/catch` in `initProjects()` from Task 6 (already implements the fallback logic — this task verifies it).

- [ ] **Step 1: Temporarily break the fetch path to force the failure branch**

In `js/projects.js`, temporarily change:
```js
const res = await fetch('data/projects.json');
```
to:
```js
const res = await fetch('data/does-not-exist.json');
```

- [ ] **Step 2: Verify the fallback renders**

Start `npx --yes serve -l 4173 .`, open `http://localhost:4173/`, scroll to Projects, and confirm:
- No tabs and no cards are shown.
- The link "View my work on GitHub →" is visible and points to `https://github.com/johnfritzel`.
- No uncaught error appears in the console (the `catch` block should handle it silently, matching the existing GitHub-activity fallback pattern).

- [ ] **Step 3: Revert the temporary change**

Change `js/projects.js` back to:
```js
const res = await fetch('data/projects.json');
```

- [ ] **Step 4: Confirm normal rendering is restored**

Reload `http://localhost:4173/` and confirm tabs and cards render again as in Task 6 Step 5.

- [ ] **Step 5: Commit**

Since Steps 1–3 net to no diff, only commit if `git status` shows a change (it shouldn't — this task is a verification pass, no commit needed unless `git diff js/projects.js` is non-empty, in which case re-apply Step 3 exactly).

---

## Task 8: Add favicon and social preview meta tags

**Files:**
- Create: `assets/favicon.svg`
- Modify: `index.html` (`<head>`)

**Interfaces:**
- Consumes: `assets/img/profile.png` from Task 1 (used as the interim `og:image`/`twitter:image`).

- [ ] **Step 1: Create `assets/favicon.svg`**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="6" fill="#0a0a0a"/>
  <text x="16" y="22" font-family="Arial, sans-serif" font-size="16" font-weight="600" fill="#f5f5f5" text-anchor="middle">JM</text>
</svg>
```

- [ ] **Step 2: Add favicon and social meta tags to `index.html`**

Insert immediately after line 7 (`<meta name="description" ...>`):

```html
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
  <meta property="og:type" content="website">
  <meta property="og:title" content="John Fritzel Macalisang — Systems and Solutions Developer">
  <meta property="og:description" content="Portfolio of John Fritzel Macalisang, Systems and Solutions Developer. Python, SQL, JavaScript, n8n, Power Automate, Power BI.">
  <meta property="og:image" content="assets/img/profile.png">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="John Fritzel Macalisang — Systems and Solutions Developer">
  <meta name="twitter:description" content="Portfolio of John Fritzel Macalisang, Systems and Solutions Developer. Python, SQL, JavaScript, n8n, Power Automate, Power BI.">
  <meta name="twitter:image" content="assets/img/profile.png">
```

Note: `profile.png` is a square portrait, so `twitter:card` is `summary` (not `summary_large_image`, which expects a wide banner). A dedicated wide OG banner can replace this later — call this out in the README (Task 10).

- [ ] **Step 3: Verify the favicon loads and tags are present**

Run:
```bash
npx --yes serve -l 4173 . &
SERVER_PID=$!
sleep 1
curl -sI http://localhost:4173/assets/favicon.svg | head -n 1
curl -s http://localhost:4173/index.html | grep -c "og:title"
kill $SERVER_PID
```
Expected: `HTTP/1.1 200 OK`, then `1`.

Then open `http://localhost:4173/` in a browser and confirm the "JM" monogram appears in the browser tab.

- [ ] **Step 4: Commit**

```bash
git add assets/favicon.svg index.html
git commit -m "feat: add favicon and social preview meta tags"
```

---

## Task 9: Add `robots.txt`

**Files:**
- Create: `robots.txt`

- [ ] **Step 1: Create the file**

```
User-agent: *
Allow: /
```

- [ ] **Step 2: Verify it's reachable**

Run:
```bash
npx --yes serve -l 4173 . &
SERVER_PID=$!
sleep 1
curl -s http://localhost:4173/robots.txt
kill $SERVER_PID
```
Expected: prints the two lines above.

- [ ] **Step 3: Commit**

```bash
git add robots.txt
git commit -m "chore: add robots.txt"
```

---

## Task 10: Write `README.md`

**Files:**
- Create: `README.md`

**Interfaces:**
- Consumes: the final `data/projects.json` schema from Task 4, the local-preview command used throughout this plan.

- [ ] **Step 1: Create the file**

```markdown
# Portfolio — John Fritzel Macalisang

Personal portfolio site: a static, dependency-free showcase of automation and
coded projects. No build step — deploys as-is to Vercel.

## Run locally

ES modules require the page to be served over HTTP (not opened as a `file://`
double-click). From the project root:

​```bash
npx --yes serve -l 4173 .
​```

Then open `http://localhost:4173/`.

## Add a project

Every project on the site comes from `data/projects.json` — a plain array.
To add one, append an object with this shape:

​```json
{
  "id": "unique-slug",
  "title": "Project Name",
  "category": "n8n",
  "description": "One or two sentences a recruiter can skim in five seconds.",
  "tags": ["Tool", "Tool"],
  "links": {
    "github": "https://github.com/...",
    "demo": null,
    "video": null
  },
  "featured": false
}
​```

- `category` must be one of: `n8n`, `ghl`, `power-automate`, `coded-automation`,
  `coded-app`, `ai-engineering`. A new category automatically gets its own filter
  tab on the Projects section — no code changes needed.
- Any of `links.github` / `links.demo` / `links.video` can be `null`; the card
  only shows a button for links that are set.
- Set `featured: true` to pin a project ahead of the rest.

No HTML editing is required to add a project.

## Deploy

Push to `main` — Vercel deploys the repository root as a static site with no
build command.

## Notes

- `assets/img/profile.png` currently doubles as the social-preview image
  (`og:image` / `twitter:image`) in `index.html`. Swap in a dedicated wide
  banner image later if you want a richer link-preview card.
​```

- [ ] **Step 2: Verify it renders sensibly**

Run:
```bash
node -e "console.log(require('fs').readFileSync('README.md', 'utf8').length > 0)"
```
Expected: `true`.

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: add README with local-run and add-a-project instructions"
```

---

## Task 11: Move development tooling out of the repository

**Files:**
- Move: `venv/` → `../portfolio-tools/venv/`
- Move: `dp-original.png` → `../portfolio-tools/dp-original.png`
- Modify: `.gitignore`

**Interfaces:** none (filesystem-only; both paths are gitignored and untracked today).

- [ ] **Step 1: Create the sibling tools directory and move both paths**

```bash
mkdir -p ../portfolio-tools
mv venv ../portfolio-tools/venv
mv dp-original.png ../portfolio-tools/dp-original.png
```

- [ ] **Step 2: Remove the now-irrelevant lines from `.gitignore`**

Change `.gitignore` from:
```
venv/
.vercel
dp-original.png
```
to:
```
.vercel
```

- [ ] **Step 3: Verify the repo root is clean**

Run:
```bash
ls venv dp-original.png 2>&1
```
Expected: `No such file or directory` for both (exact wording varies by shell, but both must be absent from the repo root). Then:
```bash
ls ../portfolio-tools
```
Expected: `dp-original.png` and `venv` both listed.

- [ ] **Step 4: Confirm the site still runs with no dependency on the moved venv**

Run:
```bash
npx --yes serve -l 4173 . &
SERVER_PID=$!
sleep 1
curl -sI http://localhost:4173/index.html | head -n 1
kill $SERVER_PID
```
Expected: `HTTP/1.1 200 OK` (confirms nothing in the site depended on `venv/` at the old path).

- [ ] **Step 5: Commit**

```bash
git add .gitignore
git commit -m "chore: move image-processing venv and photo backup out of the repo"
```

---

## Task 12: Full end-to-end verification pass

**Files:** none (verification only).

- [ ] **Step 1: Start a clean local server**

```bash
npx --yes serve -l 4173 .
```

- [ ] **Step 2: Walk every feature in a browser at `http://localhost:4173/`**

Confirm each of the following, checking off as verified:
- [ ] Page loads with no console errors.
- [ ] Theme toggle switches dark ↔ light and the choice survives a page reload.
- [ ] Nav bar gains a background/blur once scrolled past the top and loses it back at the top.
- [ ] Hero, Tools, GitHub Activity, and Projects sections each fade/slide into view on first scroll into the viewport.
- [ ] Hero profile photo renders (from `assets/img/profile.png`).
- [ ] GitHub Activity card renders the contribution heatmap with month/day labels and a "Less…More" legend.
- [ ] Projects section shows an "All" tab plus one tab per category present in `data/projects.json`, and both existing project cards render with working "View on GitHub →" links (`target="_blank"`, `rel="noopener"`).
- [ ] Clicking a category tab filters the grid to just that category; clicking "All" restores every card.
- [ ] Browser tab shows the "JM" favicon.
- [ ] `view-source:http://localhost:4173/` shows the `og:title`/`og:image`/`twitter:*` meta tags in `<head>`.

- [ ] **Step 3: Confirm no stray files remain at the repo root**

Run:
```bash
git status --short
ls
```
Expected: `git status --short` shows no unexpected untracked files; `ls` shows only `index.html`, `assets/`, `css/`, `js/`, `data/`, `docs/`, `README.md`, `robots.txt`, `.gitignore` (plus `.git/`).

- [ ] **Step 4: No commit needed**

This task only verifies prior work. If any check in Step 2 or Step 3 fails, fix it as part of the task whose deliverable it belongs to (do not patch here), then re-run this task's checklist.
