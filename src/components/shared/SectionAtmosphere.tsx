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
        {(scene === 'campfire' || scene === 'dream') && [ [7, 24], [91, 35], [18, 65], [82, 72], [42, 12], [64, 88] ].map(([x, y], index) => (
          <i key={`fly-${index}`} className="scene-fly" style={{ left: `${x}%`, top: `${y}%`, '--phase': `${-1.5 - index * 1.7}s`, '--drift': `${index % 2 ? -18 : 22}px` } as CSSProperties} />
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
