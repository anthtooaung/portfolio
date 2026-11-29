import { SocialLinks } from '@/components/shared/SocialLinks';

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 md:flex-row">
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} mr.ant. Built with React, shadcn/ui &amp; Tailwind.
        </p>
        <SocialLinks />
      </div>
    </footer>
  );
}
