import { EnvelopeSimple } from '@phosphor-icons/react';
import ReactMarkdown from 'react-markdown';
import { IconButton } from '@/components/shared/IconButton';
import { SocialLinks } from '@/components/shared/SocialLinks';
import { contact } from '@/lib/contact';

export function ContactSection() {
  return (
    <section id="contact" className="bg-muted/30 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mb-2 text-3xl font-bold tracking-tight">{contact.title}</h2>
        <div className="prose prose-lg mb-8 text-muted-foreground dark:prose-invert">
          <ReactMarkdown>{contact.description}</ReactMarkdown>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {contact.email && (
            <IconButton label={`Email ${contact.email}`} variant="outline" asChild>
              <a href={`mailto:${contact.email}`}><EnvelopeSimple aria-hidden="true" weight="bold" /></a>
            </IconButton>
          )}
          <SocialLinks />
        </div>
      </div>
    </section>
  );
}
