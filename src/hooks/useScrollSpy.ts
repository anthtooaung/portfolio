import { useEffect, useState } from 'react';

interface UseScrollSpyOptions {
  syncHash?: boolean;
}

/**
 * Tracks which section (by ID) is in the viewport using IntersectionObserver.
 * The rootMargin shrinks the observation band so sections only become
 * "active" when they're roughly centered in the viewport.
 */
export function useScrollSpy(
  sectionIds: string[],
  pathname: string,
  options: UseScrollSpyOptions = {},
) {
  const { syncHash = false } = options;
  const [activeId, setActiveId] = useState(() => {
    const hashId = window.location.hash.slice(1);
    return sectionIds.includes(hashId) ? hashId : sectionIds[0];
  });

  useEffect(() => {
    const visible = new Set<string>();
    let hasInitialized = false;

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

          if (syncHash && hasInitialized) {
            const nextHash = `#${nextActive}`;
            if (window.location.hash !== nextHash) {
              const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`;
              window.history.replaceState(window.history.state, '', nextUrl);
            }
          }
        }

        hasInitialized = true;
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
  }, [sectionIds, pathname, syncHash]);

  return activeId;
}
