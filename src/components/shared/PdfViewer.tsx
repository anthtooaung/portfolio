import { ArrowSquareOut, Download } from '@phosphor-icons/react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { IconButton } from '@/components/shared/IconButton';

interface PdfViewerProps {
  src: string;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PdfViewer({ src, title, open, onOpenChange }: PdfViewerProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[82vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl md:max-w-3xl lg:max-w-4xl">
        <DialogHeader className="flex-row items-center justify-between border-b-[1.5px] border-border-soft bg-paper-warm/50 px-5 py-3.5 pr-16">
          <div>
            <DialogTitle className="text-xl">{title}</DialogTitle>
            <DialogDescription className="sr-only">
              PDF preview with open and download controls.
            </DialogDescription>
          </div>
          <div className="flex items-center gap-2">
            <IconButton label="Open PDF in a new tab" className="size-9" asChild>
              <a href={src} target="_blank" rel="noopener noreferrer">
                <ArrowSquareOut aria-hidden="true" weight="bold" />
              </a>
            </IconButton>
            <IconButton label="Download PDF" variant="default" className="size-9" asChild>
              <a href={src} download>
                <Download aria-hidden="true" weight="bold" />
              </a>
            </IconButton>
          </div>
        </DialogHeader>
        <div className="min-h-0 flex-1 bg-paper">
          <object
            data={src || undefined}
            type="application/pdf"
            className="size-full"
            aria-label={title}
          >
            <div className="flex h-full items-center justify-center gap-3 bg-paper-warm p-4 text-sm text-ink-soft">
              <p>Your browser cannot display this PDF.</p>
              <IconButton label="Open PDF in a new tab" asChild>
                <a href={src} target="_blank" rel="noopener noreferrer">
                  <ArrowSquareOut aria-hidden="true" weight="bold" />
                </a>
              </IconButton>
            </div>
          </object>
        </div>
      </DialogContent>
    </Dialog>
  );
}
