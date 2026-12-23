import { cancelSectionScroll, jumpToSection, scrollToSection } from '@/lib/sectionScroll';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function ScrollToTop() {
  const { hash, key } = useLocation();
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (!target) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches || !target.closest('.portfolio-pages')) {
      target.scrollIntoView({ behavior: 'instant' });
      return;
    }
    if (target.matches('.portfolio-pages > section') && jumpToSection(target)) {
      return cancelSectionScroll;
    }
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const end = document.documentElement.scrollHeight - window.innerHeight;
    // Use layout coordinates so a moving form or heading never shifts its own anchor.
    let top = 0;
    for (let node: HTMLElement | null = target; node; node = node.offsetParent as HTMLElement | null) {
      top += node.offsetTop;
    }
    const to = Math.max(0, Math.min(end, top - margin));
    scrollToSection(to);
    return cancelSectionScroll;
  }, [hash, key]);
  return null;
}
