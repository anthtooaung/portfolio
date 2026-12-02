import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

interface SkeletonImageProps extends ComponentProps<'img'> {
  wrapperClassName?: string;
  skeletonClassName?: string;
}

export function SkeletonImage({
  className,
  wrapperClassName,
  skeletonClassName,
  onLoad,
  onError,
  ...props
}: SkeletonImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [props.src]);

  return (
    <span className={cn('relative inline-block overflow-hidden', wrapperClassName)}>
      {!loaded && (
        <Skeleton
          className={cn(
            'absolute inset-0 size-full rounded-[20px]',
            skeletonClassName,
          )}
        />
      )}
      <img
        ref={imgRef}
        {...props}
        onLoad={(event) => {
          setLoaded(true);
          onLoad?.(event);
        }}
        onError={(event) => {
          setLoaded(true);
          onError?.(event);
        }}
        className={cn(
          'transition-opacity duration-300 motion-reduce:transition-none',
          loaded ? 'opacity-100' : 'opacity-0',
          className,
        )}
      />
    </span>
  );
}
