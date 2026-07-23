import Image from 'next/image';

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-inner reveal">
        <Image
          src="/img/profile.png"
          alt="Portrait of John Fritzel Macalisang"
          className="hero-photo"
          width={168}
          height={168}
          priority
        />
        <h1 className="hero-name">John Fritzel Macalisang</h1>
        <p className="hero-title">
          <span className="hero-title-role">AI Solutions Architect</span>
        </p>
        <p className="hero-tagline">
          Building automation systems and data pipelines that eliminate repetitive work and
          connect business-critical tools.
        </p>
        <div className="hero-actions">
          <a href="#projects" className="btn btn-primary">
            View selected work
          </a>
          <a href="#contact" className="btn btn-secondary">
            Get in touch
          </a>
        </div>
      </div>
    </section>
  );
}
