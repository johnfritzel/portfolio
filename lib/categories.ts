export const CATEGORY_LABELS: Record<string, string> = {
  'n8n': 'n8n',
  'ghl': 'GHL',
  'power-automate': 'Power Automate',
  'coded-automation': 'Coded Automation',
  'coded-app': 'Coded Apps',
  'ai-engineering': 'AI Engineering',
};

export function labelFor(slug: string): string {
  return CATEGORY_LABELS[slug] || slug;
}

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
