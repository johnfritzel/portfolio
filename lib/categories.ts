/** Maps each category slug to its display label. The KEY ORDER here is the
 * canonical ordering used everywhere (home grid, archive sections, topic chips):
 * reorder keys to reorder buckets, edit a value to rename a bucket (keep the slug
 * so URLs and anchors survive), add a key to add a bucket. */
export const CATEGORY_LABELS: Record<string, string> = {
  'n8n': 'n8n',
  'ghl': 'GHL',
  'power-automate': 'Power Automate',
  'coded-automation': 'Coded Automation',
  'coded-app': 'Custom Code',
  'ai-engineering': 'AI Engineering',
};

/** Display label for a slug, falling back to the raw slug if unknown. */
export function labelFor(slug: string): string {
  return CATEGORY_LABELS[slug] || slug;
}

export interface CategoryGroup<T> {
  slug: string;
  label: string;
  projects: T[];
}

/** Groups projects by their `category`, ordered by `CATEGORY_LABELS` key order.
 * Any category not listed there is appended after the known ones, in first-seen
 * order. Within each group, the incoming project order is preserved. */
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
