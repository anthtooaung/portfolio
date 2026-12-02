import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export type CardTone = 'moss' | 'gold' | 'stream' | 'blue' | 'clay' | 'terracotta';

export interface CardProps extends ComponentProps<'div'> {
  tone?: CardTone;
  size?: 'default' | 'compact';
  interactive?: boolean;
}

export function Card({
  className,
  tone = 'moss',
  size = 'default',
  interactive = true,
  ...props
}: CardProps) {
  return (
    <div
      data-slot="card"
      data-tone={tone}
      data-size={size}
      data-interactive={interactive ? 'true' : 'false'}
      className={cn('storybook-card', className)}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn('flex flex-col gap-1.5 p-6 pb-3', className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: ComponentProps<'h3'>) {
  return (
    <h3
      data-slot="card-title"
      className={cn('font-serif text-xl font-bold tracking-tight text-ink leading-snug', className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="card-description"
      className={cn('text-sm text-ink-soft leading-relaxed', className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-content"
      className={cn('p-6', className)}
      {...props}
    />
  );
}

export function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn('flex items-center gap-3 px-6 pb-6 pt-0', className)}
      {...props}
    />
  );
}
