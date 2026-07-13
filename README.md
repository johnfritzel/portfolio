# Portfolio — John Fritzel Macalisang

Personal portfolio site: a static, dependency-free showcase of automation and
coded projects. No build step — deploys as-is to Vercel.

## Run locally

ES modules require the page to be served over HTTP (not opened as a `file://`
double-click). From the project root:

```bash
npx --yes serve -l 4173 .
```

Then open `http://localhost:4173/`.

## Add a project

Every project on the site comes from `data/projects.json` — a plain array.
To add one, append an object with this shape:

```json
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
```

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
