# Projects Scaling Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep the homepage a compact curated grid of featured projects and move the full catalog to a new `/projects` archive grouped by topic, so the site stays clean as projects grow to 15+.

**Architecture:** Remove client-side filter tabs entirely. `ProjectGrid` becomes a pure presentational server component reused in two places: the homepage renders it with `featured` projects, and a new `/projects` page renders a `ProjectSections` component that groups every project by topic. All rendering is server-side and static.

**Tech Stack:** Next.js 15 (App Router), React 19, TypeScript, MDX project content via gray-matter. No test runner in the repo; verification is `npm run build` + dev-server behavioral checks, plus a `npx tsx` assertion for the pure grouping helper.

## Global Constraints

- No em-dashes ("—") in any site copy (existing project rule).
- Follow existing component/CSS conventions; reuse `.section`, `.section-inner`, `.section-heading`, `.projects-grid`, and existing CSS variables (`--text`, `--text-muted`, `--accent`, `--accent-contrast`, `--border`, `--bg-elevated`).
- Every route must still pre-render statically (`npm run build` succeeds with no runtime errors).
- Nav (`components/Nav.tsx`) is unchanged: "Projects" keeps pointing at `/#projects`.
- Nav and Footer are rendered by `app/layout.tsx` around `children`, so page components only render their own `<main>` content.

---

### Task 1: Add canonical ordering + `groupByCategory` helper

**Files:**
- Modify: `lib/categories.ts`

**Interfaces:**
- Consumes: `CATEGORY_LABELS`, `labelFor` (already in the file).
- Produces: `groupByCategory<T extends { category: string }>(projects: T[]): { slug: string; label: string; projects: T[] }[]` — returns known categories first in `CATEGORY_LABELS` key order (skipping empty ones), then any unknown categories in first-seen order (never dropped). Preserves the input order of projects within each group.

- [ ] **Step 1: Add the `groupByCategory` function**

Append this to `lib/categories.ts` (keep the existing `CATEGORY_LABELS`, `labelFor`, `Category`, and `deriveCategories` for now — `deriveCategories` is removed in Task 2 where its consumer goes away):

```ts
export interface CategoryGroup<T> {
  slug: string;
  label: string;
  projects: T[];
}

export function groupByCategory<T extends { category: string }>(
  projects: T[],
): CategoryGroup<T>[] {
  const knownOrder = Object.keys(CATEGORY_LABELS);
  const groups = new Map<string, T[]>();

  for (const project of projects) {
    const list = groups.get(project.category);
    if (list) list.push(project);
    else groups.set(project.category, [project]);
  }

  const orderedSlugs = [
    ...knownOrder.filter((slug) => groups.has(slug)),
    ...[...groups.keys()].filter((slug) => !knownOrder.includes(slug)),
  ];

  return orderedSlugs.map((slug) => ({
    slug,
    label: labelFor(slug),
    projects: groups.get(slug)!,
  }));
}
```

- [ ] **Step 2: Verify types compile**

Run: `npx tsc --noEmit`
Expected: no output (exit 0), no errors.

- [ ] **Step 3: Verify grouping behavior with an executable assertion**

Run:
```bash
npx tsx -e "import('./lib/categories.ts').then(m => { const g = m.groupByCategory([{category:'ai-engineering'},{category:'n8n'},{category:'n8n'},{category:'brand-new'}]); console.log(JSON.stringify(g.map(x => [x.slug, x.projects.length]))); })"
```
Expected output exactly:
```
[["n8n",2],["ai-engineering",1],["brand-new",1]]
```
This confirms: grouping works, known categories come in canonical order (`n8n` before `ai-engineering`), and an unknown category (`brand-new`) is appended rather than dropped.

- [ ] **Step 4: Commit**

```bash
git add lib/categories.ts
git commit -m "feat: add groupByCategory helper with canonical topic ordering"
```

---

### Task 2: Make `ProjectGrid` a presentational server component; remove filtering

**Files:**
- Modify: `components/ProjectGrid.tsx` (full rewrite)
- Modify: `lib/categories.ts` (remove now-unused `deriveCategories` + `Category`)
- Modify: `lib/types.ts` (remove now-unused `filterProjects`)
- Modify: `lib/projects.ts` (drop `filterProjects` from the re-export)

**Interfaces:**
- Consumes: `Project` type, `ProjectCard` component.
- Produces: `ProjectGrid({ projects }: { projects: Project[] })` — renders a `.projects-grid` of `ProjectCard`s. No client state, no tabs.

- [ ] **Step 1: Rewrite `components/ProjectGrid.tsx`**

Replace the entire file with:

```tsx
import type { Project } from '@/lib/types';
import ProjectCard from './ProjectCard';

export default function ProjectGrid({ projects }: { projects: Project[] }) {
  return (
    <div className="projects-grid">
      {projects.map((project) => (
        <ProjectCard key={project.slug} project={project} />
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Remove the dead `deriveCategories` and `Category` from `lib/categories.ts`**

Delete these two blocks (the `Category` interface and the `deriveCategories` function). Keep `CATEGORY_LABELS`, `labelFor`, `CategoryGroup`, and `groupByCategory`:

```ts
export interface Category {
  slug: string;
  label: string;
}

