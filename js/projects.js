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
