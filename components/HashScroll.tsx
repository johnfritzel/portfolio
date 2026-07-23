'use client';

import { useEffect } from 'react';

/** Scrolls to the URL hash target on load and on hash changes.
 *
 * Next's App Router does not reliably scroll to a `#fragment` when you navigate
 * to this route from another page (e.g. the home page category chips linking to
 * `/projects#topic-<slug>`), so we do it explicitly. `scroll-margin-top` on the
 * targets keeps them clear of the fixed nav. */
export default function HashScroll() {
  useEffect(() => {
    function scrollToHash() {
      const { hash } = window.location;
      if (!hash) return;
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
    }

    scrollToHash();
    window.addEventListener('hashchange', scrollToHash);
    return () => window.removeEventListener('hashchange', scrollToHash);
  }, []);

  return null;
}
