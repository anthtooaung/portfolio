const duration = 1150;
let frame = 0;
let onCancel: (() => void) | undefined;
let jump: ((target: HTMLElement) => void) | undefined;

export function registerSectionJump(handler: typeof jump) {
  jump = handler;
}

export function jumpToSection(target: HTMLElement) {
  if (!jump) return false;
  jump(target);
  return true;
}

export function cancelSectionScroll() {
  cancelAnimationFrame(frame);
  frame = 0;
  onCancel?.();
  onCancel = undefined;
}

export function isSectionScrolling() {
  return frame !== 0;
}

export function scrollToSection(top: number) {
  cancelSectionScroll();
  const from = window.scrollY;
  const distance = top - from;
  if (Math.abs(distance) < 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top, behavior: 'instant' });
    return;
  }
  animateSection((progress) => {
    window.scrollTo({ top: from + distance * progress, behavior: 'instant' });
  });
}

export function animateSection(update: (progress: number) => void, cancel?: () => void) {
  cancelSectionScroll();
  onCancel = cancel;
  const start = performance.now();
  function tick(now: number) {
    const t = Math.max(0, Math.min(1, (now - start) / duration));
    const progress = (1 - Math.cos(t * Math.PI)) / 2;
    update(progress);
    frame = t < 1 ? requestAnimationFrame(tick) : 0;
    if (!frame) onCancel = undefined;
  }
  frame = requestAnimationFrame(tick);
}
