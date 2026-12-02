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
  return (
    <span
      style={{ width: size, height: size }}
      className={cn(
        'relative inline-block shrink-0 select-none overflow-hidden rounded-full border-[1.5px] border-moss-dark bg-paper-card shadow-[2.5px_2.5px_0_#2f261d] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4.5px_4.5px_0_#2f261d] group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:shadow-[4.5px_4.5px_0_#2f261d] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1.5px_1.5px_0_#2f261d] group-active:translate-x-[1px] group-active:translate-y-[1px] group-active:shadow-[1.5px_1.5px_0_#2f261d]',
        className,
      )}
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
  );
}
