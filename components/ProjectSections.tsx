import type { Project } from '@/lib/types';
import { groupByCategory } from '@/lib/categories';
import ProjectGrid from './ProjectGrid';

export default function ProjectSections({ projects }: { projects: Project[] }) {
  const groups = groupByCategory(projects);

  return (
    <div className="project-sections">
      {groups.map((group) => (
        <section
          key={group.slug}
          className="project-topic"
          aria-labelledby={`topic-${group.slug}`}
        >
          <h2 id={`topic-${group.slug}`} className="project-topic-heading">
            {group.label}
          </h2>
          <ProjectGrid projects={group.projects} />
        </section>
      ))}
    </div>
  );
}
