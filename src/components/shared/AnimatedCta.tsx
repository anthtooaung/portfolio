/* From Uiverse.io by andrew-demchenk0 - https://uiverse.io/andrew-demchenk0/mighty-moose-66
MIT License, Copyright (c) andrew-demchenk0 (A) */
import type { Icon } from '@phosphor-icons/react';
import '@/styles/animated-cta.css';

export function AnimatedCta({ icon: Icon, children }: { icon: Icon; children: string }) {
  return (
    <>
      <span className="cta-label">{children}</span>
      <span className="cta-panel" aria-hidden="true">
        <Icon />
      </span>
    </>
  );
}
