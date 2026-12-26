import { HeadingWords } from '@/components/shared/HeadingWords';
import { ArrowDown, ArrowUpRight } from '@phosphor-icons/react';
import { AnimatedCta } from '@/components/shared/AnimatedCta';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '@/lib/business';

import { Brand, Portrait } from '@/components/shared/Portrait';

function HeroPortrait() {
  const tilt = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = tilt.current;
    if (!element) return;

    const motion = window.matchMedia(
      '(prefers-reduced-motion: no-preference) and (any-pointer: fine)',
    );
    const reset = () => {
      element.style.removeProperty('transform');
    };
    const follow = (event: PointerEvent) => {
      if (!motion.matches || event.pointerType === 'touch') return;
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      element.style.transform = `perspective(950px) rotateX(${-y * 8}deg) rotateY(${x * 10}deg)`;
    };

    window.addEventListener('pointermove', follow);
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    motion.addEventListener('change', reset);
    return () => {
      window.removeEventListener('pointermove', follow);
      document.documentElement.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
      motion.removeEventListener('change', reset);
    };
  }, []);

  return (
    <div className="hero-portrait">
      <div ref={tilt} className="hero-portrait-tilt">
        <Portrait hero />
      </div>
    </div>
  );
}

export function HeroSection() {
  const {
    site: { home },
  } = useSite();
  const headline = /[.!?]$/.test(home.headline) ? home.headline : home.headline + '.';
  return (
    <section id="home" className="hero">
      <div>
        <div className="hero-identity">
          <Brand />
          <span className="status">{home.availability}</span>
        </div>
        <h1><HeadingWords text={headline} /></h1>
        <p>{home.introduction}</p>
        <div className="actions">
          <Link to="/#projects" className="pill sliding-cta">
            <AnimatedCta icon={ArrowDown}>View projects</AnimatedCta>
          </Link>
          <Link className="pill outline-btn sliding-cta" to="/#contact">
            <AnimatedCta icon={ArrowUpRight}>Get in touch</AnimatedCta>
          </Link>
        </div>
      </div>
      <HeroPortrait />
    </section>
  );
}
