import type { ComponentProps } from 'react';
import { Separator as SeparatorPrimitive } from 'radix-ui';
import { cn } from '@/lib/utils';

export function Separator({
  className,
  orientation = 'horizontal',
  decorative = true,
  dashed = false,
  ...props
}: ComponentProps<typeof SeparatorPrimitive.Root> & { dashed?: boolean }) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        'shrink-0',
        orientation === 'horizontal'
          ? dashed
            ? 'h-0 w-full border-t-[1.5px] border-dashed border-border-strong'
            : 'h-[1.5px] w-full bg-border-soft'
          : dashed
            ? 'h-full w-0 border-l-[1.5px] border-dashed border-border-strong'
            : 'h-full w-[1.5px] bg-border-soft',
        className,
      )}
      {...props}
    />
  );
}
