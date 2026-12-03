import { useEffect, useRef, useState, type ElementType } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  EnvelopeSimple,
  FolderSimple,
  House,
  Images,
  MoonStars,
  User,
} from '@phosphor-icons/react';

interface SectionNode {
  id: string;
  label: string;
  icon: ElementType;
}

const HOME_SECTIONS: SectionNode[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'about', label: 'About', icon: User },
  { id: 'projects', label: 'Projects', icon: FolderSimple },
  { id: 'contact', label: 'Contact', icon: EnvelopeSimple },
  { id: 'footer', label: 'Footer', icon: MoonStars },
];

const PROJECT_SECTIONS: SectionNode[] = [
  { id: 'sec-snapshots', label: 'Snapshots', icon: Images },
  { id: 'sec-overview', label: 'Overview', icon: BookOpen },
  { id: 'sec-highlights', label: 'Highlights', icon: Compass },
  { id: 'sec-next', label: 'More', icon: ArrowRight },
];

type DrawFn = (
  facing: number,
  phase: number,
  walking: number,
  idleTime: number,
  nightGlow: number,
) => void;

const INK = '#2a1d14';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function createMrAntRenderer(canvas: HTMLCanvasElement): DrawFn | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  return function draw(
    facing: number,
    phase: number,
    walking: number,
    idleTime: number,
    nightGlow: number,
  ) {
    const size = canvas.width;
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2, size / 2);

    // Subtle warm firefly lantern aura when Mr.Ant enters the night sky section
    if (nightGlow > 0.02) {
      const aura = ctx.createRadialGradient(0, 0, size * 0.06, 0, 0, size * 0.44);
      aura.addColorStop(0, `rgba(255, 240, 178, ${(0.36 * nightGlow).toFixed(3)})`);
      aura.addColorStop(0.55, `rgba(238, 224, 152, ${(0.16 * nightGlow).toFixed(3)})`);
      aura.addColorStop(1, 'rgba(238, 224, 152, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.44, 0, Math.PI * 2);
      ctx.fill();
    }

    // Scale from 200x200 logical space to canvas pixels
    const scale = size / 200;
    ctx.scale(scale, scale);

    // Gentle body sway aligned with alternating tripod stride
    const bodySway = Math.sin(phase) * 0.045 * walking;
    ctx.rotate(facing + bodySway);

    // Soft grounded shadow under Mr.Ant
    ctx.save();
    ctx.fillStyle = `rgba(47, 38, 29, ${(0.14 * (1 - nightGlow * 0.5)).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(2, 10, 22, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 1. Six articulated legs with authentic alternating tripod gait
    // Tripod A (phase): Left-Front, Right-Mid, Left-Back
    // Tripod B (phase + PI): Right-Front, Left-Mid, Right-Back
    const legConfigs: {
      side: -1 | 1;
      group: 0 | 1;
      hip: [number, number];
      knee: [number, number];
      foot: [number, number];
      amp: number;
    }[] = [
      // Front pair
      { side: -1, group: 0, hip: [-11, -17], knee: [-28, -32], foot: [-36, -48], amp: 0.22 },
      { side: 1, group: 1, hip: [11, -17], knee: [28, -32], foot: [36, -48], amp: 0.22 },
      // Middle pair
      { side: -1, group: 1, hip: [-13, -1], knee: [-34, -4], foot: [-42, 11], amp: 0.19 },
      { side: 1, group: 0, hip: [13, -1], knee: [34, -4], foot: [42, 11], amp: 0.19 },
      // Back pair
      { side: -1, group: 0, hip: [-12, 15], knee: [-32, 31], foot: [-34, 52], amp: 0.21 },
      { side: 1, group: 1, hip: [12, 15], knee: [32, 31], foot: [34, 52], amp: 0.21 },
    ];

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const leg of legConfigs) {
      const swing =
        Math.sin(phase + leg.group * Math.PI) * leg.amp * walking * leg.side;
      const [hx, hy] = leg.hip;
      const [kx, ky] = leg.knee;
      const [fx, fy] = leg.foot;

      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(swing);
      ctx.translate(-hx, -hy);

      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(kx, ky);
      ctx.lineTo(fx, fy);
      ctx.stroke();

      // Tiny rounded foot pad
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 3.2, 2.2, leg.side * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Striped watercolor chestnut abdomen (gaster)
    ctx.save();
    const abdGrad = ctx.createRadialGradient(-5, 31, 3, 0, 39, 28);
    abdGrad.addColorStop(0, '#d8ab7a');
    abdGrad.addColorStop(0.55, '#ab7345');
    abdGrad.addColorStop(1, '#754827');
    ctx.fillStyle = abdGrad;
    ctx.beginPath();
    ctx.ellipse(0, 39, 20, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle storybook stripes clipped to abdomen
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(72, 41, 20, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 17, 25, Math.PI * 0.28, Math.PI * 0.72);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 29, 26, Math.PI * 0.26, Math.PI * 0.74);
    ctx.stroke();
    // Watercolor specular highlight on abdomen
    ctx.fillStyle = 'rgba(255, 245, 224, 0.34)';
    ctx.beginPath();
    ctx.ellipse(-7, 30, 5.5, 11, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.1;
    ctx.beginPath();
    ctx.ellipse(0, 39, 20, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 3. Petiole (waist node)
    ctx.fillStyle = '#9c683d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, 13, 7, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 4. Thorax beneath backpack
    const thoraxGrad = ctx.createRadialGradient(-4, -8, 2, 0, -5, 19);
    thoraxGrad.addColorStop(0, '#d6a978');
    thoraxGrad.addColorStop(0.65, '#a87144');
    thoraxGrad.addColorStop(1, '#7a4b29');
    ctx.fillStyle = thoraxGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -5, 14, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 5. Signature Mr.Ant Olive-Green Explorer Backpack + tucked woodland leaf
    ctx.save();
    const packBob = Math.sin(phase * 2) * 0.7 * walking;
    ctx.translate(0, packBob);

    // Cute tucked woodland leaf peeking from the right side of the pack
    const leafSway =
      Math.sin(idleTime * 1.9) * 0.06 + Math.sin(phase) * 0.14 * walking;
    ctx.save();
    ctx.translate(14, -2);
    ctx.rotate(0.45 + leafSway);
    ctx.fillStyle = '#7c9852';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(9, -8, 17, -2);
    ctx.quadraticCurveTo(9, 7, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#384e2d';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(13, -1.5);
    ctx.stroke();
    ctx.restore();

    // Olive shoulder straps hugging thorax
    ctx.strokeStyle = '#6f7e43';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-11, -15);
    ctx.quadraticCurveTo(-15, -7, -12, 2);
    ctx.moveTo(11, -15);
    ctx.quadraticCurveTo(15, -7, 12, 2);
    ctx.stroke();

    // Backpack body
    const packGrad = ctx.createLinearGradient(-15, -16, 15, 10);
    packGrad.addColorStop(0, '#c6cb85');
    packGrad.addColorStop(0.55, '#9ea762');
    packGrad.addColorStop(1, '#788446');
    ctx.fillStyle = packGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    drawRoundedRect(ctx, -15.5, -15, 31, 25, 8);
    ctx.fill();
    ctx.stroke();

    // Backpack top flap seam + warm terracotta/dandelion clasp
    ctx.strokeStyle = 'rgba(42, 29, 20, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14.5, -5);
    ctx.quadraticCurveTo(0, 2, 14.5, -5);
    ctx.stroke();

    // Small center strap + brass buckle
    ctx.fillStyle = '#8c5a37';
    drawRoundedRect(ctx, -3, -8, 6, 12, 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#e8c05a';
    drawRoundedRect(ctx, -3.5, -3.5, 7, 4.5, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 6. Expressive curved antennae (gentle idle sway + lively stride bounce)
    const antIdleL = Math.sin(idleTime * 2.1) * 0.05;
    const antIdleR = Math.sin(idleTime * 2.1 + 1.1) * 0.05;
    const antWalk = Math.sin(phase) * 0.1 * walking;

    for (const side of [-1, 1] as const) {
      const sway = (side === -1 ? antIdleL : antIdleR) + antWalk * side;
      ctx.save();
      ctx.translate(side * 7, -48);
      ctx.rotate(sway);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.7;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * 4, -14, side * 15, -24);
      ctx.stroke();

      // Signature rounded chestnut tip bulb
      ctx.fillStyle = '#8c5a37';
      ctx.beginPath();
      ctx.arc(side * 15.5, -24.5, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f3d8a0';
      ctx.beginPath();
      ctx.arc(side * 14.7, -25.4, 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 7. Friendly storybook head
    ctx.save();
    const headGrad = ctx.createRadialGradient(-6, -38, 3, 0, -34, 23);
    headGrad.addColorStop(0, '#dfb385');
    headGrad.addColorStop(0.6, '#b47d4e');
    headGrad.addColorStop(1, '#7e4f2c');
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.1;
    ctx.beginPath();
    ctx.ellipse(0, -34, 20.5, 18.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft watercolor crown highlight
    ctx.fillStyle = 'rgba(255, 246, 228, 0.32)';
    ctx.beginPath();
    ctx.ellipse(-6, -32, 6, 8, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Expressive storybook eyes peeking near the front rim
    for (const side of [-1, 1] as const) {
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(side * 9.5, -45.5, 5.4, 4.4, side * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pupil looking ahead along the trail
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(side * 9.3, -46.8, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Tiny catchlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(side * 8.6, -47.6, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.restore();
  };
}

export function ScrollAntRuler() {
  const { pathname } = useLocation();
  const pathRef = useRef<HTMLDivElement>(null);
  const antRef = useRef<HTMLDivElement>(null);
  const walkedLineRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [reachedIndex, setReachedIndex] = useState<number | null>(0);

  const trackedSections =
    pathname === '/'
      ? HOME_SECTIONS
      : pathname.startsWith('/projects/')
        ? PROJECT_SECTIONS
        : null;

  useEffect(() => {
    if (!trackedSections) return;
    const activeSections = trackedSections;

    const root = document.documentElement;
    const pathEl = pathRef.current;
    const antEl = antRef.current;
    const walkedEl = walkedLineRef.current;
    const spriteEl = canvasRef.current;
    if (!pathEl || !antEl || !walkedEl || !spriteEl) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const draw = createMrAntRenderer(spriteEl);
    if (!draw) return;

    pathEl.hidden = false;

    let pageStops: number[] = [];
    const stopFractions: number[] = activeSections.map(
      (_, idx) => idx / Math.max(1, activeSections.length - 1),
    );
    let maxScroll = 0;
    let span = 0;
    let current = 0;
    let position = 0;
    let facing = Math.PI;
    let heading = facing;
    let gait = 0;
    let phase = 0;
    let frame = 0;
    let last = 0;
    let cancelled = false;
    let dragging = false;
    let grabOffsetY = 0;

    function scrollYToFraction(y: number): number {
      if (maxScroll <= 0 || pageStops.length < 2) return 0;
      const clamped = Math.min(maxScroll, Math.max(0, y));
      for (let i = 0; i < pageStops.length - 1; i++) {
        const startY = pageStops[i];
        const endY = pageStops[i + 1];
        if (clamped <= endY || i === pageStops.length - 2) {
          const seg = endY - startY;
          const t = seg > 0 ? (clamped - startY) / seg : 0;
          return (
            stopFractions[i] + t * (stopFractions[i + 1] - stopFractions[i])
          );
        }
      }
      return 1;
    }

    function fractionToScrollY(frac: number): number {
      if (maxScroll <= 0 || pageStops.length < 2) return 0;
      const clamped = Math.min(1, Math.max(0, frac));
      for (let i = 0; i < stopFractions.length - 1; i++) {
        const startF = stopFractions[i];
        const endF = stopFractions[i + 1];
        if (clamped <= endF || i === stopFractions.length - 2) {
          const seg = endF - startF;
          const t = seg > 0 ? (clamped - startF) / seg : 0;
          return pageStops[i] + t * (pageStops[i + 1] - pageStops[i]);
        }
      }
      return maxScroll;
    }

    function positionTrail() {
      if (!pathEl || !antEl) return;
      const siteHeader = document.querySelector('header');
      const headerHeight = siteHeader ? siteHeader.offsetHeight : 68;
      root.style.setProperty('--trail-header', `${headerHeight}px`);
      maxScroll = Math.max(1, root.scrollHeight - root.clientHeight);
      // Match `scroll-padding-top: 69px` so landing on any section centers Mr.Ant on its node
      const startsAt = headerHeight + 1;

      const rawStops = activeSections.map(({ id }, index) => {
        if (index === 0) return 0;
        if (index === activeSections.length - 1) return maxScroll;
        const section = document.getElementById(id);
        if (!section) return (index / (activeSections.length - 1)) * maxScroll;
        return Math.min(
          maxScroll,
          Math.max(
            0,
            section.getBoundingClientRect().top + window.scrollY - startsAt,
          ),
        );
      });

      // Guarantee monotonic stops so piecewise-linear mapping is always smooth
      pageStops = rawStops.reduce<number[]>((acc, stop, idx) => {
        const prev = idx > 0 ? acc[idx - 1] : 0;
        acc.push(Math.max(prev, stop));
        return acc;
      }, []);

      span = Math.max(0, pathEl.clientHeight - antEl.clientHeight);
      const halfCarrier = antEl.clientHeight / 2;

      // Space all section milestones evenly along the ruler
      nodeRefs.current.forEach((btn, idx) => {
        if (!btn) return;
        const y = halfCarrier + stopFractions[idx] * span;
        btn.style.top = `${y.toFixed(1)}px`;
      });

      schedule();
    }

    function findPosition() {
      const targetPos = scrollYToFraction(window.scrollY) * span;
      let sectionIndex = 0;
      for (let i = 1; i < pageStops.length - 1; i++) {
        if (window.scrollY + 12 >= pageStops[i]) sectionIndex = i;
      }
      if (window.scrollY + 8 >= maxScroll && maxScroll > 0) {
        sectionIndex = activeSections.length - 1;
      }
      // Keep the active label in sync whenever Mr.Ant is blooming on a milestone node
      for (let i = 0; i < stopFractions.length; i++) {
        if (Math.abs(targetPos - stopFractions[i] * span) <= 28) {
          sectionIndex = i;
          break;
        }
      }
      if (sectionIndex !== current) {
        current = sectionIndex;
        setActiveIndex(current);
      }
      return targetPos;
    }

    function onAntPointerDown(e: PointerEvent) {
      if (!antEl || !pathEl || e.button !== 0) return;
      e.preventDefault();
      dragging = true;
      antEl.dataset.dragging = 'true';
      document.body.style.userSelect = 'none';
      const antRect = antEl.getBoundingClientRect();
      grabOffsetY = e.clientY - (antRect.top + antRect.height / 2);
      try {
        antEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }

    function onAntPointerMove(e: PointerEvent) {
      if (!dragging || !pathEl || !antEl || span <= 0) return;
      const pathRect = pathEl.getBoundingClientRect();
      const halfCarrier = antEl.clientHeight / 2;
      const rawPos = e.clientY - pathRect.top - halfCarrier - grabOffsetY;
      const clampedPos = Math.min(span, Math.max(0, rawPos));
      const frac = clampedPos / span;
      window.scrollTo({ top: fractionToScrollY(frac), behavior: 'instant' });
      schedule();
    }

    function onAntPointerUp(e: PointerEvent) {
      if (!dragging || !antEl) return;
      dragging = false;
      delete antEl.dataset.dragging;
      document.body.style.userSelect = '';
      try {
        if (antEl.hasPointerCapture(e.pointerId)) {
          antEl.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
      schedule();
    }

    function updateNodeStates() {
      const antFraction = span > 0 ? position / span : 0;
      let currentReached: number | null = null;

      nodeRefs.current.forEach((btn, idx) => {
        if (!btn) return;
        const nodeFrac = stopFractions[idx] ?? 0;
        const distPx = Math.abs(position - nodeFrac * span);

        if (distPx <= 28) {
          btn.dataset.state = 'blooming';
          currentReached = idx;
        } else if (antFraction > nodeFrac + 0.02) {
          btn.dataset.state = 'sprouted';
        } else {
          btn.dataset.state = 'upcoming';
        }
      });

      setReachedIndex((prev) =>
        prev !== currentReached ? currentReached : prev,
      );
    }

    function computeNightGlow(): number {
      if (!antEl) return 0;
      const night = document.querySelector('.night-landscape');
      if (!night) return 0;
      const sky = night.getBoundingClientRect();
      const rect = antEl.getBoundingClientRect();
      const centerY = rect.top + rect.height / 2;
      return Math.min(1, Math.max(0, (centerY - sky.top) / (sky.height * 0.42)));
    }

    function paint(time: number) {
      if (!antEl || !walkedEl) return;
      const offset = `${position.toFixed(2)}px`;
      antEl.style.transform = `translate3d(-50%, ${offset}, 0)`;
      walkedEl.style.height = `${Math.max(0, position).toFixed(1)}px`;
      const idleSeconds = reduceMotion.matches ? 0 : time * 0.001;
      draw?.(facing, phase, gait, idleSeconds, computeNightGlow());
    }

    function update(time: number) {
      frame = 0;
      if (cancelled) return;
      const dt = last ? Math.min(48, time - last) : 17;
      last = time;
      const target = findPosition();

      if (reduceMotion.matches) {
        position = target;
        gait = 0;
        updateNodeStates();
        paint(time);
        last = 0;
        return;
      }

      const remaining = target - position;
      if (Math.abs(remaining) > 1.3) {
        heading = remaining > 0 ? Math.PI : 0;
      }

      const step =
        Math.abs(remaining) < 0.24
          ? remaining
          : remaining * (1 - Math.exp(-dt / 87));
      position += step;
      const travel = Math.abs(step);
      const strength = travel > 0.052 ? Math.min(1, 0.45 + 0.36 * travel) : 0;
      gait += (strength - gait) * (1 - Math.exp(-dt / 85));

      updateNodeStates();

      phase += travel * 0.34;
      const angle = Math.atan2(
        Math.sin(heading - facing),
        Math.cos(heading - facing),
      );
      facing += angle * (1 - Math.exp(-dt / 95));
      paint(time);

      if (
        Math.abs(target - position) > 0.16 ||
        gait > 0.018 ||
        Math.abs(angle) > 0.02
      ) {
        schedule();
      } else {
        last = 0;
      }
    }

    function schedule() {
      if (!frame && !cancelled) {
        frame = requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', positionTrail, { passive: true });
    reduceMotion.addEventListener('change', schedule);
    antEl.addEventListener('pointerdown', onAntPointerDown);
    antEl.addEventListener('pointermove', onAntPointerMove);
    antEl.addEventListener('pointerup', onAntPointerUp);
    antEl.addEventListener('pointercancel', onAntPointerUp);

    const resizeObserver =
      'ResizeObserver' in window
        ? new ResizeObserver(positionTrail)
        : null;
    if (resizeObserver) resizeObserver.observe(document.body);

    positionTrail();
    position = findPosition();
    updateNodeStates();
    paint(performance.now());
    schedule();

    return () => {
      cancelled = true;
      if (frame) cancelAnimationFrame(frame);
      document.body.style.userSelect = '';
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', positionTrail);
      reduceMotion.removeEventListener('change', schedule);
      antEl.removeEventListener('pointerdown', onAntPointerDown);
      antEl.removeEventListener('pointermove', onAntPointerMove);
      antEl.removeEventListener('pointerup', onAntPointerUp);
      antEl.removeEventListener('pointercancel', onAntPointerUp);
      resizeObserver?.disconnect();
    };
  }, [pathname]);

  if (!trackedSections) return null;

  const scrollToSection = (id: string) => {
    if (id === 'footer') {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: 'smooth',
      });
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div ref={pathRef} className="carry-path" aria-hidden="true" hidden>
      {/* Subtle dashed field-journal guide connecting all milestones */}
      <div className="trail-guide-line" />

      {/* Walked ant footprints trail behind Mr.Ant */}
      <div ref={walkedLineRef} className="footprint-walked-line" />

      {/* Woodland milestone checkpoints along the trail */}
      {trackedSections.map(({ id, label, icon: Icon }, idx) => {
        const isBlooming = reachedIndex === idx;
        const isActive = activeIndex === idx;
        return (
          <button
            key={id}
            ref={(el) => {
              nodeRefs.current[idx] = el;
            }}
            type="button"
            tabIndex={-1}
            data-state={idx === 0 ? 'blooming' : 'upcoming'}
            data-active={isActive ? 'true' : 'false'}
            data-section={id}
            onClick={() => scrollToSection(id)}
            title={`Jump to ${label}`}
            className="trail-section-node"
          >
            <Icon
              weight={isBlooming || isActive ? 'fill' : 'duotone'}
              className="size-4 transition-transform duration-300"
            />
            <span className="trail-leaf-sprout" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="currentColor" className="size-3">
                <path d="M13.8 2.2C9.5 2 5.4 4.2 3.6 8.1c-.9 1.9-1.1 4.1-.7 5.7.1.3.4.5.7.4.3-.1.5-.4.4-.7-.3-1.1-.1-2.6.5-4.1 1.4-.4 3.1-.7 4.7-1.5 2.7-1.3 4.4-3.5 4.8-5.3.1-.2-.1-.4-.2-.4z" />
              </svg>
            </span>
            <span className="trail-node-label" aria-hidden="true">
              {label}
            </span>
          </button>
        );
      })}

      {/* Mr.Ant Explorer walking along the journal trail — hold & drag to scroll */}
      <div
        ref={antRef}
        className="carry-ant"
        title="Hold and drag Mr.Ant to scroll"
      >
        <canvas ref={canvasRef} width={200} height={200} />
      </div>
    </div>
  );
}
