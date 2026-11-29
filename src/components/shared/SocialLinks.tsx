import { contact } from '@/lib/contact';
import { IconButton } from '@/components/shared/IconButton';

export function SocialLinks() {
  return (
    <div className="flex items-center gap-2">
      {contact.socials.map(({ name, url, icon: Icon }) => (
        <IconButton key={name} label={`${name} (opens in a new tab)`} asChild>
          <a href={url} target="_blank" rel="noopener noreferrer">
            <Icon aria-hidden="true" weight="bold" />
          </a>
        </IconButton>
      ))}
    </div>
  );
}
