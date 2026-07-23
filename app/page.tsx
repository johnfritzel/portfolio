import Link from 'next/link';
import Hero from '@/components/Hero';
import Tools from '@/components/Tools';
import ProjectGrid from '@/components/ProjectGrid';
import GitHubActivity from '@/components/GitHubActivity';
import Reveal from '@/components/Reveal';
import { getAllProjects } from '@/lib/projects';
import { groupByCategory } from '@/lib/categories';

export default function Home() {
  const projects = getAllProjects();
  const groups = groupByCategory(projects);
  // One representative card per category (prefer a featured project), so the
  // home grid signals breadth across disciplines instead of a flat top few.
  const showcase = groups.map((g) => g.projects.find((p) => p.featured) ?? g.projects[0]);

  return (
    <main id="top">
      <Reveal />

      <Hero />

      <section className="section" id="projects">
        <div className="section-inner reveal">
          <div className="section-head">
            <h2 className="section-heading">Selected Work</h2>
            <Link href="/projects" className="section-head-link">
              View all {projects.length} projects{' '}
              <span className="arrow" aria-hidden="true">→</span>
            </Link>
          </div>

          <nav className="projects-topic-nav" aria-label="Browse all work by area">
            {groups.map((group) => (
              <Link
                key={group.slug}
                href={`/projects#topic-${group.slug}`}
                className="projects-topic-chip"
              >
                {group.label}
                <span className="projects-topic-count">{group.projects.length}</span>
              </Link>
            ))}
          </nav>

          <ProjectGrid projects={showcase} />

          <div className="projects-cta-row">
            <a
              href="https://github.com/johnfritzel"
              target="_blank"
              rel="noopener"
              className="btn btn-secondary projects-view-all-btn"
            >
              Explore my Data Engineering &amp; Analytics projects here{' '}
              <span className="arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>

      <Tools />

      <section className="section" id="github-activity">
        <div className="section-inner reveal">
          <h2 className="section-heading">GitHub Activity</h2>
          <GitHubActivity />
        </div>
      </section>
    </main>
  );
}
