'use client';

import { useEffect } from 'react';

/** Nav gains a `.scrolled` shadow past 8px. Lives in the root layout so it
 * keeps working across client-side navigation between routes. */
export default function NavScroll() {
  useEffect(() => {
    const nav = document.getElementById('nav');
    const updateNav = () => nav?.classList.toggle('scrolled', window.scrollY > 8);
    window.addEventListener('scroll', updateNav, { passive: true });
    updateNav();
    return () => window.removeEventListener('scroll', updateNav);
  }, []);

  return null;
}
