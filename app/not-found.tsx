import Link from 'next/link';

export default function NotFound() {
  return (
    <main>
      <div className="section-inner project-detail-header">
        <h1 className="project-detail-title">Page not found</h1>
        <p className="project-detail-summary">
          The page you're looking for doesn't exist.
        </p>
        <div className="project-detail-links">
          <Link href="/#projects" className="btn btn-secondary">
            ← Back to projects
          </Link>
        </div>
      </div>
    </main>
  );
}
