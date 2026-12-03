import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ScrollAntRuler } from '@/components/layout/ScrollAntRuler';

export function DefaultLayout() {
  const layoutRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const layout = layoutRef.current;
    if (!layout) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const night = layout.querySelector('.night-landscape');
      const sky = night?.getBoundingClientRect();
      const dusk = layout.querySelector('.dusk-transition');
      const duskRect = dusk?.getBoundingClientRect();
      const header = layout.querySelector<HTMLElement>('header');
      if (header) {
        const sampleY = header.getBoundingClientRect().bottom;
        const sections = Array.from(layout.querySelectorAll<HTMLElement>('.day-sky'));
        const section = sections.find((item) => {
          const bounds = item.getBoundingClientRect();
          return bounds.top <= sampleY && bounds.bottom > sampleY;
        });
        if (section) {
          const bounds = section.getBoundingClientRect();
          const palette = getComputedStyle(section);
          const position = Math.min(1, Math.max(0, (sampleY - bounds.top) / bounds.height));
          const start = palette.getPropertyValue('--sky-start').trim();
          const middle = palette.getPropertyValue('--sky-middle').trim();
          const end = palette.getPropertyValue('--sky-end').trim();
          const from = position < 0.5 ? start : middle;
          const to = position < 0.5 ? middle : end;
          const blend = (position < 0.5 ? position * 2 : (position - 0.5) * 2) * 100;
          header.style.setProperty('--day-sky-color', `color-mix(in srgb, ${to} ${blend.toFixed(2)}%, ${from})`);
          header.dataset.skySection = section.id;
        } else {
          const overNight = Boolean(sky && sky.top <= sampleY + 12);
          const overDusk = Boolean(duskRect && duskRect.top <= sampleY && !overNight);
          header.style.setProperty('--day-sky-color', overNight ? '#1c3444' : overDusk ? '#c8ced0' : '#f8f4e8');
          header.dataset.skySection = overNight || overDusk ? 'night' : 'home';
        }
      }
      layout.querySelectorAll<HTMLElement>('header, .carry-path, .trail-section-node').forEach((element) => {
        const rect = element.getBoundingClientRect();
        // Each fixed control follows the sky directly behind its own position.
        const isHeader = element.tagName === 'HEADER';
        const samplePoint = isHeader ? rect.bottom : rect.top + rect.height / 2;
        let progress = 0;
        if (sky && samplePoint >= sky.top - (isHeader ? 12 : 0)) {
          progress = 1;
        } else if (duskRect && duskRect.height > 0 && samplePoint > duskRect.top) {
          progress = Math.min(1, Math.max(0, (samplePoint - duskRect.top) / duskRect.height));
        }
        element.style.setProperty('--night-blend', `${(progress * 100).toFixed(2)}%`);
        element.dataset.overNight = progress > 0 ? 'true' : 'false';
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(layout);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [pathname]);

  const hideFooter = pathname.startsWith('/projects/');

  return (
    <div ref={layoutRef} className="relative flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only z-[200] rounded-[10px] border-2 border-moss bg-paper-card px-4 py-2.5 font-semibold text-ink shadow-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <ScrollAntRuler />
      {!hideFooter && <Footer />}
    </div>
  );
}
