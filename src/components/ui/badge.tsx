import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default:
          'rounded-lg bg-moss-pale text-moss-dark border border-moss/25 px-2.5 py-1',
        dandelion:
          'rounded-full bg-dandelion-pale text-[#7c5210] border-[1.5px] border-dandelion/45 px-3.5 py-1.5 font-sans text-[0.84rem] font-semibold',
        terracotta:
          'rounded-md bg-terracotta-pale text-terracotta border border-terracotta/20 px-2.5 py-0.5 uppercase tracking-wider text-[0.7rem] font-semibold',
        stream:
          'rounded-md bg-stream-pale text-stream border border-stream/20 px-2.5 py-0.5 uppercase tracking-wider text-[0.7rem] font-semibold',
        pill:
          'rounded-full bg-moss-pale/75 text-moss-dark border border-moss/25 px-3 py-1.5 text-[0.74rem]',
        outline:
          'rounded-lg bg-paper-card text-ink-soft border border-border-strong px-2.5 py-1',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'span';
  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}
