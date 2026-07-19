export interface ProjectLinks {
  demo: string | null;
  github: string | null;
  video: string | null;
  // Repos are private by default; set true to render a live "View on GitHub" link.
  githubPublic?: boolean;
}

export interface ProjectFrontmatter {
  title: string;
  slug: string;
  category: string;
  summary: string;
  tags: string[];
  featured: boolean;
  cover?: string;
  links: ProjectLinks;
}

export interface Project extends ProjectFrontmatter {
  content: string;
}

export function sortFeaturedFirst<T extends { featured: boolean }>(projects: T[]): T[] {
  return [...projects].sort((a, b) => Number(b.featured) - Number(a.featured));
}
