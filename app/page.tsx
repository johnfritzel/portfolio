import Link from 'next/link';
import Hero from '@/components/Hero';
import Tools from '@/components/Tools';
import ProjectGrid from '@/components/ProjectGrid';
import GitHubActivity from '@/components/GitHubActivity';
import Reveal from '@/components/Reveal';
import { getAllProjects } from '@/lib/projects';

export default function Home() {
  const projects = getAllProjects();
  const featured = projects.filter((p) => p.featured);
  const showcase = featured.length > 0 ? featured : projects.slice(0, 6);

  return (
    <main id="top">
      <Reveal />

      <Hero />

      <section className="section" id="projects">
        <div className="section-inner reveal">
          <h2 className="section-heading">Selected Work</h2>
          <ProjectGrid projects={showcase} />
          <Link href="/projects" className="projects-view-all">
            View all projects <span className="arrow" aria-hidden="true">→</span>
          </Link>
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
