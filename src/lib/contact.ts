import { GithubLogo, LinkedinLogo, Link as LinkIcon, TwitterLogo } from '@phosphor-icons/react';
import contactRaw from '@/content/home/contact.md?raw';
import { parseFrontmatter } from '@/lib/markdown';

interface Social {
  name: string;
  url: string;
}

const SOCIAL_ICONS = { GitHub: GithubLogo, LinkedIn: LinkedinLogo, Twitter: TwitterLogo };
const section = parseFrontmatter(contactRaw);

export const contact = {
  title: String(section?.meta.title || 'Get in touch'),
  description: section?.content.trim() || '',
  email: section?.meta.email ? String(section.meta.email) : null,
  socials: ((section?.meta.socials as Social[]) || []).map((social) => ({
    ...social,
    icon: SOCIAL_ICONS[social.name as keyof typeof SOCIAL_ICONS] || LinkIcon,
  })),
};
