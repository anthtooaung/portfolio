import { useEffect, useRef, useState, type CSSProperties } from 'react';

type Scene = 'wind' | 'rain' | 'campfire' | 'dream';
type Props = { scene: Scene };

/** Ambient motion spans its section, behind all content and controls. */
export function SectionAtmosphere({ scene }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '120px 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const count = { wind: 12, rain: 32, campfire: 16, dream: 24 }[scene];
  const points = Array.from({ length: count }, (_, index) => [
    3 + (index * 37) % 94,
    scene === 'wind' ? -5
      : scene === 'campfire' ? 45 + (index * 13) % 48
      : 5 + (index * 23) % 86,
  ]);
  return (
    <div ref={ref} className="section-atmosphere scene-effects" data-scene={scene} data-visible={visible} aria-hidden="true">
        {points.map(([x, y], index) => {
          const duration = scene === 'wind' ? 18 + index % 4 * 2
            : scene === 'rain' ? 2 + index % 3 * 0.4
            : 5 + index % 3;
          // Start partway through each cycle so the scene is populated on arrival.
          const phase = -(0.15 + (index * 0.137) % 0.65) * duration;
          return (
            <i key={index} className={`scene-particle scene-${scene}`} style={{ left: `${x}%`, top: `${y}%`, '--phase': `${phase}s`, '--drift': `${index % 2 ? 12 : -9}px`, '--speed': `${duration}s` } as CSSProperties} />
          );
        })}
        {(scene === 'campfire' || scene === 'dream') &&
          [
            { x: 10, y: 24, fx1: '22cqw', fy1: '-14cqh', fx2: '38cqw', fy2: '12cqh', fx3: '14cqw', fy3: '24cqh', dur: 17 },
            { x: 86, y: 30, fx1: '-24cqw', fy1: '16cqh', fx2: '-42cqw', fy2: '-8cqh', fx3: '-16cqw', fy3: '-18cqh', dur: 21 },
            { x: 20, y: 68, fx1: '28cqw', fy1: '-22cqh', fx2: '48cqw', fy2: '-6cqh', fx3: '18cqw', fy3: '14cqh', dur: 19 },
            { x: 78, y: 74, fx1: '-20cqw', fy1: '-26cqh', fx2: '-44cqw', fy2: '-12cqh', fx3: '-14cqw', fy3: '10cqh', dur: 23 },
            { x: 44, y: 16, fx1: '24cqw', fy1: '18cqh', fx2: '-12cqw', fy2: '34cqh', fx3: '-26cqw', fy3: '10cqh', dur: 18 },
            { x: 60, y: 82, fx1: '-26cqw', fy1: '-18cqh', fx2: '16cqw', fy2: '-36cqh', fx3: '22cqw', fy3: '-12cqh', dur: 22 },
            { x: 32, y: 42, fx1: '-18cqw', fy1: '-20cqh', fx2: '26cqw', fy2: '-10cqh', fx3: '12cqw', fy3: '22cqh', dur: 20 },
            { x: 68, y: 48, fx1: '18cqw', fy1: '20cqh', fx2: '-22cqw', fy2: '14cqh', fx3: '-14cqw', fy3: '-22cqh', dur: 16 },
          ].map((fly, index) => (
            <i
              key={`fly-${index}`}
              className="scene-fly"
              style={
                {
                  left: `${fly.x}%`,
                  top: `${fly.y}%`,
                  '--phase': `${-(index * 2.4 + 1.2)}s`,
                  '--fly-speed': `${fly.dur}s`,
                  '--fx1': fly.fx1,
                  '--fy1': fly.fy1,
                  '--fx2': fly.fx2,
                  '--fy2': fly.fy2,
                  '--fx3': fly.fx3,
                  '--fy3': fly.fy3,
                } as CSSProperties
              }
            />
          ))}
        {scene === 'wind' && [18, 48, 76].map((top, index) => (
          <svg key={`gust-${index}`} className="scene-gust" viewBox="0 0 180 35" style={{ top: `${top}%`, '--phase': `${-3 - index * 4}s` } as CSSProperties}>
            <path d="M2 23 C38 4 61 32 98 18 S149 4 176 12 M32 32 C69 15 91 34 132 24" />
          </svg>
        ))}
        {scene === 'campfire' && <i className="scene-firelight" />}
    </div>
  );
}
