import type { Metadata } from 'next';
import ProjectSections from '@/components/ProjectSections';
import Reveal from '@/components/Reveal';
import HashScroll from '@/components/HashScroll';
import { getAllProjects } from '@/lib/projects';

export const metadata: Metadata = {
  title: 'All Work',
  description: 'Every project, grouped by platform and discipline.',
};

export default function ProjectsPage() {
  const projects = getAllProjects();

  return (
    <main id="top">
      <Reveal />
      <HashScroll />

      <section className="section" id="projects">
        <div className="section-inner reveal">
          <h1 className="section-heading">All Work</h1>
          <ProjectSections projects={projects} />
        </div>
      </section>
    </main>
  );
}