export function deriveCategories(projects: { category: string }[]): Category[] {
  const seen: string[] = [];
  for (const project of projects) {
    if (!seen.includes(project.category)) seen.push(project.category);
  }
  return seen.map((slug) => ({ slug, label: labelFor(slug) }));
}
```

- [ ] **Step 3: Remove the dead `filterProjects` from `lib/types.ts`**

Delete this function from `lib/types.ts` (keep `sortFeaturedFirst` and all interfaces):

```ts
export function filterProjects<T extends { category: string }>(
  projects: T[],
  category: string,
): T[] {
  if (category === 'all') return projects;
  return projects.filter((p) => p.category === category);
}
```

- [ ] **Step 4: Drop `filterProjects` from the `lib/projects.ts` re-export**

In `lib/projects.ts`, change the re-export line:

```ts
export { sortFeaturedFirst, filterProjects } from './types';
```
to:
```ts
export { sortFeaturedFirst } from './types';
```

- [ ] **Step 5: Confirm no lingering references**

Run: `git grep -nE "filterProjects|deriveCategories|projects-filter" -- '*.ts' '*.tsx'`
Expected: no output (all references removed; CSS still has `.projects-filter` rules, which Task 6 removes — this grep excludes CSS).

- [ ] **Step 6: Build to verify everything still compiles and renders**

Run: `npm run build`
Expected: build succeeds. The homepage still renders (now showing all projects in a static grid with no tabs — that intermediate state is expected until Task 4).

- [ ] **Step 7: Commit**

```bash
git add components/ProjectGrid.tsx lib/categories.ts lib/types.ts lib/projects.ts
git commit -m "refactor: make ProjectGrid presentational, remove client-side filtering"
```

---

### Task 3: Add `ProjectSections` component (archive body)

**Files:**
- Create: `components/ProjectSections.tsx`

**Interfaces:**
- Consumes: `Project` type, `groupByCategory` (Task 1), `ProjectGrid` (Task 2).
- Produces: `ProjectSections({ projects }: { projects: Project[] })` — renders one `<section className="project-topic">` per topic (heading + `ProjectGrid`).

- [ ] **Step 1: Create `components/ProjectSections.tsx`**

```tsx
import type { Project } from '@/lib/types';
import { groupByCategory } from '@/lib/categories';
import ProjectGrid from './ProjectGrid';

