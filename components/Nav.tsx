import Link from 'next/link';
import ThemeToggle from './ThemeToggle';

export default function Nav() {
  return (
    <header className="nav" id="nav">
      <div className="nav-inner">
        <Link href="/#top" className="nav-name">
          <span className="nav-name-full">John Fritzel Macalisang</span>
          <span className="nav-name-short" aria-hidden="true">JFM</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <Link href="/#projects">Projects</Link>
          <Link href="/#tools">Tools</Link>
          <Link href="/#contact">Contact</Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
