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
  const year = new Date().getFullYear();
  const res = await fetch('https://github-contributions-api.jogruber.de/v4/johnfritzel?y=' + year);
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
    total.toLocaleString() + ' contributions in ' + year;
  fallback.remove();
  wrap.appendChild(grid);
}

renderContributions().catch(() => { /* fallback link remains visible */ });
