import { getSection } from '@/lib/markdown';
import { ArrowDown, Folder, EnvelopeSimple } from '@phosphor-icons/react';
import { IconButton } from '@/components/shared/IconButton';
import { TypingAnimation } from '@/components/shared/TypingAnimation';

export function HeroSection() {
  const hero = getSection('home/hero.md');
  if (!hero) return null;

  const subtitle = hero.meta.subtitle ? String(hero.meta.subtitle) : null;
  const cta = hero.meta.cta ? String(hero.meta.cta) : null;
  const ctaLink = hero.meta.ctaLink ? String(hero.meta.ctaLink) : null;

  return (
    <section id="home" className="relative min-h-[85vh] flex items-center overflow-hidden">
      {/* Subtle grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)] opacity-30" />

      <div className="relative max-w-6xl mx-auto px-4 w-full py-24">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-10">
          <div className="max-w-2xl flex-1">
          {/* Terminal-style status pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-xs text-primary font-medium mb-8 animate-fade-up">
            <span className="size-1.5 rounded-full bg-primary animate-pulse" />
            available for work
          </div>

          {/* Title with typing animation */}
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.05] animate-fade-up animation-delay-100">
            <TypingAnimation
              words={['Ant Htoo Aung', 'Mr.Ant']}
              typingSpeed={100}
              deletingSpeed={60}
              pauseDuration={2000}
              className="bg-gradient-to-br from-primary to-amber-200 bg-clip-text text-transparent"
            />
          </h1>

          {subtitle && (
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-lg leading-relaxed animate-fade-up animation-delay-200">
              {subtitle}
            </p>
          )}

          <div className="flex items-center gap-3 animate-fade-up animation-delay-300">
            {cta && ctaLink && (
              <IconButton asChild label={cta} variant="default">
                <a href={ctaLink}><Folder aria-hidden="true" /></a>
              </IconButton>
            )}
            <IconButton label="Get in touch" variant="outline" asChild>
              <a href="#contact"><EnvelopeSimple aria-hidden="true" /></a>
            </IconButton>
          </div>
          </div>

          {/* Profile photo */}
          <div className="shrink-0 animate-fade-up animation-delay-200">
            <img
              src="/profile.jpg"
              alt="Mr.Ant"
              className="w-40 h-40 md:w-56 md:h-56 rounded-full object-cover ring-4 ring-primary/20 shadow-lg"
            />
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2 text-muted-foreground animate-bounce animate-fade-up animation-delay-400">
          <ArrowDown weight="bold" className="size-4" />
        </div>
      </div>
    </section>
  );
}
