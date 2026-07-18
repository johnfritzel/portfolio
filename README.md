# Portfolio: John Fritzel Macalisang

Personal portfolio site built with Next.js (App Router) and TypeScript. Projects
are authored as MDX case studies and rendered as statically generated pages.
Deployed on Vercel.

## Tech stack

- **Next.js (App Router)** with **React** and **TypeScript**, statically generated.
- **MDX** case studies via `next-mdx-remote` (`compileMDX`) and `gray-matter` for
  frontmatter.
- **Plain CSS** in `app/globals.css`, themed with CSS variables (light and dark).
- **next/font** for the Inter typeface.

## Run locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000/`.

Production build:

```bash
npm run build
npm start
```

## Project structure

```
app/
  layout.tsx              # root layout: metadata, fonts, theme bootstrap, nav + footer
  page.tsx                # home: hero, projects grid, tools, github activity
  globals.css             # all styles + theme tokens
  projects/[slug]/page.tsx  # project case-study route (generateStaticParams)
components/                # Nav, Footer, Hero, Tools, ProjectGrid, ProjectCard, etc.
content/projects/          # one .mdx file per project (the source of Selected Work)
lib/
  projects.ts             # reads/parses the MDX files (server only)
  categories.ts           # category slug to label map
  types.ts                # shared Project types + pure helpers
public/img/projects/       # per-project screenshots referenced from the MDX
```

## Add a project

Every project is one `.mdx` file in `content/projects/`. Create
`content/projects/<slug>.mdx` with this shape:

```mdx
---
title: Project Name
slug: project-slug
category: n8n
summary: "One or two sentences a recruiter can skim in five seconds. Shown on the card."
tags: ["Tool", "Tool"]
featured: false
cover: /img/projects/project-slug/cover.png
links:
  github: "https://github.com/..."
  demo: null
  video: null
---

## Overview

Write the full case study here in Markdown, using Title Case section headings
(Overview, The Problem, How It Works, and so on).
```

- **Category:** `category` should be one of `n8n`, `ghl`, `power-automate`,
  `coded-automation`, `coded-app`, `ai-engineering` (see `lib/categories.ts`). The
  filter tabs are derived automatically from whichever categories are in use, so a
  new category just needs a project that uses it. To add a brand-new category label,
  add it to `CATEGORY_LABELS` in `lib/categories.ts`.
- **Featured:** set `featured: true` to pin a project ahead of the rest.
- **Links:** any of `links.github` / `links.demo` / `links.video` can be `null`.
  These appear as buttons on the case-study page (not on the home card, which only
  links through to the case study).
- **Screenshots:** put images in `public/img/projects/<slug>/` and reference them in
  the MDX body, e.g. `![Alt text](/img/projects/<slug>/wf1.png)`.

No code changes are needed to add a project. Routes, the grid, and the filter tabs
are all generated from the files in `content/projects/`.

## Theme

Light is the default; a toggle in the nav switches to dark and persists the choice
in `localStorage`. An inline script in the root layout applies the stored theme
before first paint to avoid a flash.

## Deploy

Push to `main`. Vercel builds the Next.js app and deploys it automatically.

## Conventions

- Use Title Case for MDX section headings.
- Do not use em-dashes in site copy; prefer colons, commas, or periods.

## Notes

- `public/img/profile.png` currently doubles as the social-preview image
  (`og:image` / `twitter:image`) via `app/layout.tsx`. Swap in a dedicated wide
  banner image later if you want a richer link-preview card.
