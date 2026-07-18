import Link from 'next/link';
import type { Project } from '@/lib/types';

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card" data-category={project.category}>
      <div className="project-card-body">
        <h3 className="project-title">{project.title}</h3>
        <p className="project-desc">{project.summary}</p>
      </div>

      <div className="project-card-foot">
        <ul className="project-tags">
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>

        <Link
          className="project-link project-card-link"
          href={`/projects/${project.slug}`}
          aria-label={`${project.title}: View case study`}
        >
          View case study <span className="arrow" aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
