import { ArrowUp } from '@phosphor-icons/react';
import { SocialLinks } from '@/components/shared/SocialLinks';
export function Footer() {
  return (
    <footer className="wrap bar">
      <span>© {new Date().getFullYear()} Ant Htoo Aung</span>
      <SocialLinks />
      <button
        className="inline-flex items-center gap-2"
        onClick={() => window.scrollTo(0, 0)}
      >
        Back to top <ArrowUp />
      </button>
    </footer>
  );
}
