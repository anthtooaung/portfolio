import { certificateFromPath } from '@/lib/certificates';
import { CertificatePreview } from '@/components/shared/CertificatePreview';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { CaretLeft, CaretRight, Code, Compass, RocketLaunch, Translate } from '@phosphor-icons/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { SectionAtmosphere } from '@/components/shared/SectionAtmosphere';
import { SkeletonImage } from '@/components/shared/SkeletonImage';
import { Card, type CardTone } from '@/components/ui/card';
import { getSection } from '@/lib/markdown';

interface AboutCard {
  title: string;
  description?: string;
  groups?: { label: string; skills: string[] }[];
}

const NOTE_META: { label: string; tone: CardTone; icon: typeof Compass }[] = [
  { label: 'Craft', tone: 'clay', icon: Compass },
  { label: 'Shipping', tone: 'moss', icon: RocketLaunch },
  { label: 'Growth', tone: 'stream', icon: Translate },
  { label: 'Skills', tone: 'gold', icon: Code },
];

export function AboutSection() {
  const aboutData = getSection('home/about.md');
  const [activeIndex, setActiveIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const openSkills = () => {
      if (window.location.hash === '#skills') {
        document.getElementById('skills')?.click();
      }
    };
    openSkills();
    window.addEventListener('hashchange', openSkills);
    return () => window.removeEventListener('hashchange', openSkills);
  }, []);
  if (!aboutData) return null;
  const cards = (aboutData.meta.cards as AboutCard[]) || [];
  const safeIndex = Math.min(activeIndex, Math.max(0, cards.length - 1));
  const activeMeta = NOTE_META[safeIndex % NOTE_META.length];
  const ActiveIcon = activeMeta.icon;

  const stepNote = (delta: number) => {
    if (cards.length === 0) return;
    setActiveIndex((prev) => (prev + delta + cards.length) % cards.length);
  };

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % cards.length; break;
      case 'ArrowLeft': next = (index - 1 + cards.length) % cards.length; break;
      case 'Home': next = 0; break;
      case 'End': next = cards.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setActiveIndex(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="about" className="day-sky about-story">
      <SectionAtmosphere scene="rain" />
      <div className="about-story-layout mx-auto w-full max-w-[1120px] px-6 md:pl-10 md:pr-20">
        <figure className="about-story-art">
          <SkeletonImage
            src="/assets/ant-mushroom.webp"
            alt="Illustration of the ant resting beneath a terracotta mushroom in the rain beside a friendly snail"
            width={1024}
            height={1024}
            loading="lazy"
            skeletonClassName="rounded-[28px]"
            className="illustration"
          />
          <figcaption className="illustration-caption">
            &ldquo;There&apos;s always something to learn along the way.&rdquo;
          </figcaption>
        </figure>

        <div className="about-story-copy">
          <span className="eyebrow-label mb-3">About the Explorer</span>
          <h2 className="font-serif font-bold text-ink">
            Curiosity is my{' '}
            <span className="hero-heading-emphasis">compass</span>
          </h2>
          <div className="about-story-intro prose max-w-none text-ink-soft prose-p:my-0 prose-p:text-ink-soft prose-strong:font-bold prose-strong:text-inherit">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ href, children }) => {
                  const id = certificateFromPath(href);
                  if (id) return <CertificatePreview id={id} className="about-doc-link">{children}</CertificatePreview>;
                  return (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="about-doc-link"
                  >
                    {children}
                  </a>
                  );
                },
              }}
            >
              {aboutData.content}
            </ReactMarkdown>
          </div>

          {cards.length > 0 && (
            <div className="about-notebook" data-tone={activeMeta.tone}>
              <div role="tablist" aria-label="About field notes" className="about-tabs">
                {cards.map((card, index) => {
                  const meta = NOTE_META[index % NOTE_META.length];
                  const Icon = meta.icon;
                  return (
                    <button
                      key={card.title}
                      ref={(element) => { tabs.current[index] = element; }}
                      id={card.groups ? 'skills' : `about-tab-${index}`}
                      type="button" role="tab"
                      aria-selected={index === safeIndex}
                      aria-controls={`about-panel-${index}`}
                      tabIndex={index === safeIndex ? 0 : -1}
                      onClick={() => setActiveIndex(index)}
                      onKeyDown={(event) => onTabKey(event, index)}
                      className="about-tab"
                      data-tone={meta.tone}
                    >
                      <span className="about-tab-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                      <Icon weight="duotone" size={14} aria-hidden="true" />
                      {meta.label}
                    </button>
                  );
                })}
              </div>

              <Card
                tone={activeMeta.tone}
                interactive={false}
                className="about-story-card"
              >
                <div className="about-note-head">
                  <div className="about-note-kicker">
                    <span className="about-note-icon" aria-hidden="true">
                      <ActiveIcon weight="duotone" size={16} />
                    </span>
                    <span className="about-note-counter">
                      Field Note {String(safeIndex + 1).padStart(2, '0')} / {String(cards.length).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="about-note-arrows">
                    <button
                      type="button"
                      className="about-note-arrow"
                      onClick={() => stepNote(-1)}
                      aria-label="Previous field note"
                    >
                      <CaretLeft weight="bold" size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="about-note-arrow"
                      onClick={() => stepNote(1)}
                      aria-label="Next field note"
                    >
                      <CaretRight weight="bold" size={13} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="about-panels">
                  {cards.map((card, index) => (
                    <div
                      key={card.title}
                      role="tabpanel"
                      id={`about-panel-${index}`}
                      aria-labelledby={card.groups ? 'skills' : `about-tab-${index}`}
                      hidden={index !== safeIndex}
                      tabIndex={0}
                      className="about-story-panel"
                      data-skills={Boolean(card.groups)}
                    >
                      <div className={index === safeIndex ? 'about-note-panel' : undefined}>
                        <h3 className="font-serif font-bold text-ink">{card.title}</h3>
                        {card.groups ? (
                          <dl className="flex flex-wrap gap-1.5">
                            {card.groups.map(({ label, skills }) => (
                              <div key={label} className="skill-category contents">
                                <dt className="sr-only">{label}</dt>
                                <dd className="contents">
                                  {skills.map((skill) => <span key={skill} className="project-card-tag whitespace-nowrap">{skill}</span>)}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        ) : <p className="text-ink-soft">{card.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="about-note-dots" aria-label="Field note progress">
                  {cards.map((card, index) => (
                    <button
                      key={card.title}
                      type="button"
                      className="about-note-dot"
                      aria-label={`Show field note ${index + 1}: ${card.title}`}
                      aria-current={index === safeIndex ? 'true' : undefined}
                      data-active={index === safeIndex ? 'true' : 'false'}
                      onClick={() => setActiveIndex(index)}
                    />
                  ))}
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
