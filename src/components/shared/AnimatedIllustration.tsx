import { useEffect, useRef, useState, type CSSProperties, type ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Scene = 'stream' | 'rain' | 'campfire' | 'dream';
type Props = ImgHTMLAttributes<HTMLImageElement> & { scene: Scene };

/** Decorative scene layers stay separate from the original watercolor artwork. */
export function AnimatedIllustration({ scene, className, alt, ...props }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const points: Record<Scene, number[][]> = {
    stream: [[30, 77], [48, 90], [70, 86], [62, 94]],
    rain: [[18, 8], [31, 3], [46, 7], [58, 1], [73, 9], [81, 19], [12, 44], [74, 43], [87, 47], [22, 5], [66, 12], [91, 33]],
    campfire: [[65, 80], [68, 77], [70, 82], [66, 78], [72, 80], [64, 81]],
    dream: [[23, 26], [44, 20], [59, 16], [78, 28], [32, 13]],
  };
  return (
    <div ref={ref} className={cn('illustration-scene', className)} data-scene={scene} data-visible={visible}>
      <img {...props} alt={alt} className="scene-art" />
      <div className="scene-effects" aria-hidden="true">
        {points[scene].map(([x, y], index) => (
          <i key={index} className={`scene-particle scene-${scene}`} style={{ left: `${x}%`, top: `${y}%`, '--phase': `${-index * 0.71}s`, '--drift': `${index % 2 ? 12 : -9}px`, '--speed': `${scene === 'rain' ? 1.5 + index % 3 * 0.3 : 3 + index % 3}s` } as CSSProperties} />
        ))}
        {(scene === 'campfire' || scene === 'dream') && [ [24, 42], [78, 35], [18, 65], [82, 72] ].map(([x, y], index) => (
          <i key={`fly-${index}`} className="scene-fly" style={{ left: `${x}%`, top: `${y}%`, '--phase': `${-index * 1.7}s`, '--drift': `${index % 2 ? -18 : 22}px` } as CSSProperties} />
        ))}
        {scene === 'campfire' && <i className="scene-firelight" />}
      </div>
    </div>
  );
}
