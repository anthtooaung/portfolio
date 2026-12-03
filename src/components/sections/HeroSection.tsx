import { SectionAtmosphere } from '@/components/shared/SectionAtmosphere';
import { SkeletonImage } from '@/components/shared/SkeletonImage';
import { Leaf, Code, SealCheck, Translate, GraduationCap } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, type CardTone } from '@/components/ui/card';
import { getSection } from '@/lib/markdown';

const CREDENTIALS: { value: string; label: string; icon: typeof Code; tone: CardTone; pdf?: string; documentName?: string }[] = [
  { value: 'Full-Stack & AI', label: 'View skills', icon: Code, tone: 'moss' },
  { value: 'ITPEC FE', label: 'Certified', icon: SealCheck, tone: 'gold', pdf: 'itpec-fe.pdf' },
  { value: 'JLPT N3', label: 'Proficient', icon: Translate, tone: 'blue', pdf: 'jlpt-n3.pdf' },
  { value: 'Education', label: 'View diploma', icon: GraduationCap, tone: 'clay', pdf: 'metro-system-creator.pdf', documentName: 'Metro System Creator Diploma' },
];

const cardActionClass = 'rounded-sm underline decoration-current/40 underline-offset-4 hover:decoration-current after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:outline-2 focus-visible:after:outline-offset-2';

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
              Tiny Details
              <br />
              <span className="hero-heading-emphasis">
                Solid
              </span>{' '}
              systems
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
                src="/assets/ant-bridge.webp"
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
              {CREDENTIALS.map(({ value, label, icon: Icon, tone, pdf, documentName }) => (
                <Card key={value} tone={tone} size="compact" className="hero-credential relative">
                  <dt className="flex items-center gap-2 text-[0.875rem] font-bold leading-snug text-ink">
                    <span className="hero-credential-icon" aria-hidden="true">
                      <Icon weight="duotone" className="size-[19px]" />
                    </span>
                    {value}
                  </dt>
                  <dd className="mt-0.5 pl-10 text-[0.875rem] leading-snug text-ink-soft">
                    {pdf ? (
                      <a
                        href={`/certificates/${pdf}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cardActionClass}
                        aria-label={`View ${documentName ?? `${value} certificate`} (PDF, opens in a new tab)`}
                      >
                        {label}
                      </a>
                    ) : (
                      <a href="#skills" onClick={() => document.getElementById('skills')?.click()} className={cardActionClass}>{label}</a>
                    )}
                  </dd>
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
