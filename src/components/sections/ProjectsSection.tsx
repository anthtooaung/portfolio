import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowRight,
  ArrowSquareOut,
  ArrowsOutSimple,
  CaretLeft,
  CaretRight,
  GithubLogo,
  Play,
  PlayCircle,
  Presentation,
  X,
} from '@phosphor-icons/react';
import { SectionAtmosphere } from '@/components/shared/SectionAtmosphere';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { getProjects, type ProjectFile } from '@/lib/markdown';

type ProjectTone = 'clay' | 'moss' | 'stream' | 'gold';
type ModalTab = 'overview' | 'highlights' | 'stack';

interface ProjectMediaItem {
  type: 'video' | 'image';
  src: string;
  thumb: string;
  caption: string;
  ytId?: string;
}

const ALL_TONES: ProjectTone[] = ['clay', 'moss', 'stream', 'gold'];

function pickRandomTone(prev: ProjectTone | null): ProjectTone {
  const pool = prev ? ALL_TONES.filter((t) => t !== prev) : ALL_TONES;
  return pool[Math.floor(Math.random() * pool.length)];
}

function getYoutubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      return parsed.pathname.slice(1) || null;
    }
    return parsed.searchParams.get('v');
  } catch {
    return null;
  }
}

function getProjectMedia(project: ProjectFile): ProjectMediaItem[] {
  const title = String(project.meta.title || project.slug);
  const items: ProjectMediaItem[] = [];

  const ytUrl = resourceUrl(project.meta.youtube);
  if (ytUrl) {
    const ytId = getYoutubeId(ytUrl);
    if (ytId) {
      items.push({
        type: 'video',
        src: ytUrl,
        thumb: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
        caption: `${title} · Video walkthrough (YouTube)`,
        ytId,
      });
    }
  }

  const rawImages = project.meta.images;
  if (Array.isArray(rawImages)) {
    rawImages.forEach((entry, idx) => {
      if (typeof entry === 'string') {
        const src = resourceUrl(entry);
        if (src) {
          items.push({
            type: 'image',
            src,
            thumb: src,
            caption: `${title} · Screenshot ${idx + 1}`,
          });
        }
      } else if (entry && typeof entry === 'object') {
        const record = entry as Record<string, unknown>;
        const src = resourceUrl(record.src);
        if (src) {
          items.push({
            type: 'image',
            src,
            thumb: src,
            caption:
              typeof record.caption === 'string' && record.caption.trim()
                ? record.caption.trim()
                : `${title} · Screenshot ${idx + 1}`,
          });
        }
      }
    });
  } else {
    const singleImg = resourceUrl(project.meta.image);
    if (singleImg) {
      items.push({
        type: 'image',
        src: singleImg,
        thumb: singleImg,
        caption: `${title} · Preview`,
      });
    }
  }

  return items;
}

function getProjectTone(raw: unknown, index: number): ProjectTone {
  if (typeof raw === 'string' && ALL_TONES.includes(raw as ProjectTone)) {
    return raw as ProjectTone;
  }
  return ALL_TONES[index % ALL_TONES.length];
}

// Only render resources that have an actual web URL or local file path.
function resourceUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const url = value.trim();
  return /^(https?:\/\/|\/(?!\/))/i.test(url) ? url : null;
}

function projectResources(project: ProjectFile) {
  const hasBackendRepo = resourceUrl(project.meta.backendRepo) !== null;
  return [
    {
      label: 'Video',
      modalLabel: 'Watch Walkthrough',
      url: resourceUrl(project.meta.youtube),
      Icon: PlayCircle,
    },
    {
      label: 'Slides',
      modalLabel: 'View Slides',
      url: resourceUrl(project.meta.presentation),
      Icon: Presentation,
    },
    {
      label: 'Demo',
      modalLabel: 'Live Demo',
      url: resourceUrl(project.meta.demo),
      Icon: ArrowSquareOut,
    },
    {
      label: hasBackendRepo ? 'Frontend' : 'Source',
      modalLabel: hasBackendRepo ? 'Frontend Repo' : 'View Source Code',
      url: resourceUrl(project.meta.repo),
      Icon: GithubLogo,
    },
    {
      label: 'Backend',
      modalLabel: 'Backend Repo',
      url: resourceUrl(project.meta.backendRepo),
      Icon: GithubLogo,
    },
  ].filter((resource) => resource.url !== null);
}

