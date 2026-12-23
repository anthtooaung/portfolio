import { useLayoutEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '@/lib/business';
import { animateSection, cancelSectionScroll, isSectionScrolling, registerSectionJump, scrollToSection } from '@/lib/sectionScroll';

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
    let activeIndex = 0;
    let jump: { from: number; to: number; anchor: number; progress: number } | undefined;
    let wheelUntil = 0;
    let gestureStart = window.scrollY;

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
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const index = jump?.from ?? Math.max(0, sections.findLastIndex(({ top }) => y >= top - .5));
      const current = sections[index];
      const destination = jump?.to ?? index + 1;
      const next = sections[destination];
      const progress = jump?.progress ?? (!reduced.matches && next
        ? clamp((y - current.end) / (next.top - current.end)) : 0);
      activeIndex = reduced.matches
        ? Math.max(0, sections.findLastIndex(({ top }) => top <= y + innerHeight * .35))
        : progress >= .5 ? destination : index;
      setActive(sections[activeIndex].element.id);

      for (const [i, section] of sections.entries()) {
        const { element } = section;
        const entering = i === destination;
        const switching = progress > 0 && (i === index || entering);
        const hidden = !reduced.matches && i !== index && !switching;
        element.classList.toggle('offstage', hidden);
        element.classList.toggle('section-switch', switching);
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
          element.style.setProperty('--presence', String(1 - Math.abs(motion)));
        } else {
          element.style.removeProperty('transform');
          element.style.removeProperty('--presence');
        }
        for (const item of section.items) {
          let phase = motion;
          if (!reduced.matches && section.end > section.top) {
            const entry = clamp((Math.min(item.top, section.end) - anchor - innerHeight * .68) / (innerHeight * .32));
            const exit = clamp(1 - (item.bottom - anchor) / Math.min(innerHeight * .23, item.bottom - item.top + 36));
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
      cancelSectionScroll();
      const from = activeIndex;
      const to = sections.findIndex(({ element }) => element === target);
      if (to < 0) return;
      if (from === to) {
        scrollToSection(sections[to].top);
        return;
      }
      const anchor = window.scrollY;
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

    function switchDirection(direction: number) {
      if (reduced.matches) return false;
      const y = window.scrollY;
      for (let i = 1; i < sections.length; i++) {
        const from = sections[i - 1].end;
        const to = sections[i].top;
        if (y < from - .5 || y > to + .5) continue;
        const target = direction > 0 ? to : from;
        if (Math.abs(y - target) < 1) continue;
        if (!isSectionScrolling()) scrollToSection(target);
        return true;
      }
      return false;
    }

    function wheel(event: WheelEvent) {
      if (event.ctrlKey || !event.cancelable || event.defaultPrevented ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        (event.target instanceof Element && event.target.closest('textarea, select, [role="dialog"]'))) return;
      const now = performance.now();
      if (now >= wheelUntil) gestureStart = window.scrollY;
      if (now < wheelUntil || switchDirection(Math.sign(event.deltaY))) {
        event.preventDefault();
        wheelUntil = now + 140;
      } else cancelSectionScroll();
    }

    function keydown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey ||
        (event.target instanceof Element && event.target.closest('input,textarea,select,button,[role="dialog"]'))) return;
      const direction = ['PageDown', 'ArrowDown'].includes(event.key) ? 1
        : ['PageUp', 'ArrowUp'].includes(event.key) ? -1 : 0;
      gestureStart = window.scrollY;
      if (direction && switchDirection(direction)) event.preventDefault();
      else if (direction || ['Home', 'End', ' '].includes(event.key)) cancelSectionScroll();
    }

    function touchstart() {
      cancelSectionScroll();
      gestureStart = window.scrollY;
    }

    function settle() {
      if (isSectionScrolling() || reduced.matches) return;
      const y = window.scrollY;
      const i = sections.findIndex(({ top }) => top > y + 1);
      if (i <= 0 || y <= sections[i - 1].end + 1) return;
      const start = sections[i - 1].end;
      const end = sections[i].top;
      const travel = y - gestureStart;
      const forward = Math.abs(travel) > 36 ? travel > 0 : y > (start + end) / 2;
      scrollToSection(forward ? end : start);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    const observer = new ResizeObserver(measure);
    for (const section of sections) observer.observe(section.element);
    measure();
    registerSectionJump(jumpTo);
    reduced.addEventListener('change', measure);
    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', keydown);
    window.addEventListener('touchstart', touchstart, { passive: true });
    window.addEventListener('pointerdown', cancelSectionScroll);
    window.addEventListener('scrollend', settle);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      registerSectionJump(undefined);
      cancelAnimationFrame(frame);
      cancelSectionScroll();
      observer.disconnect();
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('touchstart', touchstart);
      window.removeEventListener('pointerdown', cancelSectionScroll);
      window.removeEventListener('scrollend', settle);
      reduced.removeEventListener('change', measure);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', schedule);
      if (footer) footer.style.removeProperty('opacity');
      for (const { element, items } of sections) {
        element.classList.remove('offstage', 'section-switch');
        element.style.removeProperty('transform');
        element.style.removeProperty('--presence');
        element.style.removeProperty('margin-bottom');
        for (const { piece } of items) piece.style.removeProperty('--motion');
      }
    };
  }, [site, search]);
  return active;
}
