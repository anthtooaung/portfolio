import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowSquareOut, GithubLogo, PlayCircle, Presentation, BookOpen, Code } from '@phosphor-icons/react';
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

// Only render resources that have an actual web URL or local file path.
function resourceUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const url = value.trim();
  return /^(https?:\/\/|\/(?!\/))/i.test(url) ? url : null;
}

function projectResources(project: ProjectFile) {
  return [
    { label: 'Watch video', url: resourceUrl(project.meta.youtube), Icon: PlayCircle },
    { label: 'View slides', url: resourceUrl(project.meta.presentation), Icon: Presentation },
    { label: 'Live demo', url: resourceUrl(project.meta.demo), Icon: ArrowSquareOut },
    { label: 'Source code', url: resourceUrl(project.meta.repo), Icon: GithubLogo },
  ].filter((resource) => resource.url !== null);
}

export function ProjectsSection() {
  const projects = getProjects();
  const [selected, setSelected] = useState<ProjectFile | null>(null);

  const selectedTags = Array.isArray(selected?.meta.tags)
    ? (selected.meta.tags as string[])
    : [];
  const selectedResources = selected ? projectResources(selected) : [];

  return (
    <section
      id="projects"
      className="day-sky projects-section flex flex-col py-10 md:py-12 lg:min-h-[calc(100svh-69px)] lg:py-8"
      aria-label="Selected Projects"
    >
      <SectionAtmosphere scene="campfire" />

      <div className="relative z-10 mx-auto w-full max-w-[1120px] px-6 md:pl-10 md:pr-20">
        <div className="project-gallery-heading">
          <div>
            <span className="eyebrow-label mb-2 text-terracotta before:bg-terracotta">
              Projects · Built Along the Trail
            </span>
            <h2 className="font-serif text-[clamp(1.95rem,3.2vw,2.65rem)] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
              Things I&apos;ve <span className="projects-heading-emphasis">built</span> with care.
            </h2>
            <p className="mt-3 max-w-[560px] text-base leading-relaxed text-ink-soft">
              A collection of web platforms, AI experiments, and desktop tools.
              Explore the story, watch a walkthrough, or browse the slides.
            </p>
          </div>
          <img src="/assets/ant-campfire.png" alt="An ant sharing stories beside a campfire"
            width={1024} height={1024} loading="lazy" className="illustration project-gallery-art" />
        </div>

        <div className="project-gallery">
          {projects.map((project, index) => {
            const title = String(project.meta.title || project.slug);
            const tone = getProjectTone(project.meta.tone, index);
            const resources = projectResources(project);
            const cover = resourceUrl(project.meta.image);
            const tags = Array.isArray(project.meta.tags) ? project.meta.tags as string[] : [];
            const CoverIcon = resourceUrl(project.meta.youtube) ? PlayCircle
              : resourceUrl(project.meta.presentation) ? Presentation : Code;
            return (
              <article key={project.slug} className="project-showcase" data-tone={tone}>
                <button type="button" className="project-cover" onClick={() => setSelected(project)}
                  aria-label={`Read about ${title}`}>
                  {cover ? <img src={cover} alt="" loading="lazy" /> : (
                    <div className="project-cover-note" aria-hidden="true">
                      <CoverIcon weight="duotone" />
                      <span>{String(project.meta.badge || 'Project notes')}</span>
                    </div>
                  )}
                  <span className="project-cover-caption"><BookOpen aria-hidden="true" /> Explore project</span>
                </button>
                <div className="project-showcase-body">
                  <span className={`project-category ${TONE_BADGE_CLASSES[tone]}`}>
                    {String(project.meta.badge || 'Project')}
                  </span>
                  <h3 className="mt-3 font-serif text-[1.35rem] font-bold leading-tight text-ink">
                    <button type="button" className="text-left hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-4"
                      onClick={() => setSelected(project)}>{title}</button>
                  </h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">
                    {String(project.meta.summary || project.content.trim().split('\n')[0])}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink-muted">
                    {tags.map((tag) => <span key={tag}>{tag}</span>)}
                  </div>
                  <div className="project-resources">
                    {resources.map(({ label, url, Icon }) => (
                      <a key={label} href={url!} target="_blank" rel="noopener noreferrer">
                        <Icon weight="duotone" aria-hidden="true" />{label}
                      </a>
                    ))}
                    <button type="button" onClick={() => setSelected(project)}>
                      <BookOpen weight="duotone" aria-hidden="true" /> Details
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Project Field Notes Dialog */}
      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[85svh] overflow-y-auto">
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

              {selectedResources.length > 0 && (
                <DialogFooter className="flex-wrap pt-2 sm:justify-start">
                  {selectedResources.map(({ label, url, Icon }) => (
                    <Button key={label} variant="outline" asChild>
                      <a href={url!} target="_blank" rel="noopener noreferrer">
                        <Icon weight="bold" aria-hidden="true" />{label}
                      </a>
                    </Button>
                  ))}
                </DialogFooter>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
