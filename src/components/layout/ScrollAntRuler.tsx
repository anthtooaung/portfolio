import { useEffect, useRef, useState, type ElementType } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Briefcase,
  House,
  MoonStars,
  Notebook,
  User,
} from '@phosphor-icons/react';

interface SectionNode {
  id: string;
  label: string;
  icon: ElementType;
}

const TRACKED_SECTIONS: SectionNode[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'about', label: 'About', icon: User },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'content', label: 'Content', icon: Notebook },
  { id: 'footer', label: 'Footer', icon: MoonStars },
];

type DrawFn = (facing: number, phase: number, walking: number) => void;

interface LegLayer {
  image: HTMLCanvasElement;
  joint: [number, number];
  side: number;
}

function makeScrollSprite(
  canvas: HTMLCanvasElement,
  source: string,
): Promise<DrawFn | null> {
  const context = canvas.getContext('2d');
  if (!context) return Promise.resolve(null);

  const image = new Image();
  image.src = source;

  return image
    .decode()
    .then(() => {
      const cutout = document.createElement('canvas');
      cutout.width = 180;
      cutout.height = 262;
      const sheet = cutout.getContext('2d', { willReadFrequently: true });
      if (!sheet) return null;

      sheet.drawImage(image, 230, 42, 180, 262, 0, 0, 180, 262);
      const pixels = sheet.getImageData(0, 0, 180, 262);
      for (let i = 0; i < pixels.data.length; i += 4) {
        const lightness = Math.min(
          pixels.data[i],
          pixels.data[i + 1],
          pixels.data[i + 2],
        );
        pixels.data[i + 3] *= Math.min(
          1,
          Math.max(0, (223 - lightness) / 36),
        );
      }
      sheet.putImageData(pixels, 0, 0);

      const legShapes: {
        joint: [number, number];
        points: [number, number][];
      }[] = [
        {
          joint: [306, 156],
          points: [
            [310, 151],
            [307, 163],
            [266, 151],
            [237, 112],
            [247, 101],
            [262, 104],
            [282, 140],
          ],
        },
        {
          joint: [304, 172],
          points: [
            [311, 164],
            [310, 180],
            [279, 187],
            [253, 228],
            [236, 221],
            [244, 203],
            [270, 173],
          ],
        },
        {
          joint: [307, 198],
          points: [
            [311, 190],
            [318, 208],
            [284, 239],
            [279, 286],
            [258, 297],
            [256, 284],
            [271, 274],
            [271, 234],
          ],
        },
      ];

      function shapePath(
        g: CanvasRenderingContext2D,
        points: [number, number][],
      ) {
        g.beginPath();
        points.forEach(([x, y], i) => {
          if (i === 0) g.moveTo(x - 230, y - 42);
          else g.lineTo(x - 230, y - 42);
        });
        g.closePath();
      }

      const body = document.createElement('canvas');
      body.width = cutout.width;
      body.height = cutout.height;
      const center = body.getContext('2d');
      if (!center) return null;

      center.drawImage(cutout, 0, 0);
      center.globalCompositeOperation = 'destination-out';

      const legs: LegLayer[] = [];
      for (const side of [1, -1]) {
        const mirror = ([x, y]: [number, number]): [number, number] => [
          side === 1 ? x : 639 - x,
          y,
        ];
        for (const leg of legShapes) {
          const points = leg.points.map(mirror);
          shapePath(center, points);
          center.fill();

          const layer = document.createElement('canvas');
          layer.width = cutout.width;
          layer.height = cutout.height;
          const paint = layer.getContext('2d');
          if (paint) {
            shapePath(paint, points);
            paint.clip();
            paint.drawImage(cutout, 0, 0);
            legs.push({ image: layer, joint: mirror(leg.joint), side });
          }
        }
      }

      return function draw(facing: number, phase: number, walking: number) {
        const size = canvas.width;
        context.clearRect(0, 0, size, size);
        context.save();
        context.translate(size / 2, size / 2);
        context.rotate(facing + Math.sin(phase * 2) * 0.035 * walking);
        context.scale(size / 291, size / 291);
        context.translate(-90, -131);

        if (walking < 0.025) {
          context.drawImage(cutout, 0, 0);
        } else {
          legs.forEach((leg, i) => {
            const [x, y] = leg.joint;
            const swing =
              Math.sin(phase + i * Math.PI) *
              walking *
              (0.13 + (i % 3) * 0.025);

            context.save();
            context.translate(x - 230, y - 42);
            context.rotate(swing * leg.side);
            context.translate(230 - x, 42 - y);
            context.drawImage(leg.image, 0, 0);
            context.restore();
          });
          context.drawImage(body, 0, 0);
        }
        context.restore();
      };
    })
    .catch(() => null);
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

  useEffect(() => {
    if (pathname !== '/') return;

    const root = document.documentElement;
    const pathEl = pathRef.current;
    const antEl = antRef.current;
    const walkedEl = walkedLineRef.current;
    const spriteEl = canvasRef.current;
    if (!pathEl || !antEl || !walkedEl || !spriteEl) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let draw: DrawFn | null = null;
    let pageStops: number[] = [];
    let stopFractions: number[] = [0, 0.25, 0.5, 0.75, 1];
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

    function positionTrail() {
      if (!pathEl || !antEl) return;
      const siteHeader = document.querySelector('header');
      const headerHeight = siteHeader ? siteHeader.offsetHeight : 68;
      root.style.setProperty('--trail-header', `${headerHeight}px`);
      maxScroll = Math.max(1, root.scrollHeight - root.clientHeight);
      const startsAt = headerHeight + 79;

      pageStops = TRACKED_SECTIONS.map(({ id }, index) => {
        if (index === 0) return 0;
        if (index === TRACKED_SECTIONS.length - 1) return maxScroll;
        const section = document.getElementById(id);
        if (!section) return (index / (TRACKED_SECTIONS.length - 1)) * maxScroll;
        return Math.min(
          maxScroll,
          Math.max(
            0,
            section.getBoundingClientRect().top + window.scrollY - startsAt,
          ),
        );
      });

      // Space section icons along the full footprint line at their scroll stop fractions
      stopFractions = pageStops.map((stop, idx) => {
        if (idx === 0) return 0;
        if (idx === TRACKED_SECTIONS.length - 1) return 1;
        return Math.min(0.88, Math.max(0.08, stop / maxScroll));
      });

      span = Math.max(0, pathEl.clientHeight - antEl.clientHeight);
      const halfCarrier = antEl.clientHeight / 2;

      nodeRefs.current.forEach((btn, idx) => {
        if (!btn) return;
        const y = halfCarrier + stopFractions[idx] * span;
        btn.style.top = `${y.toFixed(1)}px`;
      });

      schedule();
    }

    function findPosition() {
      let sectionIndex = 0;
      for (let i = 1; i < pageStops.length - 1; i++) {
        if (window.scrollY + 8 >= pageStops[i]) sectionIndex = i;
      }
      if (window.scrollY + 24 >= maxScroll && maxScroll > 0) {
        sectionIndex = TRACKED_SECTIONS.length - 1;
      }
      if (sectionIndex !== current) {
        current = sectionIndex;
        setActiveIndex(current);
      }
      const fraction =
        maxScroll > 0
          ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
          : 0;
      return fraction * span;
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

    function paint() {
      if (!antEl || !walkedEl) return;
      const offset = `${position.toFixed(2)}px`;
      antEl.style.transform = `translate3d(-50%, ${offset}, 0)`;
      walkedEl.style.height = `${Math.max(0, position).toFixed(1)}px`;
      draw?.(facing, phase, gait);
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
        paint();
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
      const strength = travel > 0.052 ? Math.min(1, 0.45 + 0.4 * travel) : 0;
      gait += (strength - gait) * (1 - Math.exp(-dt / 80));

      updateNodeStates();

      phase += travel * 0.38;
      const angle = Math.atan2(
        Math.sin(heading - facing),
        Math.cos(heading - facing),
      );
      facing += angle * (1 - Math.exp(-dt / 92));
      paint();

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

    const mainEl = document.querySelector('main');
    const resizeObserver =
      'ResizeObserver' in window && mainEl
        ? new ResizeObserver(positionTrail)
        : null;
    if (resizeObserver && mainEl) resizeObserver.observe(mainEl);

    positionTrail();

    makeScrollSprite(spriteEl, '/assets/ant-carrier.png').then((renderer) => {
      if (cancelled || !renderer) return;
      draw = renderer;
      pathEl.hidden = false;
      positionTrail();
      position = findPosition();
      updateNodeStates();
      paint();
      schedule();
    });

    return () => {
      cancelled = true;
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', positionTrail);
      reduceMotion.removeEventListener('change', schedule);
      resizeObserver?.disconnect();
    };
  }, [pathname]);

  if (pathname !== '/') return null;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div ref={pathRef} className="carry-path" aria-hidden="true" hidden>
      {/* Walked ant footprints trail behind the ant */}
      <div ref={walkedLineRef} className="footprint-walked-line" />

      {/* Woodland milestone checkpoints along the footprint trail */}
      {TRACKED_SECTIONS.map(({ id, label, icon: Icon }, idx) => {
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

      {/* Walking Ant (100% uncovered so its head, eyes, and antennae are always clear) */}
      <div ref={antRef} className="carry-ant">
        <canvas ref={canvasRef} width={180} height={180} />
      </div>
    </div>
  );
}
