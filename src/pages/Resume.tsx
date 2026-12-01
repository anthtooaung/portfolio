import { useState, type ElementType } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowSquareOut,
  Briefcase,
  Download,
  FileText,
  GearSix,
  GraduationCap,
  Trophy,
} from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PdfViewer } from '@/components/shared/PdfViewer';
import { getSection } from '@/lib/markdown';

interface ResumeItem {
  title?: string;
  organization?: string;
  period?: string;
  details?: string[];
}

interface ResumeSection {
  heading?: string;
  items?: ResumeItem[];
}

const SECTION_ICONS: Record<string, ElementType> = {
  Experience: Briefcase,
  Education: GraduationCap,
  Skills: GearSix,
  Certifications: Trophy,
};

export function ResumePage() {
  const [pdfOpen, setPdfOpen] = useState(false);
  const resume = getSection('resume.md');
  if (!resume) return null;

  const title = String(resume.meta.title || 'Resume');
  const subtitle = resume.meta.subtitle ? String(resume.meta.subtitle) : null;
  const pdf = resume.meta.pdf ? String(resume.meta.pdf) : null;
  const sections = (resume.meta.sections as ResumeSection[]) || [];

  return (
    <div className="py-14 md:py-20">
      <div className="mx-auto max-w-[1120px] px-6">
        <Button variant="outline" size="sm" asChild className="mb-8">
          <Link to="/">
            <ArrowLeft weight="bold" aria-hidden="true" />
            Back to Home
          </Link>
        </Button>

        {/* Header */}
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <Badge variant="dandelion" className="mb-4">
              <FileText weight="bold" className="size-3.5" aria-hidden="true" />
              Journal &amp; Résumé
            </Badge>
            <h1 className="font-serif text-[clamp(2.2rem,4.5vw,3.3rem)] font-bold leading-[1.1] text-ink">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-3 max-w-xl text-[1.02rem] leading-[1.75] text-ink-soft">
                {subtitle}
              </p>
            )}
          </div>

          {pdf && (
            <div className="flex shrink-0 items-center gap-3">
              <Button variant="outline" onClick={() => setPdfOpen(true)}>
                <ArrowSquareOut weight="bold" aria-hidden="true" />
                View PDF
              </Button>
              <Button asChild>
                <a href={pdf} download>
                  <Download weight="bold" aria-hidden="true" />
                  Download
                </a>
              </Button>
            </div>
          )}
        </div>

        {/* Resume sections */}
        <div className="space-y-10">
          {sections.map((section, i) => {
            const Icon = SECTION_ICONS[section.heading || ''] || Briefcase;
            return (
              <section key={i}>
                <div className="mb-5 flex items-center gap-2.5">
                  <span className="inline-flex size-8 items-center justify-center rounded-lg bg-moss-pale text-moss-dark">
                    <Icon weight="bold" className="size-4.5" aria-hidden="true" />
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-ink">
                    {section.heading}
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {section.items?.map((item, j) => (
                    <Card
                      key={j}
                      className="flex flex-col hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-ink-hover"
                    >
                      <CardHeader className="pb-2">
                        {item.period && (
                          <Badge variant="default" className="mb-2 self-start">
                            {item.period}
                          </Badge>
                        )}
                        <CardTitle className="text-[1.32rem]">
                          {item.title}
                        </CardTitle>
                        {item.organization && (
                          <p className="text-[0.9rem] font-semibold text-terracotta">
                            {item.organization}
                          </p>
                        )}
                      </CardHeader>

                      {item.details && item.details.length > 0 && (
                        <CardContent className="pt-2">
                          <ul className="list-disc space-y-2 pl-4.5 text-[0.92rem] leading-relaxed text-ink-soft marker:text-moss">
                            {item.details.map((detail, k) => (
                              <li key={k}>{detail}</li>
                            ))}
                          </ul>
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <p className="mt-12 text-center font-mono text-xs text-ink-muted">
          Last updated — {new Date().getFullYear()}
        </p>
      </div>

      {pdf && (
        <PdfViewer
          src={pdf}
          title={title}
          open={pdfOpen}
          onOpenChange={setPdfOpen}
        />
      )}
    </div>
  );
}
