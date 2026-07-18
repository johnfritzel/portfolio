import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { compileMDX } from 'next-mdx-remote/rsc';
import { getProject, getProjectSlugs } from '@/lib/projects';
import { labelFor } from '@/lib/categories';

type Params = { params: Promise<{ slug: string }> };

const LINK_ENTRIES: Array<[keyof NonNullable<ReturnType<typeof getProject>>['links'], string]> = [
  ['demo', 'View live demo →'],
  ['github', 'View on GitHub →'],
  ['video', 'Watch video →'],
];

export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  return {
    title: `${project.title} | John Fritzel Macalisang`,
    description: project.summary,
    openGraph: { title: project.title, description: project.summary },
  };
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const { content } = await compileMDX({ source: project.content });
  const links = LINK_ENTRIES.filter(([key]) => project.links?.[key]);

  return (
    <main>
      <div className="section-inner project-detail-header">
        <Link href="/#projects" className="project-back-link">
          ← Back to projects
        </Link>
        <p className="project-detail-category">{labelFor(project.category)}</p>
        <h1 className="project-detail-title">{project.title}</h1>
        <p className="project-detail-summary">{project.summary}</p>
        {links.length > 0 && (
          <div className="project-detail-links">
            {links.map(([key, label]) => (
              <a
                key={key}
                className="btn btn-secondary"
                href={project.links[key] as string}
                target="_blank"
                rel="noopener"
              >
                {label}
              </a>
            ))}
          </div>
        )}
      </div>
      <div className="section">
        <div className="section-inner project-detail-body">{content}</div>
      </div>
    </main>
  );
}
