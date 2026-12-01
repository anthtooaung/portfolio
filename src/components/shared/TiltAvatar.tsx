import { useEffect, useRef, type PointerEvent } from 'react';
import { cn } from '@/lib/utils';

interface TiltAvatarProps {
  size?: number;
  alt?: string;
  className?: string;
}

export function TiltAvatar({
  size = 36,
  alt = 'Mr.Ant avatar logo',
  className,
}: TiltAvatarProps) {
  const sceneRef = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const handlePointerMove = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType === 'touch' || typeof window === 'undefined') return;
    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const scene = sceneRef.current;
    if (!scene) return;

    const { clientX, clientY } = e;
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      const bounds = scene.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const x = (clientX - bounds.left) / bounds.width - 0.5;
      const y = (clientY - bounds.top) / bounds.height - 0.5;
      scene.style.setProperty('--tilt-x', `${(-y * 26).toFixed(2)}deg`);
      scene.style.setProperty('--tilt-y', `${(x * 34).toFixed(2)}deg`);
      scene.style.setProperty('--tilt-z', '4px');
      scene.style.setProperty('--shadow-x', `${(-x * 10).toFixed(1)}px`);
      scene.style.setProperty('--shadow-y', `${(-y * 10 + 9).toFixed(1)}px`);
      scene.style.setProperty('--shadow-blur', '18px');
      scene.style.setProperty('--shadow-alpha', '0.32');
    });
  };

  const handlePointerLeave = () => {
    cancelAnimationFrame(frameRef.current);
    const scene = sceneRef.current;
    if (!scene) return;
    scene.style.removeProperty('--tilt-x');
    scene.style.removeProperty('--tilt-y');
    scene.style.removeProperty('--tilt-z');
    scene.style.removeProperty('--shadow-x');
    scene.style.removeProperty('--shadow-y');
    scene.style.removeProperty('--shadow-blur');
    scene.style.removeProperty('--shadow-alpha');
  };

  const perspective = Math.max(120, Math.round(size * 3.5));

  return (
    <span
      ref={sceneRef}
      data-tilt=""
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      style={{
        width: size,
        height: size,
        perspective: `${perspective}px`,
      }}
      className={cn('relative inline-block shrink-0 select-none', className)}
    >
      <span
        style={{
          transform:
            'translateZ(var(--tilt-z, 0px)) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))',
          boxShadow:
            'var(--shadow-x, 0px) var(--shadow-y, 5px) var(--shadow-blur, 12px) rgba(91, 70, 37, var(--shadow-alpha, 0.24)), 0 2px 5px rgba(47, 38, 29, 0.14)',
          transition:
            'transform 0.35s cubic-bezier(0.2, 0.65, 0.35, 1), box-shadow 0.35s cubic-bezier(0.2, 0.65, 0.35, 1)',
          willChange: 'transform, box-shadow',
        }}
        className="block size-full overflow-hidden rounded-full border-[1.5px] border-moss bg-paper-card"
      >
        <img
          src="/assets/avatar-logo.webp"
          alt={alt}
          width={size}
          height={size}
          aria-hidden={alt === '' ? 'true' : undefined}
          className="pointer-events-none size-full object-cover object-center"
        />
      </span>
    </span>
  );
}