export default function ProjectSections({ projects }: { projects: Project[] }) {
  const groups = groupByCategory(projects);

  return (
    <div className="project-sections">
      {groups.map((group) => (
        <section
          key={group.slug}
          className="project-topic"
          aria-labelledby={`topic-${group.slug}`}
        >
          <h2 id={`topic-${group.slug}`} className="project-topic-heading">
            {group.label}
          </h2>
          <ProjectGrid projects={group.projects} />
        </section>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Verify types compile**

Run: `npx tsc --noEmit`
Expected: no output (exit 0). (The component is not yet imported anywhere; this only checks it type-checks in isolation.)

- [ ] **Step 3: Commit**

```bash
git add components/ProjectSections.tsx
git commit -m "feat: add ProjectSections component for grouped project archive"
```

---

### Task 4: Update homepage to featured grid + archive link

**Files:**
- Modify: `app/page.tsx` (full rewrite)

**Interfaces:**
- Consumes: `getAllProjects` (already featured-first sorted), `ProjectGrid`.
- Produces: homepage where "Selected Work" shows only `featured` projects (fallback: first 6) plus a "View all projects →" link to `/projects`.

- [ ] **Step 1: Rewrite `app/page.tsx`**

Replace the entire file with:

```tsx
import Link from 'next/link';
import Hero from '@/components/Hero';
import Tools from '@/components/Tools';
import ProjectGrid from '@/components/ProjectGrid';
import GitHubActivity from '@/components/GitHubActivity';
import Reveal from '@/components/Reveal';
import { getAllProjects } from '@/lib/projects';

export default function Home() {
  const projects = getAllProjects();
  const featured = projects.filter((p) => p.featured);
  const showcase = featured.length > 0 ? featured : projects.slice(0, 6);

  return (
    <main id="top">
      <Reveal />

      <Hero />

      <section className="section" id="projects">
        <div className="section-inner reveal">
          <h2 className="section-heading">Selected Work</h2>
          <ProjectGrid projects={showcase} />
          <Link href="/projects" className="projects-view-all">
            View all projects →
          </Link>
        </div>
      </section>

      <Tools />

      <section className="section" id="github-activity">
        <div className="section-inner reveal">
          <h2 className="section-heading">GitHub Activity</h2>
          <GitHubActivity />
        </div>
      </section>
    </main>
  );
}
```

- [ ] **Step 2: Build**

Run: `npm run build`
Expected: build succeeds; `/` pre-renders.

- [ ] **Step 3: Behavioral check in dev**

Run: `npm run dev`, open `http://localhost:3000`.
Expected: "Selected Work" shows only projects with `featured: true` (currently just SupportRAG), followed by a "View all projects →" link. No filter tabs. Stop the dev server when done.

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx
git commit -m "feat: homepage shows featured projects with link to full archive"
```

---

### Task 5: Add the `/projects` archive page

**Files:**
- Create: `app/projects/page.tsx`

**Interfaces:**
- Consumes: `getAllProjects`, `ProjectSections` (Task 3), `Reveal`.
- Produces: a static `/projects` route titled "All Work" listing every project grouped by topic.

- [ ] **Step 1: Create `app/projects/page.tsx`**

```tsx
import type { Metadata } from 'next';
import ProjectSections from '@/components/ProjectSections';
import Reveal from '@/components/Reveal';
import { getAllProjects } from '@/lib/projects';

export const metadata: Metadata = {
  title: 'All Work',
  description: 'Every project, grouped by platform and discipline.',
};

export default function ProjectsPage() {
  const projects = getAllProjects();

  return (
    <main id="top">
      <Reveal />

      <section className="section" id="projects">
        <div className="section-inner reveal">
          <h1 className="section-heading">All Work</h1>
          <ProjectSections projects={projects} />
        </div>
      </section>
    </main>
  );
}
```

- [ ] **Step 2: Build**

Run: `npm run build`
Expected: build succeeds and the output route list includes `/projects` as a static (prerendered) route, alongside the existing `/projects/[slug]`.

- [ ] **Step 3: Behavioral check in dev**

Run: `npm run dev`, open `http://localhost:3000/projects`.
Expected: page titled "All Work" with one headed section per topic (only topics that have projects), topics in canonical order (n8n, GHL, Power Automate, Coded Automation, Coded Apps, AI Engineering). The "View all projects →" link on the homepage navigates here. Stop the dev server when done.

- [ ] **Step 4: Commit**

```bash
git add app/projects/page.tsx
git commit -m "feat: add /projects archive page grouped by topic"
```

---

### Task 6: CSS — remove dead filter styles, add archive-link and topic styles

**Files:**
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: existing CSS variables.
- Produces: styles for `.projects-view-all`, `.project-sections`, `.project-topic-heading`; removal of `.projects-filters` / `.projects-filter`. (`.project-topic` is a semantic wrapper with no dedicated rule; spacing comes from `.project-sections`.)

- [ ] **Step 1: Replace the "Projects filters" block**

In `app/globals.css`, replace this entire block (starts at the `/* ---------- Projects filters ---------- */` comment, ends after the `@media (pointer: coarse)` rule):

```css
/* ---------- Projects filters ---------- */
.projects-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 24px;
}

.projects-filter {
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

.projects-filter:hover { border-color: var(--text-muted); color: var(--text); }

.projects-filter.active {
  background: var(--accent);
  color: var(--accent-contrast);
  border-color: var(--accent);
}

/* Full 44px touch target on touch devices; stays compact with a mouse. */
@media (pointer: coarse) {
  .projects-filter {
    min-height: 44px;
    padding: 0 18px;
  }
}
```

with:

```css
/* ---------- View all projects link ---------- */
.projects-view-all {
  display: inline-block;
  margin-top: 28px;
  font-size: 0.9rem;
  color: var(--text-muted);
  text-decoration: none;
  transition: color 0.2s ease;
}

.projects-view-all:hover { color: var(--text); }

/* ---------- Projects archive (grouped by topic) ---------- */
.project-sections {
  display: flex;
  flex-direction: column;
  gap: 56px;
}

.project-topic-heading {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 20px;
  color: var(--text-muted);
}
```

- [ ] **Step 2: Confirm no filter-class references remain anywhere**

Run: `git grep -n "projects-filter"`
Expected: no output.

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: build succeeds.

- [ ] **Step 4: Behavioral check in dev (light and dark)**

Run: `npm run dev`. Check `http://localhost:3000` and `http://localhost:3000/projects` in both light and dark themes (theme toggle in the nav).
Expected: homepage "View all projects →" link is styled and hover-responsive; archive topic headings and section spacing look consistent with the rest of the site in both themes. Stop the dev server when done.

- [ ] **Step 5: Commit**

```bash
git add app/globals.css
git commit -m "style: remove filter-tab CSS, add archive link and topic styles"
```

---

## Final Verification

- [ ] Run `npm run build`; confirm success and that both `/` and `/projects` appear as prerendered static routes.
- [ ] Homepage shows only `featured` projects (fallback first 6 if none flagged) + working "View all projects →" link.
- [ ] `/projects` lists every project grouped under correct topic headings, canonical order, empty topics omitted, unknown categories appended.
- [ ] Detail pages `/projects/<slug>` still work (regression check on the SupportRAG page).
- [ ] Both themes render correctly.
- [ ] `git grep -nE "filterProjects|deriveCategories|projects-filter"` returns nothing.
