import { SectionAtmosphere } from '@/components/shared/SectionAtmosphere';
import { SkeletonImage } from '@/components/shared/SkeletonImage';
import { Leaf, Code, SealCheck, Translate, Plant } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, type CardTone } from '@/components/ui/card';
import { getSection } from '@/lib/markdown';

export function HeroSection() {
  const hero = getSection('home/hero.md');
  if (!hero) return null;

  const title = String(hero.meta.title || 'Mr.Ant');
  const subtitle = hero.meta.subtitle ? String(hero.meta.subtitle) : 'Full-Stack Developer';
  const cta = hero.meta.cta ? String(hero.meta.cta) : 'View My Work';
  const ctaLink = hero.meta.ctaLink ? String(hero.meta.ctaLink) : '#projects';

  return (
    <section
      id="home"
      className="day-sky hero-home"
    >
        <SectionAtmosphere scene="wind" />
      <div className="hero-layout mx-auto w-full max-w-[1120px] px-6 md:pl-10 md:pr-20">
        <div className="hero-main">
          {/* Copy column */}
          <div className="hero-copy animate-fade-up">
            <Badge variant="dandelion" className="mb-3 lg:mb-3.5">
              <Leaf weight="bold" className="size-4" aria-hidden="true" />
              Field Notes &amp; Portfolio
            </Badge>

            <h1 className="hero-heading font-serif font-bold tracking-[-0.035em] text-ink">
              Tiny Details.
              <br />
              <span className="hero-heading-emphasis">
                Solid
              </span>{' '}
              systems.
            </h1>

            <p className="hero-identity text-[0.875rem] text-terracotta">
              <strong className="font-bold italic">{title}</strong> · {subtitle}
            </p>

            <p className="hero-intro max-w-[470px] text-base text-ink-soft">
              {hero.content.trim()}
            </p>

            <div className="hero-actions flex flex-wrap items-center gap-3">
              <Button size="lg" asChild>
                <a href={ctaLink}>
                  {cta}
                </a>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <a href="#about">Read My Story</a>
              </Button>
            </div>

          </div>

          {/* Watercolor illustration column */}
          <figure className="hero-figure animate-fade-up animation-delay-100">
            <div className="hero-art-wrap">
              <SkeletonImage
                src="/assets/ant-bridge.png"
                alt="Illustration of an adventurous ant crossing a woodland stream on a fallen branch"
                width={1024}
                height={1024}
                fetchPriority="high"
                wrapperClassName="w-full"
                skeletonClassName="rounded-[28px]"
                className="hero-art illustration"
              />
              <figcaption className="illustration-caption hero-caption">
                One little step at a time.
              </figcaption>
            </div>
          </figure>
        </div>
        <div className="hero-notes">
            <dl className="hero-credentials grid grid-cols-2 gap-3">
              {(
                [
                  { value: 'Full-Stack & AI', label: 'Focus', icon: Code, tone: 'moss' },
                  { value: 'ITPEC FE', label: 'Certified', icon: SealCheck, tone: 'gold' },
                  { value: 'JLPT N3', label: 'Proficient', icon: Translate, tone: 'blue' },
                  { value: '2024 — Present', label: 'Building', icon: Plant, tone: 'clay' },
                ] as { value: string; label: string; icon: typeof Code; tone: CardTone }[]
              ).map(({ value, label, icon: Icon, tone }) => (
                <Card key={label} tone={tone} size="compact" interactive={false} className="hero-credential">
                  <dt className="flex items-center gap-2 text-[0.875rem] font-bold leading-snug text-ink">
                    <span className="hero-credential-icon" aria-hidden="true">
                      <Icon weight="duotone" className="size-[19px]" />
                    </span>
                    {value}
                  </dt>
                  <dd className="mt-0.5 pl-10 text-[0.875rem] leading-snug text-ink-soft">{label}</dd>
                </Card>
              ))}
            </dl>
            <ul className="hero-principles flex flex-wrap justify-center gap-x-6 gap-y-1 text-[0.8125rem] text-ink-soft">
              {['Clean, Maintainable Architecture', 'Accessible, Clear Interfaces', 'Continuous Learning'].map((principle) => (
                <li key={principle}>✦ {principle}</li>
              ))}
            </ul>
        </div>
      </div>
    </section>
  );
}
