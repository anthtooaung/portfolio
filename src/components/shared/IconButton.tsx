import type { ComponentProps } from 'react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

type IconButtonProps = Omit<
  ComponentProps<typeof Button>,
  'size' | 'aria-label'
> & {
  label: string;
};

/** Shared icon control: shadcn button, keyboard tooltip, accessible name, 44px target. */
export function IconButton({
  label,
  children,
  className,
  variant = 'ghost',
  ...props
}: IconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant={variant}
          size="icon"
          className={cn('size-11 [&_svg]:size-5', className)}
          aria-label={label}
          {...props}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
