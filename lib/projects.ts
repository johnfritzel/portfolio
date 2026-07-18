import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { sortFeaturedFirst, type Project, type ProjectFrontmatter } from './types';

const PROJECTS_DIR = path.join(process.cwd(), 'content', 'projects');

export type { Project, ProjectLinks, ProjectFrontmatter } from './types';
export { sortFeaturedFirst } from './types';

function readProjectFile(filename: string): Project {
  const filePath = path.join(PROJECTS_DIR, filename);
  const raw = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(raw);
  return { ...(data as ProjectFrontmatter), content };
}

function readAllProjects(): Project[] {
  const filenames = fs.readdirSync(PROJECTS_DIR).filter((f) => f.endsWith('.mdx'));
  return filenames.map(readProjectFile);
}

export function getAllProjects(): Project[] {
  return sortFeaturedFirst(readAllProjects());
}

export function getProjectSlugs(): string[] {
  return readAllProjects().map((p) => p.slug);
}

export function getProject(slug: string): Project | undefined {
  return readAllProjects().find((p) => p.slug === slug);
}
