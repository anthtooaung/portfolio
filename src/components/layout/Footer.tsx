import { Link } from 'react-router-dom';
import { SocialLinks } from '@/components/shared/SocialLinks';
import { TiltAvatar } from '@/components/shared/TiltAvatar';

export function Footer() {
  return (
    <footer
      id="footer"
      className="night-footer bg-paper py-7"
    >
      <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-4 px-6 text-[0.86rem] text-ink-muted md:pl-10 md:pr-20">
        <Link
          to="/#home"
          className="inline-flex items-center gap-2 font-serif text-[1.25rem] font-bold text-ink"
        >
          <TiltAvatar size={30} alt="" />
          <span>
            mr.ant<span className="text-terracotta">.</span>
          </span>
        </Link>

        <p className="text-center">
          Made with care, clean code &amp; a little curiosity.
        </p>

        <div className="flex items-center gap-4">
          <SocialLinks />
          <span>&copy; {new Date().getFullYear()} Mr.Ant</span>
        </div>
      </div>
    </footer>
  );
}
