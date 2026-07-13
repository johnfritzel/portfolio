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
