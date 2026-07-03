# Portfolio Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a single-page black-and-white portfolio site (tools + projects, no work experience) to Vercel via GitHub.

**Architecture:** Three hand-written static files (`index.html`, `styles.css`, `script.js`) with zero build step. Theming is CSS-custom-properties driven, flipped by a `data-theme` attribute on `<html>`; JavaScript adds progressive enhancements only (theme toggle, scroll reveal, GitHub contributions heatmap fetched client-side).

**Tech Stack:** HTML5, CSS3 (custom properties, grid/flex), vanilla ES2017+ JavaScript, GitHub, Vercel. No frameworks, no npm.

## Global Constraints

- Strict monochrome palette — no color values other than blacks, whites, grays (photo forced grayscale via `filter: grayscale(1)`).
- Dark theme is default; background `#0a0a0a`. Light theme via `data-theme="light"` on `<html>`.
- No work-experience section. No email address anywhere on the page.
- No analytics, trackers, or third-party JavaScript. Only external requests: Google Fonts (Inter) and the contributions API `https://github-contributions-api.jogruber.de/v4/johnfritzel?y=last`.
- All animation gated behind `prefers-reduced-motion` checks.
- Site must remain fully readable with JavaScript disabled (contributions section then shows a "View my activity on GitHub →" link).
- Identity strings, verbatim: name **John Fritzel Macalisang**, title **Systems and Solutions Developer**, tagline **"I build systems that automate work — from Python pipelines to no-code workflows."**
- Links, verbatim: GitHub `https://github.com/johnfritzel`, LinkedIn `https://www.linkedin.com/in/john-fritzel-macalisang`.

**Testing note:** This project has no test framework — a static page with no logic beyond DOM glue. Each task's "test" steps are serve-and-verify: run a local HTTP server, assert on served bytes with `curl`/`findstr`-style checks, and do a visual browser pass at the end. This replaces the TDD cycle for these tasks.

---

### Task 1: Page markup (`index.html`)

**Files:**
- Create: `index.html`

