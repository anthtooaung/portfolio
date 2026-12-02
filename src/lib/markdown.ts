// src/lib/markdown.ts

/** Parsed markdown file metadata and content */
export interface MarkdownFile {
  meta: Record<string, unknown>;
  content: string;
}

/** Parsed project file with slug */
export interface ProjectFile extends MarkdownFile {
  slug: string;
}

// Individual raw imports (Vite 8 / rolldown doesn't support import.meta.glob with .md)
import heroRaw from '../content/home/hero.md?raw';
import aboutRaw from '../content/home/about.md?raw';
import skillsRaw from '../content/home/skills.md?raw';
import contactRaw from '../content/home/contact.md?raw';
import sevenEchoRaw from '../content/projects/7-echo.md?raw';
import myDiaryRaw from '../content/projects/my-diary.md?raw';
import siteSphereRaw from '../content/projects/sitesphere.md?raw';
import porscheRaw from '../content/projects/porsche-management.md?raw';
import mhatTanRaw from '../content/projects/mhat-tan.md?raw';
import quizClashRaw from '../content/projects/quizclash.md?raw';
import resumeRaw from '../content/resume.md?raw';

const modules: Record<string, string> = {
  './content/home/hero.md': heroRaw,
  './content/home/about.md': aboutRaw,
  './content/home/skills.md': skillsRaw,
  './content/home/contact.md': contactRaw,
  './content/projects/7-echo.md': sevenEchoRaw,
  './content/projects/my-diary.md': myDiaryRaw,
  './content/projects/sitesphere.md': siteSphereRaw,
  './content/projects/porsche-management.md': porscheRaw,
  './content/projects/mhat-tan.md': mhatTanRaw,
  './content/projects/quizclash.md': quizClashRaw,
  './content/resume.md': resumeRaw,
};

/**
 * Minimal frontmatter parser — browser-safe, no Node.js dependencies.
 * Expects YAML between --- delimiters at the top of the file.
 */
function parseYamlValue(value: string): unknown {
  if (value === '' || value === '[]') return [];
  if (value.startsWith('[') && value.endsWith(']')) {
    return value.slice(1, -1).split(',').map(s => parseYamlValue(s.trim()));
  }
  if (value.startsWith('"') && value.endsWith('"')) return value.slice(1, -1);
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (!isNaN(Number(value))) return Number(value);
  return value;
}

function parseYamlSimple(yaml: string): Record<string, unknown> {
  // JSON is valid YAML and preserves nested résumé/content structures.
  if (yaml.trimStart().startsWith('{')) return JSON.parse(yaml);
  const result: Record<string, unknown> = {};
  let currentKey = '';
  let isArray = false;
  let arrayItemIndent = -1;
  let currentObject: Record<string, unknown> | null = null;

  for (const line of yaml.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    // Array item (continuation of previous key)
    if (isArray && /^-\s/.test(trimmed)) {
      const indent = line.length - line.trimStart().length;

      // If the item has inline content like `- name: "React"`, parse as object
      const afterDash = trimmed.slice(2);
      const colonIdx = afterDash.indexOf(':');
      if (colonIdx !== -1) {
        const objKey = afterDash.slice(0, colonIdx).trim();
        const objValue = afterDash.slice(colonIdx + 1).trim();
        currentObject = { [objKey]: parseYamlValue(objValue) };
        arrayItemIndent = indent;
        (result[currentKey] as unknown[]).push(currentObject);
      } else {
        // Simple array item like `- item1`
        currentObject = null;
        arrayItemIndent = -1;
        (result[currentKey] as unknown[]).push(parseYamlValue(afterDash));
      }
      continue;
    }

    // Indented property under current array object (e.g., `  level: 90` under `- name: "React"`)
    if (currentObject && isArray && arrayItemIndent >= 0) {
      const indent = line.length - line.trimStart().length;
      const propColon = trimmed.indexOf(':');
      if (indent > arrayItemIndent && propColon !== -1) {
        const propKey = trimmed.slice(0, propColon).trim();
        const propValue = trimmed.slice(propColon + 1).trim();
        currentObject[propKey] = parseYamlValue(propValue);
        continue;
      }
    }

    const colon = trimmed.indexOf(':');
    if (colon === -1) continue;

    const key = trimmed.slice(0, colon).trim();
    const value = trimmed.slice(colon + 1).trim();

    currentKey = key;
    isArray = false;
    currentObject = null;
    arrayItemIndent = -1;

    if (value === '' || value === '[]') {
      result[key] = [];
      isArray = true;
    } else {
      result[key] = parseYamlValue(value);
    }
  }
  return result;
}

/**
 * Parse raw markdown into frontmatter metadata and body content.
 */
export function parseFrontmatter(raw: string): MarkdownFile {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { meta: {}, content: raw };
  const [, yaml, content] = match;
  return { meta: parseYamlSimple(yaml), content };
}

/**
 * Get a singleton section by its content path (e.g., 'home/hero.md').
 * Returns null if the file does not exist. Results are cached after first parse.
 */
const sectionCache = new Map<string, MarkdownFile | null>();

export function getSection(path: string): MarkdownFile | null {
  if (sectionCache.has(path)) return sectionCache.get(path)!;
  const key = `./content/${path}`;
  const raw = modules[key];
  const result = raw ? parseFrontmatter(raw as string) : null;
  sectionCache.set(path, result);
  return result;
}

/**
 * Get all project files from src/content/projects/.
 * Returns an array sorted by date (newest first). Results are cached.
 */
let projectsCache: ProjectFile[] | null = null;

export function getProjects(): ProjectFile[] {
  if (projectsCache) return projectsCache;

  const projects: ProjectFile[] = [];

  for (const [key, raw] of Object.entries(modules)) {
    if (key.startsWith('./content/projects/') && key !== './content/projects/_index.md') {
      const slug = key.replace('./content/projects/', '').replace('.md', '');
      const { meta, content } = parseFrontmatter(raw as string);
      projects.push({ meta, content, slug });
    }
  }

  // Sort by date, newest first
  projectsCache = projects.sort((a, b) => {
    const dateA = new Date(String(a.meta.date || 0));
    const dateB = new Date(String(b.meta.date || 0));
    return dateB.getTime() - dateA.getTime();
  });
  return projectsCache;
}
