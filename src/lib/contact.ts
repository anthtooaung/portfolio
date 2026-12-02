import {
  EnvelopeSimple,
  GithubLogo,
  LinkedinLogo,
  Link as LinkIcon,
  TelegramLogo,
  TwitterLogo,
} from '@phosphor-icons/react';
import { getSection } from '@/lib/markdown';

interface Social {
  name: string;
  url: string;
}

const SOCIAL_ICONS = {
  Email: EnvelopeSimple,
  GitHub: GithubLogo,
  LinkedIn: LinkedinLogo,
  Telegram: TelegramLogo,
  Twitter: TwitterLogo,
};
const section = getSection('home/contact.md');

export const contact = {
  title: String(section?.meta.title || 'Get in touch'),
  description: section?.content.trim() || '',
  email: section?.meta.email ? String(section.meta.email) : null,
  socials: ((section?.meta.socials as Social[]) || []).map((social) => ({
    ...social,
    icon: SOCIAL_ICONS[social.name as keyof typeof SOCIAL_ICONS] || LinkIcon,
  })),
};
