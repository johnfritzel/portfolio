import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { compileMDX } from 'next-mdx-remote/rsc';
import { getProject, getProjectSlugs } from '@/lib/projects';
import { labelFor } from '@/lib/categories';

type Params = { params: Promise<{ slug: string }> };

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
  const { links } = project;

  // Repos are private by default; the GitHub link is marked "(private)" unless the
  // project opts in with links.githubPublic.
  const anchors: Array<{ href: string; label: string }> = [];
  if (links?.demo) anchors.push({ href: links.demo, label: 'View live demo →' });
  if (links?.github)
    anchors.push({
      href: links.github,
      label: links.githubPublic ? 'View on GitHub →' : 'View on GitHub (private) →',
    });
  if (links?.video) anchors.push({ href: links.video, label: 'Watch video →' });

  const hasLinks = anchors.length > 0;

  return (
    <main>
      <div className="section-inner project-detail-header">
        <Link href="/projects" className="project-back-link">
          ← Back to projects
        </Link>
        <p className="project-detail-category">{labelFor(project.category)}</p>
        <h1 className="project-detail-title">{project.title}</h1>
        <p className="project-detail-summary">{project.summary}</p>
        {hasLinks && (
          <div className="project-detail-links">
            {anchors.map((link) => (
              <a
                key={link.label}
                className="btn btn-secondary"
                href={link.href}
                target="_blank"
                rel="noopener"
              >
                {link.label}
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