function parseProjectNotes(markdown: string): {
  overview: string;
  highlights: string[];
  extraMarkdown: string;
} {
  const highlightsMatch = markdown.match(/##\s+Highlights\s*\n([\s\S]*)/i);
  if (!highlightsMatch || highlightsMatch.index === undefined) {
    return { overview: '', highlights: [], extraMarkdown: markdown };
  }

  const overview = markdown.slice(0, highlightsMatch.index).trim();
  const sectionBody = highlightsMatch[1].trim();
  const nextHeading = sectionBody.search(/^##\s+/m);
  const bulletsBlock = nextHeading >= 0 ? sectionBody.slice(0, nextHeading) : sectionBody;
  const extraMarkdown = nextHeading >= 0 ? sectionBody.slice(nextHeading).trim() : '';

  const highlights = bulletsBlock
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^[-*]\s+/.test(line))
    .map((line) => line.replace(/^[-*]\s+/, '').trim());

  return { overview, highlights, extraMarkdown };
}

const PROJECT_CATEGORIES = ['Web & AI', 'Desktop', 'Mobile'] as const;
type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

function getProjectCategory(project: ProjectFile): ProjectCategory {
  const raw = typeof project.meta.category === 'string' ? project.meta.category.trim() : '';
  if ((PROJECT_CATEGORIES as readonly string[]).includes(raw)) {
    return raw as ProjectCategory;
  }
  return 'Web & AI';
}

export function ProjectsSection() {
  const projects = getProjects();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [modalTone, setModalTone] = useState<ProjectTone>(() => pickRandomTone(null));
  const [activeTab, setActiveTab] = useState<ModalTab>('overview');
  const [mediaIndex, setMediaIndex] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [lockedGridHeight, setLockedGridHeight] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const filterTimerRef = useRef<number | null>(null);

  const openProjectModal = (idx: number) => {
    setSelectedIndex(idx);
    setModalTone((prev) => pickRandomTone(prev));
    setActiveTab('overview');
    setMediaIndex(0);
    setVideoPlaying(false);
    setLightboxOpen(false);
  };

  const closeProjectModal = () => {
    setSelectedIndex(null);
    setVideoPlaying(false);
    setLightboxOpen(false);
  };

  const categoryTabs = (() => {
    const counts = new Map<string, number>(PROJECT_CATEGORIES.map((cat) => [cat, 0]));
    projects.forEach((project) => {
      const cat = getProjectCategory(project);
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    });
    return [
      { label: 'All', count: projects.length },
      ...PROJECT_CATEGORIES.map((label) => ({ label, count: counts.get(label) ?? 0 })),
    ];
  })();

  const visibleProjects =
    activeCategory === 'All'
      ? projects
      : projects.filter((project) => getProjectCategory(project) === activeCategory);

  // Measure the full "All" grid height so switching tabs keeps the section height & sky consistent.
  useEffect(() => {
    if (activeCategory !== 'All' || isFiltering) return;
    const measure = () => {
      if (gridRef.current) {
        setLockedGridHeight(gridRef.current.offsetHeight);
      }
    };
    measure();
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, [activeCategory, isFiltering]);

  useEffect(() => {
    return () => {
      if (filterTimerRef.current) window.clearTimeout(filterTimerRef.current);
    };
  }, []);

  const handleCategoryChange = (label: string) => {
    if (label === activeCategory) return;
    setSelectedIndex(null);
    setActiveCategory(label);

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    if (filterTimerRef.current) window.clearTimeout(filterTimerRef.current);
    setIsFiltering(true);
    filterTimerRef.current = window.setTimeout(() => {
      setIsFiltering(false);
    }, 180);
  };

  const selected =
    selectedIndex !== null ? visibleProjects[selectedIndex] ?? null : null;
  const selectedGlobalIndex = selected
    ? projects.findIndex((p) => p.slug === selected.slug)
    : -1;
  const selectedTags = Array.isArray(selected?.meta.tags)
    ? (selected.meta.tags as string[])
    : [];
  const selectedResources = selected ? projectResources(selected) : [];
  const selectedNotes = selected ? parseProjectNotes(selected.content) : null;
  const selectedMedia = selected ? getProjectMedia(selected) : [];
  const activeMedia =
    selectedMedia.length > 0
      ? selectedMedia[Math.min(mediaIndex, selectedMedia.length - 1)]
      : null;
  const imageMediaIndices = selectedMedia.reduce<number[]>((acc, item, idx) => {
    if (item.type === 'image') acc.push(idx);
    return acc;
  }, []);
  const lightboxPos = imageMediaIndices.indexOf(mediaIndex);

  const availableTabs: { id: ModalTab; label: string }[] = selected && selectedNotes
    ? [
        { id: 'overview', label: 'Overview' },
        ...(selectedNotes.highlights.length > 0
          ? [{ id: 'highlights' as const, label: `Highlights (${selectedNotes.highlights.length})` }]
          : []),
        ...(selectedTags.length > 0
          ? [{ id: 'stack' as const, label: `Tech Stack (${selectedTags.length})` }]
          : []),
      ]
    : [];
  const currentTab: ModalTab = availableTabs.some((t) => t.id === activeTab)
    ? activeTab
    : 'overview';

  const stepProject = (delta: number) => {
    if (selectedIndex === null || visibleProjects.length === 0) return;
    const nextIdx = (selectedIndex + delta + visibleProjects.length) % visibleProjects.length;
    openProjectModal(nextIdx);
  };

  const stepMedia = (delta: number) => {
    if (selectedMedia.length <= 1) return;
    setMediaIndex((prev) => (prev + delta + selectedMedia.length) % selectedMedia.length);
    setVideoPlaying(false);
  };

  const stepLightbox = (delta: number) => {
    if (imageMediaIndices.length <= 1) return;
    const currentPos = imageMediaIndices.indexOf(mediaIndex);
    const start = currentPos >= 0 ? currentPos : 0;
    const nextPos = (start + delta + imageMediaIndices.length) % imageMediaIndices.length;
    setMediaIndex(imageMediaIndices[nextPos]);
  };

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (lightboxOpen) {
        if (event.key === 'Escape') {
          event.preventDefault();
          setLightboxOpen(false);
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          stepLightbox(-1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          stepLightbox(1);
        }
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepProject(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepProject(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, visibleProjects.length, lightboxOpen, mediaIndex, imageMediaIndices.length]);

  return (
    <section
      id="projects"
      className="day-sky projects-section flex flex-col justify-start py-12 md:py-16 lg:min-h-[calc(100svh-69px)] lg:py-14"
      aria-label="Selected Projects"
    >
      <SectionAtmosphere scene="campfire" />

      <div className="relative z-10 mx-auto w-full max-w-[1120px] px-6 md:pl-10 md:pr-20">
        <div className="mb-8 max-w-[600px]">
          <span className="eyebrow-label mb-2 text-terracotta before:bg-terracotta">
            Projects · Built Along the Trail
          </span>
          <h2 className="font-serif text-[clamp(1.95rem,3.2vw,2.65rem)] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
            Things I&apos;ve <span className="projects-heading-emphasis">built</span> with care
          </h2>
          <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-soft">
            A collection of web platforms, AI experiments, and desktop systems.
            Open any journal entry to read the architecture notes, watch a walkthrough, or browse the source.
          </p>

          {categoryTabs.length > 2 && (
            <div
              className="project-filter-bar"
              role="group"
              aria-label="Filter projects by category"
            >
              {categoryTabs.map(({ label, count }) => (
                <button
                  key={label}
                  type="button"
                  className="project-filter-tab"
                  aria-pressed={activeCategory === label}
                  onClick={() => handleCategoryChange(label)}
                >
                  <span>{label}</span>
                  <span className="project-filter-count">
                    {String(count).padStart(2, '0')}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div
          ref={gridRef}
          className="project-journal-grid"
          style={
            activeCategory !== 'All' && lockedGridHeight
              ? { minHeight: `${lockedGridHeight}px` }
              : undefined
          }
          aria-busy={isFiltering}
        >
          {isFiltering
            ? visibleProjects.map((project) => (
                <div
                  key={`skeleton-${project.slug}`}
                  className="project-journal-card pointer-events-none"
                  aria-hidden="true"
                >
                  <div className="project-card-meta">
                    <Skeleton className="h-6 w-28 rounded-full" />
                    <Skeleton className="h-4 w-24 rounded-md" />
                  </div>
                  <Skeleton className="h-7 w-2/3 rounded-lg" />
                  <Skeleton className="mt-3 h-4 w-full rounded-md" />
                  <Skeleton className="mt-2 h-4 w-4/5 rounded-md" />
                  <div className="project-card-tags">
                    <Skeleton className="h-6 w-16 rounded-md" />
                    <Skeleton className="h-6 w-20 rounded-md" />
                    <Skeleton className="h-6 w-14 rounded-md" />
                  </div>
                  <div className="project-card-footer">
                    <div className="project-card-links">
                      <Skeleton className="h-5 w-16 rounded-md" />
                      <Skeleton className="h-5 w-16 rounded-md" />
                    </div>
                    <Skeleton className="h-8 w-28 rounded-full" />
                  </div>
                </div>
              ))
            : visibleProjects.length === 0 ? (
                <div className="col-span-full flex items-center justify-center rounded-[14px_22px_14px_14px] border border-dashed border-border-strong bg-paper-card/75 px-6 py-12 text-center font-serif text-lg italic text-ink-muted">
                  No {activeCategory} projects published yet — check back soon.
                </div>
              ) : visibleProjects.map((project, index) => {
            const title = String(project.meta.title || project.slug);
            const globalIndex = projects.findIndex((p) => p.slug === project.slug);
            const tone = getProjectTone(project.meta.tone, globalIndex >= 0 ? globalIndex : index);
            const resources = projectResources(project);
            const tags = Array.isArray(project.meta.tags)
              ? (project.meta.tags as string[])
              : [];
            const entryNumber = String((globalIndex >= 0 ? globalIndex : index) + 1).padStart(2, '0');

            return (
              <article
                key={project.slug}
                className="project-journal-card"
                data-tone={tone}
                onClick={(event) => {
                  if ((event.target as HTMLElement).closest('a')) return;
                  openProjectModal(index);
                }}
              >
                <div className="project-card-meta">
                  <span className="project-card-badge">
                    <span className="project-card-badge-dot" aria-hidden="true" />
                    {String(project.meta.badge || 'Project')}
                  </span>
                  <span className="project-card-index">
                    No. {entryNumber}
                  </span>
                </div>

                <h3 className="project-card-title">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      openProjectModal(index);
                    }}
                  >
                    {title}
                  </button>
                </h3>

                <p className="project-card-summary">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{ p: ({ children }) => <>{children}</> }}
                  >
                    {String(project.meta.summary || project.content.trim().split('\n')[0])}
                  </ReactMarkdown>
                </p>

                {tags.length > 0 && (
                  <div className="project-card-tags">
                    {tags.map((tag) => (
                      <span key={tag} className="project-card-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="project-card-footer">
                  <div className="project-card-links">
                    {resources.map(({ label, url, Icon }) => (
                      <a
                        key={label}
                        href={url!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-card-link"
                      >
                        <Icon weight="duotone" className="size-4" aria-hidden="true" />
                        <span>{label}</span>
                      </a>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="project-card-open"
                    onClick={(event) => {
                      event.stopPropagation();
                      openProjectModal(index);
                    }}
                  >
                    <span>Field notes</span>
                    <ArrowRight weight="bold" className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Warm Parchment Tabbed-Journal Project Dialog */}
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) closeProjectModal();
        }}
      >
        <DialogContent
          showCloseButton={false}
          data-tone={modalTone}
          onEscapeKeyDown={(event) => {
            if (lightboxOpen) {
              event.preventDefault();
              setLightboxOpen(false);
            }
          }}
          className="project-modal-sheet max-h-[92svh] gap-0 overflow-hidden p-0 sm:max-w-[920px]"
        >
          {selected && selectedIndex !== null && selectedNotes && (
            <>
              <header className="project-modal-header">
                <div className="project-modal-header-main">
                  <div className="project-modal-meta-row">
                    <span className="project-modal-kicker">
                      {String(selected.meta.kicker || 'Featured Project')}
                    </span>
                    <span className="project-modal-entry">
                      · No.{' '}
                      {String(
                        (selectedGlobalIndex >= 0 ? selectedGlobalIndex : selectedIndex) + 1,
                      ).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="project-modal-title-row">
                    <DialogTitle className="project-modal-title">
                      {String(selected.meta.title || selected.slug)}
                    </DialogTitle>
                    {Boolean(selected.meta.badge) && (
                      <span className="project-modal-badge">
                        {String(selected.meta.badge)}
                      </span>
                    )}
                  </div>
                  <DialogDescription className="sr-only">
                    Detailed project media, notes, and links for{' '}
                    {String(selected.meta.title || selected.slug)}
                  </DialogDescription>
                </div>

                <DialogClose asChild>
                  <button
                    type="button"
                    className="project-modal-close"
                    aria-label="Close project details"
                  >
                    <X weight="bold" className="size-4" aria-hidden="true" />
                  </button>
                </DialogClose>
              </header>

              <div className="project-modal-body">
                {activeMedia && (
                  <figure className="project-modal-media">
                    <div className="project-modal-stage">
                      {activeMedia.type === 'video' && activeMedia.ytId ? (
                        videoPlaying ? (
                          <iframe
                            src={`https://www.youtube.com/embed/${activeMedia.ytId}?autoplay=1&rel=0`}
                            title={`${String(selected.meta.title || selected.slug)} YouTube walkthrough`}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        ) : (
                          <button
                            type="button"
                            className="project-modal-video-trigger"
                            onClick={() => setVideoPlaying(true)}
                            aria-label={`Play ${String(selected.meta.title || selected.slug)} walkthrough`}
                          >
                            <img
                              src={activeMedia.thumb}
                              alt={`${String(selected.meta.title || selected.slug)} walkthrough thumbnail`}
                            />
                            <span className="project-modal-play-center" aria-hidden="true">
                              <Play weight="fill" className="size-6 translate-x-[1px]" />
                            </span>
                            <span className="project-modal-play-badge">
                              <Play weight="fill" className="size-3.5" aria-hidden="true" />
                              <span>Play YouTube walkthrough</span>
                            </span>
                          </button>
                        )
                      ) : (
                        <>
                          <img src={activeMedia.src} alt={activeMedia.caption} decoding="async" />
                          <button
                            type="button"
                            className="project-modal-expand-btn"
                            onClick={() => setLightboxOpen(true)}
                          >
                            <ArrowsOutSimple weight="bold" className="size-3.5" aria-hidden="true" />
                            <span>Expand</span>
                          </button>
                        </>
                      )}

                      {selectedMedia.length > 1 && (
                        <>
                          <button
                            type="button"
                            className="project-modal-media-nav project-modal-media-prev"
                            onClick={() => stepMedia(-1)}
                            aria-label="Previous project media"
                          >
                            <CaretLeft weight="bold" className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="project-modal-media-nav project-modal-media-next"
                            onClick={() => stepMedia(1)}
                            aria-label="Next project media"
                          >
                            <CaretRight weight="bold" className="size-4" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>

                    <div className="project-modal-media-footer">
                      {selectedMedia.length > 1 && (
                        <div
                          className="project-modal-thumbs"
                          role="group"
                          aria-label="Project media gallery"
                        >
                          {selectedMedia.map((item, idx) => (
                            <button
                              key={`${item.type}-${item.src}-${idx}`}
                              type="button"
                              className="project-modal-thumb"
                              aria-current={idx === mediaIndex ? 'true' : undefined}
                              aria-label={
                                item.type === 'video'
                                  ? 'Show YouTube video'
                                  : `Show screenshot ${idx + 1}`
                              }
                              onClick={() => {
                                setMediaIndex(idx);
                                setVideoPlaying(false);
                              }}
                            >
                              <img src={item.thumb} alt="" loading="lazy" decoding="async" />
                              {item.type === 'video' && (
                                <span className="project-modal-thumb-tag">VID</span>
                              )}
                            </button>
                          ))}
                        </div>
                      )}

                      <figcaption className="project-modal-caption">
                        {activeMedia.caption}
                        {selectedMedia.length > 1
                          ? ` (${mediaIndex + 1}/${selectedMedia.length})`
                          : ''}
                      </figcaption>
                    </div>
                  </figure>
                )}

                <section className="project-modal-info" aria-label="Project notes">
                  <div
                    className="project-modal-tabs"
                    role="tablist"
                    aria-label="Project info sections"
                  >
                    {availableTabs.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={currentTab === tab.id}
                        className="project-modal-tab"
                        onClick={() => setActiveTab(tab.id)}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="project-modal-tabpanel" role="tabpanel">
                    {currentTab === 'overview' && (
                      <>
                        {typeof selected.meta.summary === 'string' &&
                          selected.meta.summary.trim() &&
                          selected.meta.summary.trim() !== selectedNotes.overview.trim() && (
                            <blockquote className="project-modal-hook">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{ p: ({ children }) => <>{children}</> }}
                              >
                                {selected.meta.summary.trim()}
                              </ReactMarkdown>
                            </blockquote>
                          )}

                        {selectedNotes.overview && (
                          <div className="project-modal-overview">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {selectedNotes.overview}
                            </ReactMarkdown>
                          </div>
                        )}

                        {selectedNotes.extraMarkdown && (
                          <div className="prose prose-sm max-w-none text-ink-soft prose-headings:font-serif prose-headings:text-ink prose-strong:font-bold prose-strong:text-ink prose-li:marker:text-moss">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {selectedNotes.extraMarkdown}
                            </ReactMarkdown>
                          </div>
                        )}
                      </>
                    )}

                    {currentTab === 'highlights' && selectedNotes.highlights.length > 0 && (
                      <ul className="project-modal-highlight-list">
                        {selectedNotes.highlights.map((item) => (
                          <li key={item}>
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm]}
                              components={{ p: ({ children }) => <>{children}</> }}
                            >
                              {item}
                            </ReactMarkdown>
                          </li>
                        ))}
                      </ul>
                    )}

                    {currentTab === 'stack' && selectedTags.length > 0 && (
                      <div className="project-modal-tags">
                        {selectedTags.map((tag) => (
                          <span key={tag} className="project-modal-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              </div>

              <footer className="project-modal-footer">
                <div className="project-modal-actions">
                  {selectedResources.map(({ modalLabel, url, Icon }, idx) => (
                    <a
                      key={modalLabel}
                      href={url!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={
                        idx === 0
                          ? 'project-modal-btn project-modal-btn-primary'
                          : 'project-modal-btn project-modal-btn-secondary'
                      }
                    >
                      <Icon weight="bold" className="size-4" aria-hidden="true" />
                      <span>{modalLabel}</span>
                    </a>
                  ))}
                </div>

                {visibleProjects.length > 1 && (
                  <div className="project-modal-pager" aria-label="Browse projects">
                    <button
                      type="button"
                      className="project-modal-pager-btn"
                      onClick={() => stepProject(-1)}
                      aria-label="Previous project"
                    >
                      <CaretLeft weight="bold" className="size-3.5" aria-hidden="true" />
                    </button>
                    <span className="project-modal-pager-label">
                      {selectedIndex + 1} / {visibleProjects.length}
                    </span>
                    <button
                      type="button"
                      className="project-modal-pager-btn"
                      onClick={() => stepProject(1)}
                      aria-label="Next project"
                    >
                      <CaretRight weight="bold" className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </footer>

              {lightboxOpen && activeMedia && activeMedia.type === 'image' && (
                <div
                  className="project-modal-lightbox"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Expanded project screenshot"
                  onClick={(event) => {
                    if (event.target === event.currentTarget) setLightboxOpen(false);
                  }}
                >
                  <div className="project-modal-lightbox-bar">
                    <span>
                      {activeMedia.caption}
                      {imageMediaIndices.length > 1 && lightboxPos >= 0
                        ? ` (${lightboxPos + 1} / ${imageMediaIndices.length})`
                        : ''}
                    </span>
                    <button
                      type="button"
                      className="project-modal-lightbox-close"
                      onClick={() => setLightboxOpen(false)}
                    >
                      Close (Esc)
                    </button>
                  </div>
                  <div
                    className="project-modal-lightbox-stage"
                    onClick={(event) => {
                      if (event.target === event.currentTarget) setLightboxOpen(false);
                    }}
                  >
                    {imageMediaIndices.length > 1 && (
                      <button
                        type="button"
                        className="project-modal-lightbox-nav project-modal-lightbox-prev"
                        onClick={() => stepLightbox(-1)}
                        aria-label="Previous screenshot"
                      >
                        <CaretLeft weight="bold" className="size-5" aria-hidden="true" />
                      </button>
                    )}
                    <img src={activeMedia.src} alt={activeMedia.caption} decoding="async" />
                    {imageMediaIndices.length > 1 && (
                      <button
                        type="button"
                        className="project-modal-lightbox-nav project-modal-lightbox-next"
                        onClick={() => stepLightbox(1)}
                        aria-label="Next screenshot"
                      >
                        <CaretRight weight="bold" className="size-5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
