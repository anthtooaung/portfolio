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
      <DialogContent className="flex h-[80vh] flex-col gap-0 p-0 sm:max-w-2xl md:max-w-3xl lg:max-w-4xl">
        <DialogHeader className="border-b px-4 py-3 pr-16">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="sr-only">
            PDF preview with open and download controls.
          </DialogDescription>
          <div className="flex items-center gap-2">
            <IconButton label="Open PDF in a new tab" asChild>
              <a href={src} target="_blank" rel="noopener noreferrer">
                <ArrowSquareOut aria-hidden="true" />
              </a>
            </IconButton>
            <IconButton label="Download PDF" asChild>
              <a href={src} download>
                <Download aria-hidden="true" />
              </a>
            </IconButton>
          </div>
        </DialogHeader>
        <div className="min-h-0 flex-1">
          <object
            data={src || undefined}
            type="application/pdf"
            className="size-full"
            aria-label={title}
          >
            <div className="flex h-full items-center justify-center gap-3 bg-muted p-4 text-sm text-muted-foreground">
              <p>Your browser cannot display this PDF.</p>
              <IconButton label="Open PDF in a new tab" asChild>
                <a href={src} target="_blank" rel="noopener noreferrer">
                  <ArrowSquareOut aria-hidden="true" />
                </a>
              </IconButton>
            </div>
          </object>
        </div>
      </DialogContent>
    </Dialog>
  );
}
