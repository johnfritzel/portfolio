/** Server-only content pipeline: reads the project MDX files under
 * `content/projects/` at build time and exposes them to the App Router pages.
 * Uses `node:fs`, so it must only be imported from server components. */
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { sortFeaturedFirst, type Project, type ProjectFrontmatter } from './types';

const PROJECTS_DIR = path.join(process.cwd(), 'content', 'projects');

export type { Project, ProjectLinks, ProjectFrontmatter } from './types';
export { sortFeaturedFirst } from './types';

/** Parses one `.mdx` file into its frontmatter plus raw Markdown body. */
function readProjectFile(filename: string): Project {
  const filePath = path.join(PROJECTS_DIR, filename);
  const raw = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(raw);
  return { ...(data as ProjectFrontmatter), content };
}

/** Reads every `.mdx` file in the projects directory, unsorted. */
function readAllProjects(): Project[] {
  const filenames = fs.readdirSync(PROJECTS_DIR).filter((f) => f.endsWith('.mdx'));
  return filenames.map(readProjectFile);
}

/** All projects, featured ones first. Primary entry point for the pages. */
export function getAllProjects(): Project[] {
  return sortFeaturedFirst(readAllProjects());
}

/** Every project slug, for `generateStaticParams` on the detail route. */
export function getProjectSlugs(): string[] {
  return readAllProjects().map((p) => p.slug);
}

/** One project by slug, or `undefined` if no MDX file matches. */
export function getProject(slug: string): Project | undefined {
  return readAllProjects().find((p) => p.slug === slug);
}
