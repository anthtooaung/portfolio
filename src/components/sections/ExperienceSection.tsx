import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getSection } from '@/lib/markdown';

interface ExperienceItem {
  title?: string;
  organization?: string;
  period?: string;
  details?: string[];
}

interface ResumeSection {
  heading?: string;
  items?: ExperienceItem[];
}

const DEFAULT_EXPERIENCE: ExperienceItem[] = [
  {
    period: '2023 — Present',
    title: 'Full-Stack Developer',
    organization: 'Freelance / Personal Projects',
    details: [
      'Built and deployed multiple web applications using React, TypeScript, and Node.js.',
      'Designed responsive UIs with Tailwind CSS and shadcn/ui component libraries.',
      'Implemented REST APIs, database schemas, and authentication flows.',
    ],
  },
  {
    period: '2022 — Present',
    title: 'Frontend Developer',
    organization: 'Open Source Contributions',
    details: [
      'Contributed to React-based projects and developer tooling.',
      'Built reusable component libraries with CVA variant patterns.',
      'Improved accessibility and performance in existing codebases.',
    ],
  },
];

export function ExperienceSection() {
  const resume = getSection('resume.md');
  const subtitle = resume?.meta.subtitle
    ? String(resume.meta.subtitle)
    : 'Full-stack developer with a passion for building modern web experiences.';

  const sections = (resume?.meta.sections as ResumeSection[]) || [];
  const experienceBlock = sections.find(
    (s) => s.heading?.toLowerCase() === 'experience',
  );
  const items =
    experienceBlock?.items && experienceBlock.items.length > 0
      ? experienceBlock.items
      : DEFAULT_EXPERIENCE;

  return (
    <section id="experience" className="day-sky py-20 md:py-22">
      <div className="mx-auto max-w-[1040px] px-6 md:pl-10 md:pr-20">
        <div>
          <span className="eyebrow-label mb-3.5">
            Experience · Along the Way
          </span>
          <h2 className="font-serif text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.12] text-ink">
            Growing through the things I build.
          </h2>
          <p className="mt-3.5 max-w-[560px] text-[1.02rem] leading-[1.75] text-ink-soft">
            {subtitle}
          </p>
        </div>

        <div className="mt-9.5 grid grid-cols-1 gap-6 md:grid-cols-2">
          {items.map((item, idx) => (
            <Card
              key={item.title || idx}
              className="flex flex-col hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-ink-hover"
            >
              <CardHeader className="px-6 pt-6.5 pb-2">
                {item.period && (
                  <Badge variant="default" className="mb-3.5 self-start">
                    {item.period}
                  </Badge>
                )}
                <CardTitle className="text-[1.32rem] leading-[1.25]">
                  {item.title}
                </CardTitle>
                {item.organization && (
                  <p className="mt-1 text-[0.9rem] font-semibold text-terracotta">
                    {item.organization}
                  </p>
                )}
              </CardHeader>

              {item.details && item.details.length > 0 && (
                <CardContent className="px-6 pb-6.5 pt-2">
                  <ul className="list-disc space-y-2 pl-4.5 text-[0.91rem] leading-relaxed text-ink-soft marker:text-moss">
                    {item.details.map((detail, i) => (
                      <li key={i}>{detail}</li>
                    ))}
                  </ul>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
