import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowRight,
  ArrowSquareOut,
  CaretLeft,
  CaretRight,
  GithubLogo,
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

function getProjectTone(raw: unknown, index: number): ProjectTone {
  const valid: ProjectTone[] = ['clay', 'moss', 'stream', 'gold'];
  if (typeof raw === 'string' && valid.includes(raw as ProjectTone)) {
    return raw as ProjectTone;
  }
  return valid[index % valid.length];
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

function formatProjectDate(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim()) return '';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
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

function getProjectCategory(project: ProjectFile): string {
  const raw = project.meta.category ?? project.meta.badge;
  return typeof raw === 'string' && raw.trim() ? raw.trim() : 'Other';
}

export function ProjectsSection() {
  const projects = getProjects();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isFiltering, setIsFiltering] = useState(false);
  const [lockedGridHeight, setLockedGridHeight] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const filterTimerRef = useRef<number | null>(null);

  const categoryTabs = (() => {
    const counts = new Map<string, number>();
    projects.forEach((project) => {
      const cat = getProjectCategory(project);
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    });
    return [
      { label: 'All', count: projects.length },
      ...Array.from(counts.entries()).map(([label, count]) => ({ label, count })),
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
  const selectedTone =
    selected && selectedGlobalIndex >= 0
      ? getProjectTone(selected.meta.tone, selectedGlobalIndex)
      : 'clay';
  const selectedTags = Array.isArray(selected?.meta.tags)
    ? (selected.meta.tags as string[])
    : [];
  const selectedResources = selected ? projectResources(selected) : [];
  const selectedNotes = selected ? parseProjectNotes(selected.content) : null;
  const selectedDate = selected ? formatProjectDate(selected.meta.date) : '';

  const stepProject = (delta: number) => {
    setSelectedIndex((prev) => {
      if (prev === null || visibleProjects.length === 0) return prev;
      return (prev + delta + visibleProjects.length) % visibleProjects.length;
    });
  };

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setSelectedIndex((prev) =>
          prev === null
            ? prev
            : (prev - 1 + visibleProjects.length) % visibleProjects.length,
        );
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setSelectedIndex((prev) =>
          prev === null ? prev : (prev + 1) % visibleProjects.length,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, visibleProjects.length]);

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
            Things I&apos;ve <span className="projects-heading-emphasis">built</span> with care.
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
            : visibleProjects.map((project, index) => {
            const title = String(project.meta.title || project.slug);
            const globalIndex = projects.findIndex((p) => p.slug === project.slug);
            const tone = getProjectTone(project.meta.tone, globalIndex >= 0 ? globalIndex : index);
            const resources = projectResources(project);
            const tags = Array.isArray(project.meta.tags)
              ? (project.meta.tags as string[])
              : [];
            const entryNumber = String((globalIndex >= 0 ? globalIndex : index) + 1).padStart(2, '0');
            const dateLabel = formatProjectDate(project.meta.date);

            return (
              <article
                key={project.slug}
                className="project-journal-card"
                data-tone={tone}
                onClick={(event) => {
                  if ((event.target as HTMLElement).closest('a')) return;
                  setSelectedIndex(index);
                }}
              >
                <div className="project-card-meta">
                  <span className="project-card-badge">
                    <span className="project-card-badge-dot" aria-hidden="true" />
                    {String(project.meta.badge || 'Project')}
                  </span>
                  <span className="project-card-index">
                    No. {entryNumber}
                    {dateLabel ? ` · ${dateLabel}` : ''}
                  </span>
                </div>

                <h3 className="project-card-title">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedIndex(index);
                    }}
                  >
                    {title}
                  </button>
                </h3>

                <p className="project-card-summary">
                  {String(project.meta.summary || project.content.trim().split('\n')[0])}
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
                      setSelectedIndex(index);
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

      {/* Storybook Field-Note Project Dialog */}
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedIndex(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          data-tone={selectedTone}
          className="project-modal-sheet max-h-[86svh] gap-0 overflow-hidden p-0 sm:max-w-[640px]"
        >
          {selected && selectedIndex !== null && selectedNotes && (
            <>
              <header className="project-modal-header">
                <div className="project-modal-topbar">
                  <span className="project-modal-kicker">
                    {String(selected.meta.kicker || 'Featured Project')}
                  </span>
                  <DialogClose asChild>
                    <button
                      type="button"
                      className="project-modal-close"
                      aria-label="Close project details"
                    >
                      <X weight="bold" className="size-4" aria-hidden="true" />
                    </button>
                  </DialogClose>
                </div>

                <DialogTitle className="project-modal-title">
                  {String(selected.meta.title || selected.slug)}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Detailed project notes and links for {String(selected.meta.title || selected.slug)}
                </DialogDescription>

                <div className="project-modal-meta">
                  <span>
                    Entry No.{' '}
                    {String((selectedGlobalIndex >= 0 ? selectedGlobalIndex : selectedIndex) + 1).padStart(2, '0')}
                  </span>
                  {selectedDate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{selectedDate}</span>
                    </>
                  )}
                </div>
              </header>

              <div className="project-modal-body">
                {selectedNotes.overview && (
                  <p className="project-modal-overview">{selectedNotes.overview}</p>
                )}

                {selectedNotes.highlights.length > 0 && (
                  <div className="project-modal-highlights">
                    <span className="project-modal-label">Key Highlights</span>
                    <ul>
                      {selectedNotes.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedNotes.extraMarkdown && (
                  <div className="prose prose-sm max-w-none text-ink-soft prose-headings:font-serif prose-headings:text-ink prose-li:marker:text-moss">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {selectedNotes.extraMarkdown}
                    </ReactMarkdown>
                  </div>
                )}

                {selectedTags.length > 0 && (
                  <div>
                    <span className="project-modal-label">Built With</span>
                    <div className="project-modal-tags">
                      {selectedTags.map((tag) => (
                        <span key={tag} className="project-modal-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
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
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
