import { useEffect, useState } from 'react';

export function useScrollSpy(sectionIds: string[], pathname: string) {
  const [activeId, setActiveId] = useState(sectionIds[0]);

  useEffect(() => {
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((element) => element !== null);
    if (!sections.length) return;

    function updateSection() {
      const marker = window.innerHeight * 0.35;
      const current = sections
        .filter((section) => section.getBoundingClientRect().top <= marker)
        .at(-1);
      setActiveId(current?.id ?? sectionIds[0]);
    }

    updateSection();
    window.addEventListener('scroll', updateSection, { passive: true });
    window.addEventListener('resize', updateSection);
    return () => {
      window.removeEventListener('scroll', updateSection);
      window.removeEventListener('resize', updateSection);
    };
  }, [sectionIds, pathname]);

  return activeId;
}