**Interfaces:**
- Produces: element IDs `nav`, `theme-toggle`, `github-activity`, `gh-total`; class hooks `reveal` (scroll-reveal targets), `gh-fallback` (no-JS contributions link). Task 2 styles these; Task 3 queries exactly these IDs/classes.
- Consumes: `dp.png` (already in repo root), `styles.css` and `script.js` (created in Tasks 2–3; referencing them before they exist is fine — browsers ignore 404'd assets).

- [ ] **Step 1: Write `index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>John Fritzel Macalisang — Systems and Solutions Developer</title>
  <meta name="description" content="Portfolio of John Fritzel Macalisang, Systems and Solutions Developer. Python, SQL, JavaScript, n8n, Power Automate, Power BI.">
  <script>
    (function () {
      try {
        if (localStorage.getItem('theme') === 'light') {
          document.documentElement.dataset.theme = 'light';
        }
      } catch (_) { /* default stays dark */ }
    })();
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
</head>
<body>

  <header class="nav" id="nav">
    <div class="nav-inner">
      <a href="#top" class="nav-name">John Fritzel Macalisang</a>
      <nav class="nav-links" aria-label="Primary">
        <a href="#tools">Tools</a>
        <a href="#projects">Projects</a>
        <a href="#contact">Contact</a>
        <button id="theme-toggle" class="theme-toggle" type="button" aria-label="Toggle light and dark theme">
          <svg class="icon-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4"></circle>
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path>
          </svg>
          <svg class="icon-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
          </svg>
        </button>
      </nav>
    </div>
  </header>

  <main id="top">

    <section class="hero">
      <div class="hero-inner reveal">
        <img src="dp.png" alt="Portrait of John Fritzel Macalisang" class="hero-photo" width="160" height="160">
        <h1 class="hero-name">John Fritzel Macalisang</h1>
        <p class="hero-title">Systems and Solutions Developer</p>
        <p class="hero-tagline">I build systems that automate work — from Python pipelines to no-code workflows.</p>
        <div class="hero-social">
          <a href="https://github.com/johnfritzel" target="_blank" rel="noopener" aria-label="GitHub profile">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.04 11.04 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.66.41.36.78 1.06.78 2.14 0 1.54-.02 2.79-.02 3.17 0 .3.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"></path>
            </svg>
          </a>
          <a href="https://www.linkedin.com/in/john-fritzel-macalisang" target="_blank" rel="noopener" aria-label="LinkedIn profile">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
              <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.55C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z"></path>
            </svg>
          </a>
        </div>
      </div>
    </section>

    <section class="section" id="tools">
      <div class="section-inner reveal">
        <h2 class="section-heading">Tools</h2>
        <div class="tools-grid">
          <div class="tool-group">
            <h3 class="tool-group-label">Languages</h3>
            <ul class="tool-list">
              <li>Python</li>
              <li>SQL</li>
              <li>JavaScript</li>
            </ul>
          </div>
          <div class="tool-group">
            <h3 class="tool-group-label">Automation</h3>
            <ul class="tool-list">
              <li>n8n</li>
              <li>Power Automate</li>
            </ul>
          </div>
          <div class="tool-group">
            <h3 class="tool-group-label">Analytics</h3>
            <ul class="tool-list">
              <li>Power BI</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="github-activity">
      <div class="section-inner reveal">
        <h2 class="section-heading">GitHub Activity</h2>
        <p class="gh-total" id="gh-total"></p>
        <div class="gh-wrap">
          <a class="gh-fallback" href="https://github.com/johnfritzel" target="_blank" rel="noopener">View my activity on GitHub →</a>
        </div>
      </div>
    </section>

    <section class="section" id="projects">
      <div class="section-inner reveal">
        <h2 class="section-heading">Projects</h2>
        <div class="projects-grid">
          <article class="project-card">
            <h3 class="project-title">Coded Automation</h3>
            <p class="project-desc">Pipelines, scripts, and API integrations built in Python and JavaScript that move data between systems and automate business processes end to end — scheduled jobs, data cleaning, and reporting handled without manual steps.</p>
            <ul class="project-tags">
              <li>Python</li>
              <li>JavaScript</li>
              <li>SQL</li>
            </ul>
            <a class="project-link" href="https://github.com/johnfritzel" target="_blank" rel="noopener">View on GitHub →</a>
          </article>
          <article class="project-card">
            <h3 class="project-title">No-Code / Low-Code Automation</h3>
            <p class="project-desc">Business-process workflows orchestrated in n8n and Power Automate — approvals, notifications, data syncs, and integrations between everyday tools, delivered without custom code and easy for teams to maintain.</p>
            <ul class="project-tags">
              <li>n8n</li>
              <li>Power Automate</li>
              <li>Power BI</li>
            </ul>
            <a class="project-link" href="https://github.com/johnfritzel" target="_blank" rel="noopener">View on GitHub →</a>
          </article>
        </div>
      </div>
    </section>

  </main>

  <footer class="footer" id="contact">
    <div class="section-inner">
      <h2 class="section-heading">Contact</h2>
      <div class="footer-links">
        <a href="https://github.com/johnfritzel" target="_blank" rel="noopener">GitHub</a>
        <a href="https://www.linkedin.com/in/john-fritzel-macalisang" target="_blank" rel="noopener">LinkedIn</a>
      </div>
      <p class="footer-copy">© 2026 John Fritzel Macalisang</p>
    </div>
  </footer>

  <script src="script.js"></script>
</body>
</html>
```

- [ ] **Step 2: Serve locally and verify the markup**

Run (from repo root, leave running in background):
```bash
python -m http.server 8000
```

Then verify:
```bash
curl -s http://localhost:8000/index.html | grep -c "John Fritzel Macalisang"
```
Expected: `4` (nav, h1, alt text is separate—portrait alt, footer copy; count ≥ 3 acceptable).

```bash
curl -s http://localhost:8000/index.html | grep -c "experience"
```
Expected: `0` (no work-experience content).

```bash
curl -s http://localhost:8000/index.html | grep -c "@"
```
Expected: `0` from visible text context — verify no `mailto:` exists: `curl -s http://localhost:8000/index.html | grep -c "mailto"` → `0`.

- [ ] **Step 3: Commit**

```bash
git add index.html
git commit -m "feat: add portfolio page markup"
```

---

### Task 2: Styling and theming (`styles.css`)

**Files:**
- Create: `styles.css`

**Interfaces:**
- Consumes: class names and IDs from Task 1 exactly as written there.
- Produces: theme variables on `:root` and `[data-theme="light"]`; classes `gh-grid`, `gh-cell`, `gh-level-0`…`gh-level-4`, `gh-empty` (Task 3 creates elements with these classes); `reveal`/`visible` pair (Task 3 toggles `visible`); `nav`/`scrolled` pair (Task 3 toggles `scrolled`).

- [ ] **Step 1: Write `styles.css`**

```css
/* ---------- Theme tokens ---------- */
:root {
  --bg: #0a0a0a;
  --bg-elevated: #111111;
  --text: #f5f5f5;
  --text-muted: #a3a3a3;
  --border: rgba(255, 255, 255, 0.12);
  --accent: #ffffff;           /* buttons/links invert target */
  --accent-contrast: #0a0a0a;  /* text on accent */
  --dot: rgba(255, 255, 255, 0.07);
  --nav-bg: rgba(10, 10, 10, 0.75);
  --gh-0: rgba(255, 255, 255, 0.06);
  --gh-1: rgba(255, 255, 255, 0.24);
  --gh-2: rgba(255, 255, 255, 0.45);
  --gh-3: rgba(255, 255, 255, 0.68);
  --gh-4: rgba(255, 255, 255, 0.92);
}

[data-theme="light"] {
  --bg: #ffffff;
  --bg-elevated: #fafafa;
  --text: #0a0a0a;
  --text-muted: #525252;
  --border: rgba(0, 0, 0, 0.12);
  --accent: #0a0a0a;
  --accent-contrast: #ffffff;
  --dot: rgba(0, 0, 0, 0.07);
  --nav-bg: rgba(255, 255, 255, 0.75);
  --gh-0: rgba(0, 0, 0, 0.06);
  --gh-1: rgba(0, 0, 0, 0.24);
  --gh-2: rgba(0, 0, 0, 0.45);
  --gh-3: rgba(0, 0, 0, 0.68);
  --gh-4: rgba(0, 0, 0, 0.92);
}

/* ---------- Base ---------- */
* { margin: 0; padding: 0; box-sizing: border-box; }

html { scroll-behavior: smooth; }

body {
  background: var(--bg);
  color: var(--text);
  font-family: 'Inter', -apple-system, 'Segoe UI', Roboto, sans-serif;
  font-weight: 400;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  transition: background 0.3s ease, color 0.3s ease;
}

a { color: var(--text); text-decoration: none; }

img { max-width: 100%; }

.section-inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 24px;
}

.section { padding: 96px 0; }

.section-heading {
  font-size: 0.85rem;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 40px;
}

/* ---------- Nav ---------- */
.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  border-bottom: 1px solid transparent;
  transition: background 0.3s ease, border-color 0.3s ease;
}

.nav.scrolled {
  background: var(--nav-bg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom-color: var(--border);
}

.nav-inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 18px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.nav-name {
  font-weight: 600;
  font-size: 0.95rem;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 28px;
}

.nav-links a {
  font-size: 0.9rem;
  color: var(--text-muted);
  transition: color 0.2s ease;
}

.nav-links a:hover { color: var(--text); }

.theme-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: none;
  border: 1px solid var(--border);
  border-radius: 50%;
  color: var(--text);
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}

.theme-toggle:hover {
  background: var(--accent);
  color: var(--accent-contrast);
}

/* moon shows in dark (offer light? no: icon indicates current action target) */
.icon-sun { display: block; }
.icon-moon { display: none; }
[data-theme="light"] .icon-sun { display: none; }
[data-theme="light"] .icon-moon { display: block; }

/* ---------- Hero ---------- */
.hero {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  background-image: radial-gradient(var(--dot) 1px, transparent 1px);
  background-size: 28px 28px;
  padding: 120px 24px 64px;
}

.hero-photo {
  width: 160px;
  height: 160px;
  object-fit: cover;
  border-radius: 50%;
  border: 1px solid var(--border);
  filter: grayscale(1);
  margin-bottom: 32px;
}

.hero-name {
  font-size: clamp(2rem, 5vw, 3.2rem);
  font-weight: 300;
  letter-spacing: -0.02em;
  line-height: 1.15;
}

.hero-title {
  font-size: clamp(1rem, 2.5vw, 1.25rem);
  font-weight: 500;
  margin-top: 12px;
}

.hero-tagline {
  color: var(--text-muted);
  max-width: 520px;
  margin: 20px auto 0;
}

.hero-social {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 32px;
}

.hero-social a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--border);
  border-radius: 50%;
  color: var(--text);
  transition: background 0.2s ease, color 0.2s ease;
}

.hero-social a:hover {
  background: var(--accent);
  color: var(--accent-contrast);
}

/* ---------- Tools ---------- */
.tools-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.tool-group {
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 28px;
  background: var(--bg-elevated);
  transition: border-color 0.2s ease;
}

.tool-group:hover { border-color: var(--text-muted); }

.tool-group-label {
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 16px;
}

.tool-list { list-style: none; }

.tool-list li {
  font-size: 1.05rem;
  font-weight: 400;
  padding: 8px 0;
  border-bottom: 1px solid var(--border);
}

.tool-list li:last-child { border-bottom: none; }

/* ---------- GitHub activity ---------- */
.gh-total {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin: -24px 0 24px;
}

.gh-wrap { overflow-x: auto; padding-bottom: 8px; }

.gh-grid {
  display: grid;
  grid-auto-flow: column;
  grid-template-rows: repeat(7, 11px);
  grid-auto-columns: 11px;
  gap: 3px;
  width: max-content;
}

.gh-cell {
  width: 11px;
  height: 11px;
  border-radius: 2px;
  background: var(--gh-0);
}

.gh-empty { background: transparent; }
.gh-level-0 { background: var(--gh-0); }
.gh-level-1 { background: var(--gh-1); }
.gh-level-2 { background: var(--gh-2); }
.gh-level-3 { background: var(--gh-3); }
.gh-level-4 { background: var(--gh-4); }

.gh-fallback {
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
  transition: color 0.2s ease;
}

.gh-fallback:hover { color: var(--text); }

/* ---------- Projects ---------- */
.projects-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.project-card {
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 32px;
  background: var(--bg-elevated);
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.project-card:hover {
  border-color: var(--text-muted);
  transform: translateY(-2px);
}

.project-title { font-size: 1.3rem; font-weight: 500; }

.project-desc { color: var(--text-muted); font-size: 0.95rem; }

.project-tags {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.project-tags li {
  font-size: 0.75rem;
  letter-spacing: 0.05em;
  padding: 4px 12px;
  border: 1px solid var(--border);
  border-radius: 999px;
  color: var(--text-muted);
}

.project-link {
  margin-top: auto;
  font-size: 0.9rem;
  font-weight: 500;
  align-self: flex-start;
  border-bottom: 1px solid var(--border);
  transition: border-color 0.2s ease;
}

.project-link:hover { border-bottom-color: var(--text); }

/* ---------- Footer ---------- */
.footer {
  border-top: 1px solid var(--border);
  padding: 64px 0 48px;
}

.footer-links { display: flex; gap: 24px; }

.footer-links a {
  color: var(--text-muted);
  border-bottom: 1px solid transparent;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.footer-links a:hover { color: var(--text); border-bottom-color: var(--text); }

.footer-copy {
  color: var(--text-muted);
  font-size: 0.85rem;
  margin-top: 32px;
}

/* ---------- Scroll reveal ---------- */
.reveal {
  opacity: 0;
  transform: translateY(16px);
  transition: opacity 0.6s ease, transform 0.6s ease;
}

.reveal.visible {
  opacity: 1;
  transform: none;
}

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .reveal { opacity: 1; transform: none; transition: none; }
  * { transition: none !important; }
}

/* ---------- Responsive ---------- */
@media (max-width: 860px) {
  .tools-grid { grid-template-columns: 1fr; }
  .projects-grid { grid-template-columns: 1fr; }
  .section { padding: 64px 0; }
}

@media (max-width: 560px) {
  .nav-name { display: none; }
  .nav-inner { justify-content: flex-end; }
  .nav-links { gap: 20px; }
}
```

- [ ] **Step 2: Verify the stylesheet serves and tokens are present**

With the Task 1 server still running:
```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:8000/styles.css
```
Expected: `200`

```bash
curl -s http://localhost:8000/styles.css | grep -c "#0a0a0a"
```
Expected: ≥ 3 (dark bg, light accent, light text values).

Confirm no color creep — the stylesheet must contain no hue: 
```bash
curl -s http://localhost:8000/styles.css | grep -Eic "(#[0-9a-f]*[1-9a-f][0-9a-f]*\b(red|blue|green))|rgb\(([^)]*[^0-9 ,.][^)]*)\)|\b(red|blue|green|orange|purple|teal|pink)\b"
```
Expected: `0`. (Sanity check only; the authoritative check is the visual pass in Task 4.)

- [ ] **Step 3: Commit**

```bash
git add styles.css
git commit -m "feat: add monochrome theming and layout styles"
```

---

### Task 3: Behavior (`script.js`)

**Files:**
- Create: `script.js`

**Interfaces:**
- Consumes: IDs `nav`, `theme-toggle`, `github-activity`, `gh-total`; classes `reveal`, `gh-fallback`, `gh-wrap` (Task 1); classes `gh-grid`, `gh-cell`, `gh-level-N`, `gh-empty`, `visible`, `scrolled` (Task 2).
- Produces: nothing consumed by later tasks.

- [ ] **Step 1: Write `script.js`**

```javascript
// Theme toggle — dark is default (no attribute); light sets data-theme="light".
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

// Nav background once scrolled past the top.
const nav = document.getElementById('nav');
const updateNav = () => nav.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

// Scroll reveal.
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

// GitHub contributions heatmap. On any failure the no-JS fallback link stays.
async function renderContributions() {
  const section = document.getElementById('github-activity');
  const wrap = section.querySelector('.gh-wrap');
  const fallback = section.querySelector('.gh-fallback');
  const res = await fetch('https://github-contributions-api.jogruber.de/v4/johnfritzel?y=last');
  if (!res.ok) throw new Error('contributions API returned ' + res.status);
  const data = await res.json();
  const days = data.contributions;
  if (!Array.isArray(days) || days.length === 0) throw new Error('no contribution data');

  const grid = document.createElement('div');
  grid.className = 'gh-grid';

  // Pad the first week so days land on the correct row (Sunday = row 1).
  const firstDay = new Date(days[0].date + 'T00:00:00').getDay();
  for (let i = 0; i < firstDay; i += 1) {
    const pad = document.createElement('span');
    pad.className = 'gh-cell gh-empty';
    grid.appendChild(pad);
  }

  let total = 0;
  for (const day of days) {
    total += day.count;
    const cell = document.createElement('span');
    cell.className = 'gh-cell gh-level-' + day.level;
    cell.title = day.count + ' contribution' + (day.count === 1 ? '' : 's') + ' on ' + day.date;
    grid.appendChild(cell);
  }

  document.getElementById('gh-total').textContent =
    total.toLocaleString() + ' contributions in the last year';
  fallback.remove();
  wrap.appendChild(grid);
}

renderContributions().catch(() => { /* fallback link remains visible */ });
```

- [ ] **Step 2: Verify the script serves and the API is reachable**

```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:8000/script.js
```
Expected: `200`

```bash
curl -s "https://github-contributions-api.jogruber.de/v4/johnfritzel?y=last" | head -c 200
```
Expected: JSON beginning `{"total":` … with a `"contributions":[{"date":…` array. If this endpoint errors (user has no public GitHub activity yet or API down), the site still works — fallback link shows — but note it in the final report.

- [ ] **Step 3: Commit**

```bash
git add script.js
git commit -m "feat: add theme toggle, scroll reveal, and contributions heatmap"
```

---

### Task 4: Visual verification pass

**Files:**
- Modify: none (verification only; fix-forward commits allowed if issues found)

**Interfaces:**
- Consumes: complete site from Tasks 1–3.

- [ ] **Step 1: Open the site in a real browser**

With the local server running, open `http://localhost:8000` in the default browser:
```powershell
Start-Process "http://localhost:8000"
```

- [ ] **Step 2: Verify against this checklist**

Ask the user to confirm (or verify with browser tooling if available):
1. Page loads dark (`#0a0a0a` background), no flash of white.
2. Headshot renders grayscale, circular, bordered.
3. Theme toggle flips every surface to light; reload keeps the chosen theme.
4. Contributions heatmap renders and recolors when the theme flips; total count displays.
5. Nav gains a translucent blurred background after scrolling.
6. Sections fade in on scroll.
7. At a narrow window (~375px wide) tools and projects stack in one column, nav stays usable.
8. No console errors in DevTools.
9. No work-experience content, no email anywhere.

- [ ] **Step 3: Fix anything that fails, commit fixes**

```bash
git add -A
git commit -m "fix: address visual verification findings"
```
(Skip if nothing to fix.)

---

### Task 5: Publish to GitHub and deploy on Vercel

**Files:**
- Create: none (repo/deploy operations)

**Interfaces:**
- Consumes: committed repo from Tasks 1–4.

- [ ] **Step 1: Create the GitHub repository and push**

If the GitHub CLI is available and authenticated:
```bash
gh repo create portfolio --public --source . --push
```
Expected: repo created at `https://github.com/johnfritzel/portfolio`, `main` pushed.

If `gh` is unavailable/unauthenticated, ask the user to create an empty repo named `portfolio` at github.com/new, then:
```bash
git remote add origin https://github.com/johnfritzel/portfolio.git
git push -u origin main
```

- [ ] **Step 2: Verify push**

```bash
git ls-remote --heads origin
```
Expected: one line ending in `refs/heads/main`.

- [ ] **Step 3: Deploy on Vercel**

If the Vercel CLI is available and authenticated:
```bash
vercel --prod --yes
```
Expected: output ends with a production URL like `https://portfolio-….vercel.app`.

Otherwise walk the user through the dashboard path: vercel.com → Add New → Project → Import `johnfritzel/portfolio` → Framework Preset "Other", no build command, output directory blank (root) → Deploy. Ask the user for the resulting URL.

- [ ] **Step 4: Verify the production deployment**

```bash
curl -s -o /dev/null -w "%{http_code}" https://<production-url>
```
Expected: `200`. Also fetch the body and confirm it contains `John Fritzel Macalisang`.

- [ ] **Step 5: Commit any deploy artifacts (if Vercel CLI added config)**

```bash
git add -A
git commit -m "chore: add Vercel project configuration"
git push
```
(Skip if working tree is clean.)
