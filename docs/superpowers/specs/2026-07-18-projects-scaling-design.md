# Design: Scaling the Portfolio to Many Projects

**Date:** 2026-07-18
**Status:** Approved, pending implementation plan

## Problem

The portfolio is about to grow from one project to roughly 15 (about three
projects each across n8n, Power Automate, GHL, Coded Automation, and AI
Engineering, with room for more). Today every project renders in a single grid
on the homepage under "Selected Work", with client-side category filter tabs.

At 15+ projects the default (unfiltered) homepage becomes a wall of ~8 rows of
cards wedged between the Hero above and the Tools / GitHub Activity sections
below. The filter tabs only help after a visitor thinks to click them. The
landing page needs to stay tight regardless of how many projects exist.

## Goals

- Keep the homepage compact and curated no matter how many projects are added.
- Give every project a home in a browsable, scannable full archive.
- Let the site owner control which projects headline the landing page.
- Reduce complexity where the new structure allows it.

## Non-Goals (out of scope)

- Search, pagination, tag-based filtering.
- Per-topic landing pages (e.g. `/projects/n8n`).
- Any change to the project content format or the detail page
  (`app/projects/[slug]/page.tsx`).

## Decisions

| Question | Decision |
| --- | --- |
| Homepage presentation | Flat curated grid of featured projects + a "View all projects →" link. No category headings, no filter tabs on the home page. |
| Which projects are featured | Projects with `featured: true` in frontmatter. Home shows **all** flagged projects. Owner controls count by editing frontmatter (recommend keeping it to ~4–6). |
| Archive organization | Grouped-by-topic sections. No tabs. Every topic is its own headed section with all its projects beneath, in a fixed canonical order. |
| Client-side filtering | Removed entirely. Both pages render statically (server components). |
| Nav "Projects" link | Left pointing at the home featured section (`/#projects`). The "View all projects →" link carries visitors to the full archive. |
| Archive page title | "All Work" (pairs with the home's "Selected Work"). |

## Approach

Chosen: **static, no client JS.** With no filter tabs anywhere, neither the home
featured grid nor the grouped archive needs client interactivity. The current
`ProjectGrid` is a client component *only* because of the filter tabs; removing
them lets everything render on the server. This is a net simplification (less
JS, better SEO), not added work.

Rejected:
- Keeping `ProjectGrid` as a client component for "future" filtering — carries
  dead complexity now (YAGNI).
- Tabs on the archive — contradicts the grouped-by-topic decision.

## Components & Changes

### 1. Data layer — `lib/categories.ts`
- Add a canonical category display order. Derive it from the existing
  `CATEGORY_LABELS` key order: `n8n → ghl → power-automate → coded-automation →
  coded-app → ai-engineering`.
- Add `groupByCategory(projects)`: returns an ordered list of
  `{ slug, label, projects }` for topics that have at least one project, in
  canonical order, skipping empty topics. Any project whose category is not in
  the canonical list is appended after the known ones (so a new/unknown category
  is never silently dropped).
- Project reading is unchanged. `getAllProjects()` already sorts featured-first,
  which also gives a stable "featured first" order within each topic group.

### 2. `components/ProjectGrid.tsx` — becomes presentational
- Remove `'use client'`, `useState`, `useMemo`, the filter-tab UI, and
  `deriveCategories` usage.
- New shape: `ProjectGrid({ projects }: { projects: Project[] })` renders the
  `.projects-grid` container mapping each project to a `ProjectCard`.
- Pure server component, reused by both the homepage and the archive.

### 3. `components/ProjectSections.tsx` — new (archive body)
- Server component: `ProjectSections({ projects }: { projects: Project[] })`.
- Calls `groupByCategory`, then renders one `<section>` per topic: a topic
  heading followed by a `<ProjectGrid projects={group.projects} />`.

### 4. Homepage — `app/page.tsx`
- "Selected Work" filters to `projects.filter((p) => p.featured)` and renders a
  single `<ProjectGrid>`.
- Add a "View all projects →" link (`next/link`) to `/projects` beneath the grid.
- Fallback: if no project is flagged `featured`, show the first 6 from
  `getAllProjects()` so the section is never empty.

### 5. Archive page — `app/projects/page.tsx` — new
- Titled page with heading "All Work".
- Renders `<ProjectSections projects={getAllProjects()} />`.
- Reuses existing `.section` / `.section-heading` styling and layout so it
  matches the rest of the site.
- Static (no `generateStaticParams` needed; it is a single static route). Note:
  `app/projects/[slug]/` already exists for detail pages; a static
  `app/projects/page.tsx` index coexists with it fine.

### 6. Nav — `components/Nav.tsx`
- No change. "Projects" continues to point at `/#projects` (home featured
  section).

### 7. CSS cleanup — `app/globals.css`
- Remove the now-unused `.projects-filters` and `.projects-filter` rules (dead
  code once the tabs are gone).
- Add minimal styling for the "View all projects →" link and the per-topic
  section spacing on the archive page, following existing conventions.

## Data Flow

```
content/projects/*.mdx
   -> lib/projects.getAllProjects()  (featured-first)
        -> app/page.tsx        : filter featured  -> ProjectGrid        (home)
        -> app/projects/page   : groupByCategory  -> ProjectSections    (archive)
                                                        -> ProjectGrid per topic
```

## Testing / Verification

- `npm run build` succeeds; `/` and `/projects` both pre-render statically.
- Home shows only `featured` projects plus the archive link.
- `/projects` lists every project, grouped under the correct topic headings, in
  canonical order, with empty topics omitted.
- A project with an unknown category still appears (appended), not dropped.
- Removing all `featured` flags still yields a non-empty home section (fallback).
- Detail pages (`/projects/<slug>`) and the rest of the homepage are unaffected.
- Light and dark themes both render correctly.

## Style constraints

- No em-dashes in any site copy (existing project rule).
