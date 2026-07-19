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

  // Repos are private by default; only link out to GitHub when explicitly public.
  const anchors: Array<{ href: string; label: string }> = [];
  if (links?.demo) anchors.push({ href: links.demo, label: 'View live demo →' });
  if (links?.github && links.githubPublic)
    anchors.push({ href: links.github, label: 'View on GitHub →' });
  if (links?.video) anchors.push({ href: links.video, label: 'Watch video →' });

  const showPrivateRepo = Boolean(links?.github) && !links?.githubPublic;
  const hasLinks = anchors.length > 0 || showPrivateRepo;

  return (
    <main>
      <div className="section-inner project-detail-header">
        <Link href="/#projects" className="project-back-link">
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
            {showPrivateRepo && (
              <span
                className="project-link-private"
                title="Source is in a private repository. Available on request."
              >
                <svg
                  className="lock-icon"
                  viewBox="0 0 24 24"
                  width="15"
                  height="15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="4" y="11" width="16" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
                Private repository
                <span className="project-link-private-note"> · available on request</span>
              </span>
            )}
          </div>
        )}
      </div>
      <div className="section">
        <div className="section-inner project-detail-body">{content}</div>
      </div>
    </main>
  );
}
