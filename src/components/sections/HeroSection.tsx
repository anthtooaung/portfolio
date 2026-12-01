import { AnimatedIllustration } from '@/components/shared/AnimatedIllustration';
import { ArrowRight, Leaf } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getSection } from '@/lib/markdown';

export function HeroSection() {
  const hero = getSection('home/hero.md');
  if (!hero) return null;

  const title = String(hero.meta.title || 'Mr.Ant');
  const subtitle = hero.meta.subtitle ? String(hero.meta.subtitle) : 'Full-Stack Developer';
  const cta = hero.meta.cta ? String(hero.meta.cta) : 'View Experience';
  const rawCtaLink = hero.meta.ctaLink ? String(hero.meta.ctaLink) : '#experience';
  const ctaLink = rawCtaLink === '#projects' ? '#experience' : rawCtaLink;

  return (
    <section
      id="home"
      className="day-sky relative flex flex-col py-6 md:py-8 lg:min-h-[calc(100svh-69px)] lg:py-5"
    >
      <div className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col justify-center px-6 md:pl-10 md:pr-20">
        <div className="my-auto grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.06fr_0.94fr] lg:gap-8">
          {/* Copy column */}
          <div className="animate-fade-up">
            <Badge variant="dandelion" className="mb-3 lg:mb-3.5">
              <Leaf weight="bold" className="size-4" aria-hidden="true" />
              Field Notes &amp; Portfolio
            </Badge>

            <h1 className="font-serif text-[clamp(2.35rem,4.8vw,4.15rem)] font-bold leading-[1.03] tracking-[-0.035em] text-ink">
              Small steps
              <br />
              <span className="relative inline-block font-normal italic text-moss">
                Thoughtful
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-1 -right-1 bottom-1 -z-10 h-2.5 -rotate-1 rounded-full bg-dandelion/30"
                />
              </span>
              <br />
              software
            </h1>

            <p className="mt-2.5 font-mono text-[0.9rem] font-medium text-terracotta lg:mt-3">
              {title} — {subtitle}
            </p>

            <p className="mt-2.5 max-w-[470px] text-[0.98rem] leading-[1.68] text-ink-soft lg:mt-3">
              {hero.content.trim()} I craft responsive, accessible interfaces with
              React, TypeScript, and Tailwind CSS — turning curious ideas into
              real, working products.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button size="lg" asChild>
                <a href={ctaLink}>
                  {cta}
                  <ArrowRight weight="bold" aria-hidden="true" />
                </a>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <a href="#about">Read My Story</a>
              </Button>
            </div>
          </div>

          {/* Watercolor illustration column */}
          <figure className="order-first flex flex-col items-center lg:order-none animate-fade-up animation-delay-100">
            <div className="relative w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[min(450px,54svh)]">
              <AnimatedIllustration scene="stream"
                src="/assets/ant-bridge.png"
                alt="Illustration of an adventurous ant crossing a woodland stream on a fallen branch"
                width={1024}
                height={1024}
                fetchPriority="high"
                className="illustration h-auto max-h-[54svh] w-full object-contain"
              />
              <figcaption className="font-hand absolute bottom-2 right-3 -rotate-5 rounded-[10px] border-[1.5px] border-border-strong bg-paper-card px-3 py-1 text-[1.2rem] font-semibold leading-tight text-moss shadow-[3px_3px_0_var(--border-soft)]">
                One little step at a time.
              </figcaption>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
