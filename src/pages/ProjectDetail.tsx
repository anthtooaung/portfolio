import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Link, Navigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowsOutSimple,
  CaretLeft,
  CaretRight,
  Compass,
  Play,
  RocketLaunch,
  Stack,
  X,
} from '@phosphor-icons/react';
import { SectionAtmosphere } from '@/components/shared/SectionAtmosphere';
import { getProjects } from '@/lib/markdown';
import {
  getProjectCategory,
  getProjectMedia,
  getProjectTone,
  parseProjectNotes,
  projectResources,
  sortTagsByCategory,
  type ProjectTone,
} from '@/lib/projects';

const HIGHLIGHT_META: { tone: ProjectTone; icon: typeof Compass }[] = [
  { tone: 'clay', icon: Compass },
  { tone: 'moss', icon: RocketLaunch },
  { tone: 'stream', icon: Stack },
];

export function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();
  const projects = getProjects();
  const projectIndex = projects.findIndex((p) => p.slug === slug);

  const [activeHighlight, setActiveHighlight] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const filmstripRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    setActiveHighlight(0);
    setLightboxIdx(null);
    if (filmstripRef.current) {
      filmstripRef.current.scrollLeft = 0;
    }
  }, [slug]);

  const project = projectIndex >= 0 ? projects[projectIndex] : null;
  const media = project ? getProjectMedia(project) : [];

  useEffect(() => {
    if (!project) return;
    const prevTitle = document.title;
    document.title = `${String(project.meta.title || project.slug)} · Field Notes · Mr.Ant`;
    return () => {
      document.title = prevTitle;
    };
  }, [project]);

  useEffect(() => {
    if (lightboxIdx === null || media.length === 0) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxIdx(null);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setLightboxIdx((prev) => (prev === null ? null : (prev - 1 + media.length) % media.length));
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % media.length));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIdx, media.length]);

  if (!project) {
    return <Navigate to="/#projects" replace />;
  }

  const title = String(project.meta.title || project.slug);
  const badge = String(project.meta.badge || 'Project');
  const kicker = String(project.meta.kicker || '');
  const summary = String(project.meta.summary || '');
  const category = getProjectCategory(project);
  const team =
    typeof project.meta.team === 'string' && project.meta.team.trim()
      ? project.meta.team.trim()
      : kicker.includes('·')
        ? kicker.split('·').slice(1).join('·').trim()
        : 'Solo Build';
  const tone = getProjectTone(project.meta.tone, projectIndex);
  const isMobileProject = category === 'Mobile';
  const tags = Array.isArray(project.meta.tags) ? (project.meta.tags as string[]) : [];
  const sortedTags = sortTagsByCategory(tags);
  const resources = projectResources(project);
  const notes = parseProjectNotes(project.content, project.meta.highlightTabs);

  const safeHighlightIdx = Math.min(activeHighlight, Math.max(0, notes.highlights.length - 1));
  const activeHlMeta = HIGHLIGHT_META[safeHighlightIdx % HIGHLIGHT_META.length];
  const ActiveHlIcon = activeHlMeta.icon;

  const prevIdx = (projectIndex - 1 + projects.length) % projects.length;
  const nextIdx = (projectIndex + 1) % projects.length;
  const prevProject = projects[prevIdx];
  const nextProject = projects[nextIdx];

  const prevTone = getProjectTone(prevProject.meta.tone, prevIdx);
  const nextTone = getProjectTone(nextProject.meta.tone, nextIdx);
  const prevThumb = getProjectMedia(prevProject).find((m) => m.type === 'image')?.src;
  const nextThumb = getProjectMedia(nextProject).find((m) => m.type === 'image')?.src;

  const stepHighlight = (delta: number) => {
    if (notes.highlights.length === 0) return;
    setActiveHighlight((prev) => (prev + delta + notes.highlights.length) % notes.highlights.length);
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = notes.highlights.length;
    let next: number | null = null;
    if (event.key === 'ArrowRight') next = (index + 1) % count;
    else if (event.key === 'ArrowLeft') next = (index - 1 + count) % count;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    if (next !== null) {
      event.preventDefault();
      setActiveHighlight(next);
      tabRefs.current[next]?.focus();
    }
  };

  const scrollStrip = (delta: number) => {
    filmstripRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const lightboxItem = lightboxIdx !== null ? media[lightboxIdx] ?? null : null;

  return (
    <article
      id="projects"
      className="day-sky project-detail-page"
      data-tone={tone}
      aria-label={`${title} project details`}
    >
      <SectionAtmosphere scene="campfire" />

      <div className="pd-shell">
        <div className="pd-back-row">
          <Link to="/#projects" className="pd-back-link">
            <ArrowLeft weight="bold" size={14} aria-hidden="true" />
            <span>Back to projects</span>
          </Link>
        </div>

        <header className="pd-hero">
          <div className="pd-hero-copy">
            <div className="pd-hero-meta">
              <span className="pd-tone-badge">{badge}</span>
              {kicker && <span className="pd-hero-kicker">{kicker}</span>}
            </div>
            <h1 className="pd-title">{title}</h1>
            {summary && <p className="pd-summary">{summary}</p>}
          </div>

          {resources.length > 0 && (
            <div className="pd-hero-actions">
              {resources.map(({ modalLabel, url, Icon }, idx) => (
                <a
                  key={modalLabel}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={idx === 0 ? 'pd-btn pd-btn-primary' : 'pd-btn pd-btn-secondary'}
                >
                  <Icon weight="bold" size={15} aria-hidden="true" />
                  <span>{modalLabel}</span>
                </a>
              ))}
            </div>
          )}
        </header>

        <div className="pd-layout">
          <div className="pd-main">
            {media.length > 0 && (
              <section id="sec-snapshots" className="pd-gallery-section" aria-label="Project snapshots">
                <div className="pd-gallery-head">
                  <div className="pd-gallery-head-left">
                    <span className="pd-eyebrow">Visual Snapshots</span>
                    <span className="pd-gallery-hint">
                      {String(media.length).padStart(2, '0')} frames · click any to expand
                    </span>
                  </div>
                  {media.length > 1 && (
                    <div className="about-note-arrows">
                      <button
                        type="button"
                        className="about-note-arrow"
                        onClick={() => scrollStrip(-454)}
                        aria-label="Scroll snapshots left"
                      >
                        <CaretLeft weight="bold" size={13} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="about-note-arrow"
                        onClick={() => scrollStrip(454)}
                        aria-label="Scroll snapshots right"
                      >
                        <CaretRight weight="bold" size={13} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>

                <div ref={filmstripRef} className="pd-filmstrip">
                  {media.map((item, idx) => {
                    const isPortrait = isMobileProject && item.type === 'image';
                    const shortCaption = item.caption.includes('·')
                      ? item.caption.split('·').slice(1).join('·').trim()
                      : item.caption;

                    return (
                      <button
                        key={`${item.src}-${idx}`}
                        type="button"
                        className={`pd-snap-card ${isPortrait ? 'is-portrait' : ''}`}
                        onClick={() => setLightboxIdx(idx)}
                        aria-label={`Open ${item.caption}`}
                      >
                        <div className="pd-snap-frame">
                          <img src={item.thumb} alt={item.caption} loading="lazy" />
                          {item.type === 'video' ? (
                            <span className="pd-snap-video-badge">
                              <span className="pd-snap-play-pill">
                                <span className="pd-snap-play-dot">
                                  <Play weight="fill" size={10} aria-hidden="true" />
                                </span>
                                Walkthrough
                              </span>
                            </span>
                          ) : (
                            <span className="pd-snap-zoom" aria-hidden="true">
                              <ArrowsOutSimple weight="bold" size={13} />
                            </span>
                          )}
                        </div>
                        <div className="pd-snap-meta">
                          <span className="pd-snap-caption">{shortCaption}</span>
                          <span className="pd-snap-index">{String(idx + 1).padStart(2, '0')}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            <section id="sec-overview" className="pd-section">
              <div className="pd-section-head">
                <span className="pd-eyebrow">Field Notes · 01</span>
                <h2 className="pd-heading">Project Overview</h2>
              </div>
              <div className="pd-card pd-overview-card">
                {notes.lead && <blockquote className="pd-problem-lead">{notes.lead}</blockquote>}
                <div className="pd-story-copy prose max-w-none prose-p:my-0 prose-p:text-ink-soft prose-strong:font-bold prose-strong:text-ink">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{notes.story}</ReactMarkdown>
                </div>
                {notes.extraMarkdown && (
                  <div className="pd-story-copy prose mt-4 max-w-none prose-headings:font-serif prose-headings:text-ink prose-p:text-ink-soft">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{notes.extraMarkdown}</ReactMarkdown>
                  </div>
                )}
              </div>
            </section>

            {notes.highlights.length > 0 && (
              <section id="sec-highlights" className="pd-section">
                <div className="pd-section-head">
                  <span className="pd-eyebrow">Field Notes · 02</span>
                  <h2 className="pd-heading">Key Highlights</h2>
                </div>

                <div className="pd-hl-notebook" data-tone={activeHlMeta.tone}>
                  <div role="tablist" aria-label="Key highlights" className="about-tabs">
                    {notes.highlights.map((hl, index) => {
                      const meta = HIGHLIGHT_META[index % HIGHLIGHT_META.length];
                      const TabIcon = meta.icon;
                      return (
                        <button
                          key={`${hl.title}-${index}`}
                          ref={(el) => {
                            tabRefs.current[index] = el;
                          }}
                          id={`pd-hl-tab-${index}`}
                          type="button"
                          role="tab"
                          aria-selected={index === safeHighlightIdx}
                          aria-controls={`pd-hl-panel-${index}`}
                          tabIndex={index === safeHighlightIdx ? 0 : -1}
                          onClick={() => setActiveHighlight(index)}
                          onKeyDown={(e) => onTabKeyDown(e, index)}
                          className="about-tab"
                          data-tone={meta.tone}
                        >
                          <span className="about-tab-number" aria-hidden="true">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <TabIcon weight="duotone" size={14} aria-hidden="true" />
                          <span>{hl.tabLabel}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pd-card pd-hl-card" data-tone={activeHlMeta.tone}>
                    <div className="about-note-head">
                      <div className="about-note-kicker">
                        <span className="pd-hl-icon" aria-hidden="true">
                          <ActiveHlIcon weight="duotone" size={16} />
                        </span>
                        <span className="about-note-counter">
                          Field Note {String(safeHighlightIdx + 1).padStart(2, '0')} /{' '}
                          {String(notes.highlights.length).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="about-note-arrows">
                        <button
                          type="button"
                          className="about-note-arrow"
                          onClick={() => stepHighlight(-1)}
                          aria-label="Previous highlight"
                        >
                          <CaretLeft weight="bold" size={13} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="about-note-arrow"
                          onClick={() => stepHighlight(1)}
                          aria-label="Next highlight"
                        >
                          <CaretRight weight="bold" size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="about-panels">
                      {notes.highlights.map((hl, index) => (
                        <div
                          key={`${hl.title}-${index}`}
                          role="tabpanel"
                          id={`pd-hl-panel-${index}`}
                          aria-labelledby={`pd-hl-tab-${index}`}
                          hidden={index !== safeHighlightIdx}
                          className="about-story-panel"
                        >
                          <h3 className="font-serif font-bold text-ink">{hl.title}</h3>
                          <p className="text-ink-soft">{hl.description}</p>
                        </div>
                      ))}
                    </div>

                    <div className="about-note-dots" aria-label="Highlight progress">
                      {notes.highlights.map((hl, index) => (
                        <button
                          key={`${hl.title}-dot-${index}`}
                          type="button"
                          className="pd-hl-dot"
                          aria-label={`Show highlight ${index + 1}: ${hl.title}`}
                          aria-current={index === safeHighlightIdx ? 'true' : undefined}
                          data-active={index === safeHighlightIdx ? 'true' : 'false'}
                          onClick={() => setActiveHighlight(index)}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>

          <aside className="pd-sidebar">
            <div className="pd-card pd-sidebar-card">
              <div className="pd-sidebar-block">
                <span className="pd-sidebar-label">At a Glance</span>
                <div className="pd-facts-grid">
                  <div>
                    <span className="pd-fact-label">Category</span>
                    <span className="pd-fact-value">{category}</span>
                  </div>
                  <div>
                    <span className="pd-fact-label">Team</span>
                    <span className="pd-fact-value">{team}</span>
                  </div>
                </div>
              </div>

              {sortedTags.length > 0 && (
                <div className="pd-sidebar-block">
                  <span className="pd-sidebar-label">Built With</span>
                  <div className="pd-tech-tags">
                    {sortedTags.map(({ tag, category: cat }) => (
                      <span key={tag} className="pd-tech-tag" data-cat={cat}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {resources.length > 0 && (
                <div className="pd-sidebar-block">
                  <span className="pd-sidebar-label">Resources</span>
                  <div className="pd-resource-list">
                    {resources.map(({ modalLabel, url, Icon }) => (
                      <a
                        key={modalLabel}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pd-resource-link"
                      >
                        <span className="pd-resource-left">
                          <Icon weight="bold" size={15} aria-hidden="true" />
                          <span>{modalLabel}</span>
                        </span>
                        <ArrowUpRight weight="bold" size={14} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>

        <nav id="sec-next" className="pd-trail-nav" aria-label="Continue to other projects">
          <div className="pd-trail-head">
            <span className="pd-eyebrow">Continue Along the Trail</span>
          </div>

          <div className="pd-trail-grid">
            <Link
              to={`/projects/${prevProject.slug}`}
              className="pd-card pd-trail-card prev"
              data-tone={prevTone}
            >
              <div className="pd-trail-thumb">
                {prevThumb ? (
                  <img src={prevThumb} alt="" loading="lazy" />
                ) : (
                  <span className="pd-trail-thumb-fallback">{getProjectCategory(prevProject)}</span>
                )}
              </div>
              <div className="pd-trail-body">
                <div className="pd-trail-top">
                  <span className="pd-trail-dir">Previous</span>
                  <span className="pd-trail-pill">{String(prevProject.meta.badge || 'Project')}</span>
                </div>
                <span className="pd-trail-title">{String(prevProject.meta.title || prevProject.slug)}</span>
                <span className="pd-trail-sub">{String(prevProject.meta.summary || '')}</span>
              </div>
              <span className="pd-trail-arrow" aria-hidden="true">
                <ArrowLeft weight="bold" size={15} />
              </span>
            </Link>

            <Link
              to={`/projects/${nextProject.slug}`}
              className="pd-card pd-trail-card next"
              data-tone={nextTone}
            >
              <div className="pd-trail-thumb">
                {nextThumb ? (
                  <img src={nextThumb} alt="" loading="lazy" />
                ) : (
                  <span className="pd-trail-thumb-fallback">{getProjectCategory(nextProject)}</span>
                )}
              </div>
              <div className="pd-trail-body">
                <div className="pd-trail-top">
                  <span className="pd-trail-dir">Next</span>
                  <span className="pd-trail-pill">{String(nextProject.meta.badge || 'Project')}</span>
                </div>
                <span className="pd-trail-title">{String(nextProject.meta.title || nextProject.slug)}</span>
                <span className="pd-trail-sub">{String(nextProject.meta.summary || '')}</span>
              </div>
              <span className="pd-trail-arrow" aria-hidden="true">
                <ArrowRight weight="bold" size={15} />
              </span>
            </Link>
          </div>
        </nav>
      </div>

      {lightboxItem &&
        lightboxIdx !== null &&
        createPortal(
          <div
            className="pd-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Media preview"
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxIdx(null);
            }}
          >
            <div className="pd-lightbox-top">
              <span>
                {String(lightboxIdx + 1).padStart(2, '0')} / {String(media.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="pd-lightbox-close"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close fullscreen preview"
              >
                <X weight="bold" size={18} />
              </button>
            </div>

            <div className="pd-lightbox-stage">
              {media.length > 1 && (
                <button
                  type="button"
                  className="pd-lightbox-nav prev"
                  onClick={() => setLightboxIdx((lightboxIdx - 1 + media.length) % media.length)}
                  aria-label="Previous media"
                >
                  <CaretLeft weight="bold" size={18} />
                </button>
              )}

              <div className="pd-lightbox-media">
                {lightboxItem.type === 'video' && lightboxItem.ytId ? (
                  <iframe
                    className="pd-lightbox-iframe"
                    src={`https://www.youtube.com/embed/${lightboxItem.ytId}?autoplay=1&rel=0`}
                    title={lightboxItem.caption}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <img src={lightboxItem.src} alt={lightboxItem.caption} />
                )}
              </div>

              {media.length > 1 && (
                <button
                  type="button"
                  className="pd-lightbox-nav next"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % media.length)}
                  aria-label="Next media"
                >
                  <CaretRight weight="bold" size={18} />
                </button>
              )}
            </div>

            <div className="pd-lightbox-caption">{lightboxItem.caption}</div>
          </div>,
          document.body,
        )}
    </article>
  );
}
