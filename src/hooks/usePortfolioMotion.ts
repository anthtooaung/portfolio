import { useLayoutEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '@/lib/business';
import { animateSection, cancelSectionScroll, registerSectionJump, scrollToSection } from '@/lib/sectionScroll';

const pieces = [
  '.heading-word', '.hero-portrait', '.hero-identity', '.hero p', '.hero .actions',
  '.about-intro p', '.about-intro .actions', '.skills h3', '.skill-row',
  '.credentials-heading', '.certificate-badges button', '.project', '.preview',
  '#contact > div > p', '#contact a[href^="mailto"]', '.services > a',
  '#contact details', '#request-form',
].join(', ');

function layoutTop(element: HTMLElement) {
  let top = 0;
  for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement | null) {
    top += node.offsetTop;
  }
  return top;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function usePortfolioMotion() {
  const [active, setActive] = useState('home');
  const { site } = useSite();
  const { search } = useLocation();
  useLayoutEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.portfolio-pages > section'),
      (element) => ({
        element, top: 0, end: 0,
        items: Array.from(element.querySelectorAll<HTMLElement>(pieces), (piece) => ({
          piece, top: 0, bottom: 0, previous: 0,
        })),
      }));
    if (!sections.length) return;
    const footer = document.querySelector('footer');
    let frame = 0;
    let wheelTarget = 0;
    const steps: { start: number; distance: number }[] = [];
    let activeIndex = -1;
    let jump: { from: number; to: number; anchor: number; progress: number } | undefined;
    // A long section scrolls normally from its top to its last screenful.
    // The interval after that belongs to its transition to the next section.
    function measure() {
      for (const section of sections) {
        section.top = layoutTop(section.element);
        section.end = section.top + Math.max(0, section.element.offsetHeight - innerHeight);
        for (const item of section.items) {
          item.top = layoutTop(item.piece);
          item.bottom = item.top + item.piece.offsetHeight;
        }
      }
      const last = sections[sections.length - 1];
      const space = innerHeight - last.element.offsetHeight - (footer?.offsetHeight ?? 0);
      last.element.style.marginBottom = Math.max(0, space) + 'px';
      render();
    }

    function render() {
      const y = Math.max(0, window.scrollY);
      const height = window.innerHeight;
      const index = jump?.from ?? Math.max(0, sections.findLastIndex(({ top }) => y >= top - .5));
      const current = sections[index];
      const destination = jump?.to ?? index + 1;
      const next = sections[destination];
      const progress = jump?.progress ?? (!reduced.matches && next
        ? clamp((y - current.end) / (next.top - current.end)) : 0);
      const nextActive = reduced.matches
        ? Math.max(0, sections.findLastIndex(({ top }) => top <= y + innerHeight * .35))
        : progress >= .5 ? destination : index;
      if (nextActive !== activeIndex) {
        activeIndex = nextActive;
        setActive(sections[activeIndex].element.id);
      }

      for (const [i, section] of sections.entries()) {
        const { element } = section;
        const entering = i === destination;
        const switching = progress > 0 && (i === index || entering);
        const hidden = !reduced.matches && i !== index && !switching;
        element.classList.toggle('offstage', hidden);
        element.classList.toggle('section-switch', switching);
        element.classList.toggle('scroll-transition', switching && !jump);
        element.classList.toggle('reading', switching && !jump && i === activeIndex);
        if (hidden) {
          element.style.removeProperty('transform');
          element.style.removeProperty('--presence');
          continue;
        }

        const anchor = switching ? (entering ? section.top : jump?.anchor ?? current.end) : y;
        const direction = destination > index ? 1 : -1;
        const motion = switching ? direction * (entering ? 1 - progress : -progress) : 0;
        if (switching) {
          element.style.transform = `translateY(${y - anchor}px)`;
        } else {
          element.style.removeProperty('transform');
        }
        if (switching) {
          element.style.setProperty('--presence', String(1 - Math.abs(motion)));
        } else {
          element.style.removeProperty('--presence');
        }
        for (const item of section.items) {
          let phase = motion;
          if (!reduced.matches && section.end > section.top) {
            const entry = clamp((Math.min(item.top, section.end) - anchor - height * .68) / (height * .32));
            const exit = clamp(1 - (item.bottom - anchor) / Math.min(height * .23, item.bottom - item.top + 36));
            if (entry || exit) phase = Math.abs(entry - exit) > Math.abs(motion) ? entry - exit : motion;
          }
          if (phase === item.previous) continue;
          item.previous = phase;
          if (phase === 0) item.piece.style.removeProperty('--motion');
          else item.piece.style.setProperty('--motion', String(phase));
        }
      }
      if (footer) {
        const last = sections.length - 1;
        const presence = index === last ? 1 - progress : destination === last ? progress : 0;
        footer.style.opacity = reduced.matches ? '' : String(presence);
      }
    }

    // Keep the outgoing view at its reading position. Move the document only
    // once, at the handoff, so skipped sections never enter the animation.
    function jumpTo(target: HTMLElement) {
      interrupt();
      const from = activeIndex;
      const to = sections.findIndex(({ element }) => element === target);
      if (to < 0) return;
      if (from === to) {
        scrollToSection(sections[to].top);
        return;
      }
      const anchor = Math.max(sections[from].top, Math.min(window.scrollY, sections[from].end));
      let landed = false;
      animateSection((progress) => {
        if (!landed && progress >= .5) {
          window.scrollTo({ top: sections[to].top, behavior: 'instant' });
          landed = true;
        }
        jump = progress < 1 ? { from, to, anchor, progress } : undefined;
        render();
      }, () => {
        jump = undefined;
        render();
      });
    }

    function interrupt() {
      steps.length = 0;
      cancelAnimationFrame(frame);
      frame = 0;
      cancelSectionScroll();

    }

    function keydown(event: KeyboardEvent) {
      if (['PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End', ' '].includes(event.key)) {
        interrupt();
      }
    }

    // Overlap wheel impulses so a new notch adds speed without restarting
    // the easing curve. Each impulse contributes exactly its original distance.
    function tick(now: number) {
      let pending = 0;
      for (const step of steps) {
        const t = clamp((now - step.start) / 360);
        pending += step.distance * (1 - t) ** 2 * (1 + 2 * t);
      }
      while (steps.length && now - steps[0].start >= 360) steps.shift();
      window.scrollTo({ top: wheelTarget - pending, behavior: 'instant' });
      frame = steps.length ? requestAnimationFrame(tick) : 0;
      render();
    }

    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.defaultPrevented || Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        (event.target instanceof Element && event.target.closest('textarea, select, [role="dialog"]'))) return;
      cancelSectionScroll();
      // Leave fine trackpad input, zoom and reduced motion to the browser.
      if (!event.cancelable || reduced.matches || (!event.deltaMode && Math.abs(event.deltaY) < 24)) {
        if (frame) interrupt();
        return;
      }
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
      const delta = event.deltaY * unit;
      if (steps.length && steps[0].distance * delta < 0) interrupt();
      if (!frame) wheelTarget = window.scrollY;
      const limit = document.documentElement.scrollHeight - innerHeight;
      const target = Math.max(0, Math.min(limit, wheelTarget + delta));
      if (target === wheelTarget) return;
      steps.push({ start: performance.now(), distance: target - wheelTarget });
      wheelTarget = target;
      if (!frame) frame = requestAnimationFrame(tick);
    }

    function schedule() {
      if (!frame) render();
    }
    const observer = new ResizeObserver(measure);
    for (const section of sections) observer.observe(section.element);
    measure();
    registerSectionJump(jumpTo);
    reduced.addEventListener('change', measure);
    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', keydown);
    window.addEventListener('touchstart', interrupt, { passive: true });
    window.addEventListener('pointerdown', interrupt);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      registerSectionJump(undefined);
      cancelAnimationFrame(frame);
      cancelSectionScroll();
      observer.disconnect();
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('touchstart', interrupt);
      window.removeEventListener('pointerdown', interrupt);
      reduced.removeEventListener('change', measure);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', schedule);
      if (footer) footer.style.removeProperty('opacity');
      for (const { element, items } of sections) {
        element.classList.remove('offstage', 'section-switch', 'scroll-transition', 'reading');
        element.style.removeProperty('transform');
        element.style.removeProperty('--presence');
        element.style.removeProperty('margin-bottom');
        for (const { piece } of items) piece.style.removeProperty('--motion');
      }
    };
  }, [site, search]);
  return active;
}
