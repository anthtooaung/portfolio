import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowRight } from '@phosphor-icons/react';
import { SectionAtmosphere } from '@/components/shared/SectionAtmosphere';
import { Skeleton } from '@/components/ui/skeleton';
import { getProjects } from '@/lib/markdown';
import {
  PROJECT_CATEGORIES,
  getProjectCategory,
  getProjectTone,
  projectResources,
} from '@/lib/projects';

export function ProjectsSection() {
  const navigate = useNavigate();
  const projects = getProjects();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [isFiltering, setIsFiltering] = useState(false);
  const [lockedGridHeight, setLockedGridHeight] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const filterTimerRef = useRef<number | null>(null);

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
                const detailPath = `/projects/${project.slug}`;

                return (
                  <article
                    key={project.slug}
                    className="project-journal-card"
                    data-tone={tone}
                    onClick={(event) => {
                      if ((event.target as HTMLElement).closest('a')) return;
                      navigate(detailPath);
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
                      <Link
                        to={detailPath}
                        onClick={(event) => event.stopPropagation()}
                      >
                        {title}
                      </Link>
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
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="project-card-link"
                          >
                            <Icon weight="duotone" className="size-4" aria-hidden="true" />
                            <span>{label}</span>
                          </a>
                        ))}
                      </div>

                      <Link
                        to={detailPath}
                        className="project-card-open"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <span>Field notes</span>
                        <ArrowRight weight="bold" className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
        </div>
      </div>
    </section>
  );
}
