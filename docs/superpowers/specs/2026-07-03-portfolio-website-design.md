# Portfolio Website — Design

**Date:** 2026-07-03
**Owner:** John Fritzel Macalisang
**Status:** Approved pending final review

## Purpose

A personal portfolio site focused on tools and projects only — no work
experience section. Modern, professional, minimalist UI in strict black and
white. Hosted on GitHub, deployed via Vercel.

## Stack & Deployment

- Plain static site: `index.html`, `styles.css`, `script.js`. No build step,
  no dependencies, no frameworks.
- Git repository pushed to GitHub (`github.com/johnfritzel`).
- Vercel project imported from the GitHub repo, framework preset "Other".
  Every push to the default branch auto-deploys.

## Visual Language

- Strict monochrome palette driven entirely by CSS custom properties:
  - **Dark theme (default):** near-black background `#0a0a0a`, white primary
    text, gray secondary text, 1px `rgba(255,255,255,0.12)`-style borders.
  - **Light theme:** white background, black primary text, gray secondary
    text, 1px dark borders. Same variables, inverted values.
- No color anywhere. The headshot (`dp.png`) is rendered grayscale via CSS
  `filter: grayscale(1)`.
- Typography: Inter with a system-font fallback stack
  (`Inter, -apple-system, "Segoe UI", Roboto, sans-serif`). Inter loaded via
  a single `<link>` to Google Fonts; the fallback stack keeps the site usable
  offline. Thin/light weights for headings, comfortable line-height for body.
- Depth via 1px borders and background-tone shifts — no drop shadows.
- Generous whitespace; content column max-width ~1100px, centered.
- Subtle motion: scroll-reveal (fade + small translate) on sections, hover
  states that invert black/white on buttons and cards, smooth anchor
  scrolling. All animation respects `prefers-reduced-motion`.
- Faint dot-grid texture in the hero background (pure CSS, both themes).

## Theme Toggle

- Sun/moon icon button in the nav. Dark is the default.
- Implemented by setting `data-theme="light"` on `<html>`; CSS variables do
  the rest.
- Choice persisted in `localStorage` (`theme` key) and applied by an inline
  head script before first paint to avoid a flash of the wrong theme.

## Page Structure (single page, anchored sections)

1. **Nav (fixed)** — name on the left ("John Fritzel Macalisang" or "JFM"
   monogram at small widths); links to Tools / Projects / Contact plus the
   theme toggle on the right. Translucent background with backdrop blur once
   the page is scrolled.
2. **Hero** — grayscale headshot in a circular frame with a thin border;
   name; title "Systems and Solutions Developer"; one-line value statement:
   *"I build systems that automate work — from Python pipelines to no-code
   workflows."*; GitHub and LinkedIn icon links (inline SVG icons).
3. **Tools** — six tools in three groups, rendered as monochrome cards:
   - Languages: Python, SQL, JavaScript
   - Automation: n8n, Power Automate
   - Analytics: Power BI
4. **GitHub Activity** — contribution heatmap for `johnfritzel`:
   - Data fetched client-side from
     `https://github-contributions-api.jogruber.de/v4/johnfritzel?y=last`.
   - Grid rendered by `script.js` as DOM cells colored in monochrome
     intensity steps via theme variables, so it adapts to dark/light.
   - Total contributions count shown alongside.
   - **Fallback:** if the fetch fails, the section shows a plain
     "View my activity on GitHub →" link instead of an empty/broken grid.
5. **Projects** — two large cards, each with title, description, tech tags,
   and a GitHub link (repo links may start as the profile URL until real
   repos are chosen):
   - **Coded Automation** — Python/JavaScript-built pipelines, scripts, and
     API integrations that automate data movement and business processes.
   - **No-Code / Low-Code Automation** — n8n and Power Automate workflows
     that orchestrate business processes without custom code.
6. **Footer / Contact** — GitHub (`https://github.com/johnfritzel`) and
   LinkedIn (`https://www.linkedin.com/in/john-fritzel-macalisang`) links,
   copyright line. **No email displayed.**

## Explicit Exclusions

- No work-experience section of any kind.
- No email address shown.
- No analytics, trackers, or third-party JS.
- No custom domain setup (can be added in Vercel later).
- No blog or additional pages.

## Files

```
portfolio/
├── index.html
├── styles.css
├── script.js
├── dp.png
├── .gitignore        (excludes venv/)
└── docs/superpowers/specs/2026-07-03-portfolio-website-design.md
```

## Error Handling

- Contributions API failure → graceful fallback link (try/catch around
  fetch; section never renders broken).
- `localStorage` unavailable → toggle still works for the session; default
  remains dark.
- JS disabled → full content still visible; only scroll-reveal, toggle, and
  the contributions grid degrade (fallback link is the no-JS default markup,
  upgraded to the grid by JS on success).

## Testing / Acceptance

- Site renders correctly at mobile (~375px), tablet, and desktop widths.
- Theme toggle flips every surface; choice survives reload; no flash of
  wrong theme.
- Contribution grid matches GitHub profile totals and recolors with theme.
- Lighthouse: no console errors; images have alt text; contrast passes for
  body text in both themes.
- Deployed Vercel URL serves the site over HTTPS.
