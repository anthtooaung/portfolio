import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowSquareOut, ArrowUpRight, GithubLogo } from '@phosphor-icons/react';
import { SectionAtmosphere } from '@/components/shared/SectionAtmosphere';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { getProjects, type ProjectFile } from '@/lib/markdown';

type ProjectTone = 'clay' | 'moss' | 'stream' | 'gold';

const TONE_BADGE_CLASSES: Record<ProjectTone, string> = {
  clay: 'bg-terracotta-pale text-terracotta border-terracotta/25',
  moss: 'bg-moss-pale text-moss-dark border-moss/25',
  stream: 'bg-stream-pale text-stream border-stream/25',
  gold: 'bg-dandelion-pale text-[#805914] border-dandelion/30',
};

function getProjectTone(raw: unknown, index: number): ProjectTone {
  const valid: ProjectTone[] = ['clay', 'moss', 'stream', 'gold'];
  if (typeof raw === 'string' && valid.includes(raw as ProjectTone)) {
    return raw as ProjectTone;
  }
  return valid[index % valid.length];
}

export function ProjectsSection() {
  const projects = getProjects();
  const [selected, setSelected] = useState<ProjectFile | null>(null);

  const selectedTags = Array.isArray(selected?.meta.tags)
    ? (selected.meta.tags as string[])
    : [];
  const selectedDemo = selected?.meta.demo ? String(selected.meta.demo) : null;
  const selectedRepo = selected?.meta.repo ? String(selected.meta.repo) : null;

  return (
    <section
      id="projects"
      className="day-sky projects-section flex flex-col py-10 md:py-12 lg:min-h-[calc(100svh-69px)] lg:py-8"
      aria-label="Selected Projects"
    >
      <SectionAtmosphere scene="campfire" />

      <div className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col justify-center px-6 md:pl-10 md:pr-20">
        <div className="projects-layout my-auto grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          {/* Left column: Heading + 4 clean watercolor project rows */}
          <div className="min-w-0">
            <span className="eyebrow-label mb-2 text-terracotta before:bg-terracotta">
              Projects · Built Along the Trail
            </span>
            <h2 className="font-serif text-[clamp(1.95rem,3.2vw,2.65rem)] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
              Things I&apos;ve{' '}
              <span className="projects-heading-emphasis">shipped</span> with care.
            </h2>
            <p className="mt-2.5 max-w-[490px] text-[0.95rem] leading-[1.6] text-ink-soft">
              Selected full-stack web platforms, AI experiments, and desktop systems—from hackathon data maps to open-source tools.
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              {projects.map((project, index) => {
                const title = String(project.meta.title || project.slug);
                const badge = project.meta.badge ? String(project.meta.badge) : 'Featured';
                const summary = project.meta.summary
                  ? String(project.meta.summary)
                  : project.content.trim().split('\n')[0];
                const tags = Array.isArray(project.meta.tags)
                  ? (project.meta.tags as string[])
                  : [];
                const tone = getProjectTone(project.meta.tone, index);

                return (
                  <button
                    key={project.slug}
                    type="button"
                    onClick={() => setSelected(project)}
                    className="project-row group flex w-full items-start justify-between gap-3.5 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-serif text-[1.12rem] font-bold leading-[1.2] text-ink">
                          {title}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.08em] ${TONE_BADGE_CLASSES[tone]}`}
                        >
                          {badge}
                        </span>
                      </div>
                      <p className="mt-1 text-[0.87rem] leading-[1.5] text-ink-soft">
                        {summary}
                      </p>
                      {tags.length > 0 && (
                        <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[0.7rem] text-ink-muted">
                          {tags.map((tag, tagIdx) => (
                            <span key={tag}>
                              {tagIdx > 0 && (
                                <span aria-hidden="true" className="mr-1.5 opacity-60">
                                  ·
                                </span>
                              )}
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <span
                      aria-hidden="true"
                      className="project-row-arrow mt-0.5 inline-flex size-[30px] shrink-0 items-center justify-center rounded-full border border-border-strong/55 bg-paper-card/80 text-ink-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-terracotta group-hover:text-terracotta"
                    >
                      <ArrowUpRight weight="bold" className="size-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right column: Full-size campfire illustration matching Hero & About */}
          <figure className="projects-art order-first mx-auto flex flex-col items-center text-center lg:order-none">
            <img
              src="/assets/ant-campfire.png"
              alt="Illustration of the ant sitting by a warm campfire beside a leaf tent surrounded by glowing fireflies"
              width={1024}
              height={1024}
              loading="lazy"
              className="illustration h-auto w-full object-contain"
            />
            <figcaption className="mt-1 max-w-[340px] -rotate-2 font-hand text-[1.2rem] font-bold leading-[1.35] text-terracotta">
              &ldquo;Good builds start around a warm fire.&rdquo;
            </figcaption>
          </figure>
        </div>
      </div>

      {/* Project Field Notes Dialog */}
      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          {selected && (
            <>
              <DialogHeader>
                <span className="eyebrow-label mb-1">
                  {String(selected.meta.kicker || 'Featured Project')}
                </span>
                <DialogTitle className="text-[1.75rem]">
                  {String(selected.meta.title || selected.slug)}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Detailed project notes and links for {String(selected.meta.title || selected.slug)}
                </DialogDescription>
              </DialogHeader>

              <div className="prose prose-sm max-w-none text-ink-soft prose-headings:font-serif prose-headings:text-ink prose-li:marker:text-moss">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {selected.content}
                </ReactMarkdown>
              </div>

              {selectedTags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {selectedTags.map((tag) => (
                    <Badge key={tag} variant="default">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}

              {(selectedDemo || selectedRepo) && (
                <DialogFooter className="pt-2 sm:justify-start">
                  {selectedDemo && (
                    <Button asChild>
                      <a href={selectedDemo} target="_blank" rel="noopener noreferrer">
                        <ArrowSquareOut weight="bold" aria-hidden="true" />
                        Live Demo
                      </a>
                    </Button>
                  )}
                  {selectedRepo && (
                    <Button variant="outline" asChild>
                      <a href={selectedRepo} target="_blank" rel="noopener noreferrer">
                        <GithubLogo weight="bold" aria-hidden="true" />
                        View on GitHub
                      </a>
                    </Button>
                  )}
                </DialogFooter>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
