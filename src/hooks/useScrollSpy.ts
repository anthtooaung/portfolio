import { useEffect, useState } from 'react';

/**
 * Tracks which section (by ID) is in the viewport using IntersectionObserver.
 * The rootMargin shrinks the observation band so sections only become
 * "active" when they're roughly centered in the viewport.
 */
export function useScrollSpy(sectionIds: string[], pathname: string) {
  const [activeId, setActiveId] = useState(sectionIds[0]);

  useEffect(() => {
    const visible = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visible.add(entry.target.id);
          } else {
            visible.delete(entry.target.id);
          }
        });

        const nextActive = sectionIds.find((id) => visible.has(id));
        if (nextActive) {
          setActiveId(nextActive);
        }
      },
      {
        root: null,
        rootMargin: '-40% 0px -40% 0px',
        threshold: [0],
      },
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sectionIds, pathname]);

  return activeId;
}
