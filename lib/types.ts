export interface ProjectLinks {
  demo: string | null;
  github: string | null;
  video: string | null;
  // Repos are private by default (GitHub link labeled "View on GitHub (private)").
  // Set true to drop the "(private)" marker.
  githubPublic?: boolean;
}

export interface ProjectFrontmatter {
  title: string;
  slug: string;
  category: string;
  summary: string;
  tags: string[];
  featured: boolean;
  links: ProjectLinks;
}

export interface Project extends ProjectFrontmatter {
  content: string;
}

/** Returns a new array with `featured` projects first. The sort is stable, so
 * the relative order within each group (featured, non-featured) is preserved. */
export function sortFeaturedFirst<T extends { featured: boolean }>(projects: T[]): T[] {
  return [...projects].sort((a, b) => Number(b.featured) - Number(a.featured));
}
