import { cva } from "class-variance-authority"

export const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-[12px_10px_14px_10px] border-[1.5px] border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none select-none cursor-pointer focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-moss text-paper-card border-moss-dark shadow-[3px_3px_0_var(--ink)] hover:bg-moss-dark hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_var(--ink)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[2px_2px_0_var(--ink)]",
        outline:
          "bg-paper-card text-ink border-border-strong shadow-[3px_3px_0_var(--border-soft)] hover:border-moss hover:text-moss-dark hover:bg-moss-pale hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_var(--border-soft)] active:translate-x-[1px] active:translate-y-[1px]",
        secondary:
          "bg-moss-pale text-moss-dark border-moss/25 hover:bg-moss-pale/80 hover:border-moss/50",
        ghost:
          "border-transparent bg-transparent text-ink-soft hover:bg-moss-pale/70 hover:text-moss-dark",
        destructive:
          "bg-terracotta-pale text-terracotta border-terracotta/30 hover:bg-terracotta hover:text-paper-card",
        link: "border-transparent text-moss underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        xs: "h-7 gap-1 rounded-md px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-3.5 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2.5 px-6 text-[0.94rem]",
        icon: "size-11 rounded-full p-0",
        "icon-xs": "size-7 rounded-full p-0 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-9 rounded-full p-0",
        "icon-lg": "size-12 rounded-full p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)
