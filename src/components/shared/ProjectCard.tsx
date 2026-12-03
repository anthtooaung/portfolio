import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowSquareOut, GithubLogo, Code } from '@phosphor-icons/react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { IconButton } from '@/components/shared/IconButton';
import { cn } from '@/lib/utils';

export interface ProjectCardProps {
  slug: string;
  title: string;
  tags?: string[];
  date?: string;
  image?: string;
  description: string;
  demo?: string;
  repo?: string;
  index?: number;
}

function formatDate(raw?: string): string {
  if (!raw) return 'Featured';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function getSummaryExcerpt(markdown: string): string {
  const firstParagraph = markdown
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p && !p.startsWith('#') && !p.startsWith('-'));
  return firstParagraph || markdown.trim();
}

export function ProjectCard({
  slug,
  title,
  tags = [],
  date,
  image,
  description,
  demo,
  repo,
  index = 0,
}: ProjectCardProps) {
  const [open, setOpen] = useState(false);
  const isEven = index % 2 === 0;
  const isPortfolio = slug.includes('portfolio');
  const isDashboard = slug.includes('dashboard');
  const summary = getSummaryExcerpt(description);
  const formattedDate = formatDate(date);

  return (
    <>
      <Card
        tone={isEven ? 'moss' : 'gold'}
        className="group flex flex-col overflow-hidden"
      >
        {/* Watercolor stage */}
        <div
          aria-hidden="true"
          className={cn(
            'relative flex h-[256px] items-end justify-center overflow-hidden border-b-[1.5px] border-border-soft px-7 pt-6',
            isEven
              ? 'bg-[radial-gradient(circle_at_80%_20%,#f4f1df,#e2e8d2)]'
              : 'bg-[radial-gradient(circle_at_20%_20%,#faf3e1,#ebdcb9)]',
          )}
        >
          {image ? (
            <img
              src={image}
              alt={title}
              loading="lazy"
              className="size-full rounded-t-xl border-[1.5px] border-b-0 border-ink object-cover"
            />
          ) : (
            <div
              className={cn(
                'w-full max-w-[390px] overflow-hidden rounded-t-xl border-[1.5px] border-b-0 border-ink bg-paper shadow-[6px_8px_0_rgba(56,78,45,0.14)] transition-transform duration-200 group-hover:-translate-y-1 group-hover:rotate-0',
                isEven ? '-rotate-2 translate-y-1' : 'rotate-2 translate-y-1',
              )}
            >
              {/* Browser top bar */}
              <div className="flex h-[30px] items-center gap-1.5 border-b border-border-soft bg-paper-card px-3">
                <span className="size-2 rounded-full border-[1.2px] border-moss" />
                <span className="size-2 rounded-full border-[1.2px] border-moss" />
                <span className="size-2 rounded-full border-[1.2px] border-moss" />
                <span className="ml-auto font-mono text-[0.66rem] text-ink-muted">
                  {isDashboard ? 'demo.mrant.dev/dashboard' : `mr.ant / ${slug}`}
                </span>
              </div>

              {/* Browser body */}
              {isPortfolio ? (
                <div className="grid h-[184px] grid-cols-[1.05fr_0.95fr] items-center gap-2 px-4.5 py-4">
                  <div>
                    <h4 className="font-serif text-[1.2rem] font-bold leading-[1.15] text-ink">
                      A little curious.
                      <br />
                      <em className="text-moss">Always building.</em>
                    </h4>
                    <span className="mt-2.5 inline-block h-2.5 w-14 rounded bg-moss" />
                  </div>
                  <img
                    src="/assets/ant-explorer.webp"
                    alt=""
                    width={512}
                    height={512}
                    loading="lazy"
                    className="illustration h-auto w-full"
                  />
                </div>
              ) : isDashboard ? (
                <div className="flex h-[184px] flex-col justify-between px-4.5 py-4">
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Active', val: '2.4k' },
                      { label: 'Growth', val: '+18%' },
                      { label: 'Uptime', val: '99.9%' },
                    ].map((kpi) => (
                      <div
                        key={kpi.label}
                        className="rounded-lg border border-border-soft bg-paper-card px-2.5 py-2"
                      >
                        <div className="font-mono text-[0.58rem] uppercase text-ink-muted">
                          {kpi.label}
                        </div>
                        <div className="font-serif text-[0.95rem] font-bold text-moss-dark">
                          {kpi.val}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex h-[86px] items-end justify-between gap-2 border-b-[1.5px] border-border-strong pt-2.5">
                    {[
                      { h: '36%', warm: false },
                      { h: '62%', warm: false },
                      { h: '48%', warm: false },
                      { h: '82%', warm: true },
                      { h: '68%', warm: false },
                      { h: '94%', warm: true },
                    ].map((bar, idx) => (
                      <div
                        key={idx}
                        style={{ height: bar.h }}
                        className={cn(
                          'flex-1 rounded-t-md border border-b-0',
                          bar.warm
                            ? 'border-[#8b4222] bg-gradient-to-b from-[#e5b349] to-terracotta'
                            : 'border-moss-dark bg-gradient-to-b from-moss-light to-moss',
                        )}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex h-[184px] items-center justify-center">
                  <Code className="size-16 text-moss/40" />
                </div>
              )}
            </div>
          )}

          <span className="watercolor-note font-hand absolute bottom-3.5 right-4 rotate-4 rounded-lg border-[1.5px] border-border-strong bg-paper-card px-2.5 py-0.5 text-[1.08rem] font-semibold text-moss-dark shadow-[2px_2px_0_rgba(47,38,29,0.14)]">
            {isPortfolio ? 'Markdown-driven' : isDashboard ? 'Real-time charts' : 'Field build'}
          </span>
        </div>

        {/* Body */}
        <CardContent className="flex flex-1 flex-col p-7 pb-5">
          <div className="mb-2.5 flex items-center justify-between gap-2 font-mono text-[0.74rem] uppercase tracking-[0.08em] text-terracotta">
            <span>Featured Project</span>
            <span>{formattedDate}</span>
          </div>

          <h3 className="font-serif text-[1.65rem] font-bold leading-[1.2] text-ink">
            {title}
          </h3>

          <p className="mt-2.5 text-[0.95rem] leading-[1.7] text-ink-soft">
            {summary}
          </p>

          {tags.length > 0 && (
            <div className="mt-4.5 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Badge key={tag} variant="default">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>

        {/* Footer */}
        <CardFooter className="mt-auto flex-wrap justify-between px-7 pb-7 pt-2">
          <Button variant="outline" onClick={() => setOpen(true)}>
            Read Field Notes
          </Button>

          {(demo || repo) && (
            <div className="flex items-center gap-2.5">
              {demo && (
                <IconButton label={`Open ${title} live demo (new tab)`} asChild>
                  <a href={demo} target="_blank" rel="noopener noreferrer">
                    <ArrowSquareOut aria-hidden="true" weight="bold" />
                  </a>
                </IconButton>
              )}
              {repo && (
                <IconButton label={`View ${title} source on GitHub (new tab)`} asChild>
                  <a href={repo} target="_blank" rel="noopener noreferrer">
                    <GithubLogo aria-hidden="true" weight="bold" />
                  </a>
                </IconButton>
              )}
            </div>
          )}
        </CardFooter>
      </Card>

      {/* Project Field Notes Dialog (shadcn/ui Dialog) */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <span className="eyebrow-label mb-1">
              Featured Project · {formattedDate}
            </span>
            <DialogTitle className="text-[1.85rem]">{title}</DialogTitle>
            <DialogDescription className="sr-only">
              Detailed field notes and links for {title}
            </DialogDescription>
          </DialogHeader>

          <div className="prose prose-sm max-w-none text-ink-soft prose-headings:font-serif prose-headings:text-ink prose-li:marker:text-moss">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {description}
            </ReactMarkdown>
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {tags.map((tag) => (
                <Badge key={tag} variant="default">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          {(demo || repo) && (
            <DialogFooter className="pt-2 sm:justify-start">
              {demo && (
                <Button asChild>
                  <a href={demo} target="_blank" rel="noopener noreferrer">
                    <ArrowSquareOut weight="bold" aria-hidden="true" />
                    Live Demo
                  </a>
                </Button>
              )}
              {repo && (
                <Button variant="outline" asChild>
                  <a href={repo} target="_blank" rel="noopener noreferrer">
                    <GithubLogo weight="bold" aria-hidden="true" />
                    View Repository
                  </a>
                </Button>
              )}
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
