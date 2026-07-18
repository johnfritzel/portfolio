'use client';

import { useEffect } from 'react';

/** Fades in `.reveal` elements as they scroll into view. Mounted on each page
 * that uses `.reveal` sections so it re-runs on client-side navigation. */
export default function Reveal() {
  useEffect(() => {
    const revealEls = document.querySelectorAll('.reveal');
    let io: IntersectionObserver | undefined;

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      revealEls.forEach((el) => el.classList.add('visible'));
    } else {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              io?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.15 },
      );
      revealEls.forEach((el) => io?.observe(el));
    }

    return () => io?.disconnect();
  }, []);

  return null;
}
