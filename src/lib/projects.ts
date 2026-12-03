import {
  ArrowSquareOut,
  GithubLogo,
  PlayCircle,
  Presentation,
} from '@phosphor-icons/react';
import type { ProjectFile } from '@/lib/markdown';

export type ProjectTone = 'clay' | 'moss' | 'stream' | 'gold';
export const ALL_TONES: ProjectTone[] = ['clay', 'moss', 'stream', 'gold'];

export const PROJECT_CATEGORIES = ['Web & AI', 'Desktop', 'Mobile'] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export interface ProjectMediaItem {
  type: 'video' | 'image';
  src: string;
  thumb: string;
  caption: string;
  ytId?: string;
}

export interface ParsedHighlight {
  title: string;
  description: string;
  tabLabel: string;
}

export function resourceUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const url = value.trim();
  return /^(https?:\/\/|\/(?!\/))/i.test(url) ? url : null;
}

export function getYoutubeId(url: string): string | null {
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

export function getProjectTone(raw: unknown, index: number): ProjectTone {
  if (typeof raw === 'string' && ALL_TONES.includes(raw as ProjectTone)) {
    return raw as ProjectTone;
  }
  return ALL_TONES[index % ALL_TONES.length];
}

export function getProjectCategory(project: ProjectFile): ProjectCategory {
  const raw = typeof project.meta.category === 'string' ? project.meta.category.trim() : '';
  if ((PROJECT_CATEGORIES as readonly string[]).includes(raw)) {
    return raw as ProjectCategory;
  }
  return 'Web & AI';
}

export function getProjectMedia(project: ProjectFile): ProjectMediaItem[] {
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

export function projectResources(project: ProjectFile) {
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
  ].filter((resource): resource is { label: string; modalLabel: string; url: string; Icon: typeof GithubLogo } => resource.url !== null);
}

export function parseProjectNotes(
  markdown: string,
  highlightTabs?: unknown,
): {
  lead: string;
  story: string;
  highlights: ParsedHighlight[];
  extraMarkdown: string;
} {
  const customTabs = Array.isArray(highlightTabs)
    ? highlightTabs.map((t) => String(t).trim()).filter(Boolean)
    : [];

  const highlightsMatch = markdown.match(/##\s+Highlights\s*\n([\s\S]*)/i);
  const rawOverview =
    highlightsMatch && highlightsMatch.index !== undefined
      ? markdown.slice(0, highlightsMatch.index).trim()
      : markdown.trim();

  const paragraphs = rawOverview
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  let lead = '';
  let story = rawOverview;
  if (paragraphs.length >= 2) {
    lead = paragraphs[0].replace(/^\*\*(.*)\*\*$/, '$1').trim();
    story = paragraphs.slice(1).join('\n\n');
  }

  if (!highlightsMatch || highlightsMatch.index === undefined) {
    return { lead, story, highlights: [], extraMarkdown: '' };
  }

  const sectionBody = highlightsMatch[1].trim();
  const nextHeading = sectionBody.search(/^##\s+/m);
  const bulletsBlock = nextHeading >= 0 ? sectionBody.slice(0, nextHeading) : sectionBody;
  const extraMarkdown = nextHeading >= 0 ? sectionBody.slice(nextHeading).trim() : '';

  const highlights = bulletsBlock
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^[-*]\s+/.test(line))
    .map((line, idx) => {
      const cleaned = line.replace(/^[-*]\s+/, '').trim();
      const boldMatch = cleaned.match(/^\*\*(.+?):?\*\*:?\s*([\s\S]*)$/);
      const title = boldMatch ? boldMatch[1].replace(/:$/, '').trim() : `Highlight ${idx + 1}`;
      const description = boldMatch ? boldMatch[2].trim() : cleaned;
      const tabLabel = customTabs[idx] || title;
      return { title, description, tabLabel };
    });

  return { lead, story, highlights, extraMarkdown };
}

export type SkillCategoryKey = 'lang' | 'ui' | 'backend' | 'db' | 'ai' | 'tool';

const SKILL_CATEGORY_MAP: Record<string, SkillCategoryKey> = {
  TypeScript: 'lang',
  Python: 'lang',
  PHP: 'lang',
  Java: 'lang',
  React: 'ui',
  'React 19': 'ui',
  'React Native': 'ui',
  JavaFX: 'ui',
  FastAPI: 'backend',
  Laravel: 'backend',
  Express: 'backend',
  'Express 5': 'backend',
  WebSockets: 'backend',
  MVC: 'backend',
  PostgreSQL: 'db',
  MySQL: 'db',
  SQLite: 'db',
  'OpenAI API': 'ai',
  Gemini: 'ai',
  ElevenLab: 'ai',
  ElevenLabs: 'ai',
  Docker: 'tool',
  Vite: 'tool',
  ESLint: 'tool',
};

const SKILL_CATEGORY_ORDER: SkillCategoryKey[] = ['lang', 'ui', 'backend', 'db', 'ai', 'tool'];

export function getSkillCategory(tag: string): SkillCategoryKey {
  return SKILL_CATEGORY_MAP[tag.trim()] ?? 'tool';
}

export function sortTagsByCategory(tags: string[]): { tag: string; category: SkillCategoryKey }[] {
  return [...tags]
    .map((tag) => ({ tag, category: getSkillCategory(tag) }))
    .sort(
      (a, b) =>
        SKILL_CATEGORY_ORDER.indexOf(a.category) - SKILL_CATEGORY_ORDER.indexOf(b.category),
    );
}
