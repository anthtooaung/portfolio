import { useState, type ReactNode } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

import { certificates, type CertificateId } from '@/lib/certificates';

export function CertificatePreview({ id, children, className, night = false }: {
  id: CertificateId; children: ReactNode; className?: string; night?: boolean;
}) {
  const [page, setPage] = useState(1);
  const { title, pages } = certificates[id];
  const image = `/certificates/${id}${page > 1 ? `-${page}` : ''}.webp`;

  return (
    <Dialog onOpenChange={open => { if (open) setPage(1); }}>
      <DialogTrigger className={className} aria-label={`View ${title}`}>{children}</DialogTrigger>
      <DialogContent aria-describedby={undefined} className={`certificate-preview w-fit max-h-[calc(100dvh-1rem)] max-w-[calc(100%-1rem)] grid-rows-[auto_minmax(0,1fr)_auto] gap-2 overflow-hidden p-3 sm:max-w-[min(42rem,calc(100%-2rem))] sm:p-4 ${night ? 'night-footer' : ''}`}>
        <DialogTitle className="min-h-9 content-center pr-12 text-xl">{title}</DialogTitle>
        <a href={image} target="_blank" rel="noopener noreferrer" className="flex min-h-0 items-center justify-center rounded cursor-zoom-in focus-visible:outline-2 focus-visible:outline-moss"
          aria-label={`View ${title}, page ${page} at full resolution in a new tab`}>
          <img className="block h-auto w-auto max-h-[min(62dvh,32rem,calc(100dvh-9rem))] max-w-full object-contain" src={image} alt={`${title}, page ${page} of ${pages}`} />
        </a>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Button asChild variant="outline" size="sm">
            <a href={image} target="_blank" rel="noopener noreferrer" aria-label="View full size in a new tab">View full size</a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={image} download>Download image</a>
          </Button>
          {pages > 1 && (
            <div className="about-note-arrows ml-auto [--card-accent:var(--moss)]">
              <span aria-live="polite" className="mr-2 font-mono text-xs tabular-nums text-ink-soft">{page} / {pages}</span>
              <button type="button" className="about-note-arrow disabled:pointer-events-none disabled:opacity-50"
                aria-label="Previous certificate page" disabled={page === 1} onClick={() => setPage(page - 1)}>
                <CaretLeft weight="bold" size={13} aria-hidden="true" />
              </button>
              <button type="button" className="about-note-arrow disabled:pointer-events-none disabled:opacity-50"
                aria-label="Next certificate page" disabled={page === pages} onClick={() => setPage(page + 1)}>
                <CaretRight weight="bold" size={13} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

