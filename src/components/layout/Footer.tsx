import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  EnvelopeSimple,
} from '@phosphor-icons/react';
import { SectionAtmosphere } from '@/components/shared/SectionAtmosphere';
import { SkeletonImage } from '@/components/shared/SkeletonImage';
import { SocialLinks } from '@/components/shared/SocialLinks';
import { TiltAvatar } from '@/components/shared/TiltAvatar';
import { IconButton } from '@/components/shared/IconButton';
import { contact } from '@/lib/contact';

export function Footer() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const email = contact.email || 'anthtooaung2792005@gmail.com';
  const githubSocial = contact.socials.find(
    (s) => s.name.toLowerCase() === 'github',
  );
  const telegramSocial = contact.socials.find(
    (s) => s.name.toLowerCase() === 'telegram',
  );
  const linkedinSocial = contact.socials.find(
    (s) => s.name.toLowerCase() === 'linkedin',
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = email;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      {/* Seamless Dusk-to-Night Bridge + One-Screen Starry Night Contact Section (Home only) */}
      {isHome && (
        <>
          <div className="dusk-transition" aria-hidden="true" />
          <section
            id="contact"
            className="night-footer night-landscape contact-section"
            aria-label="Contact"
          >
          <SectionAtmosphere scene="dream" />
          <div className="night-sky" aria-hidden="true">
            <span className="night-moon" />
          </div>

          <div className="contact-stage-wrap relative z-10 mx-auto flex w-full max-w-[1120px] flex-1 items-center px-6 md:pl-10 md:pr-20">
            <div className="contact-layout grid w-full grid-cols-1 items-center gap-8 lg:gap-12">
              {/* Left: Sleeping Acorn Illustration + Italic Quote */}
              <figure className="contact-footer-art mx-auto flex flex-col items-center text-center">
                <SkeletonImage
                  src="/assets/ant-dreaming.png"
                  alt="Illustration of the ant sleeping peacefully in an acorn bed beneath a starry crescent moon sky"
                  width={1024}
                  height={1024}
                  loading="lazy"
                  skeletonClassName="rounded-[28px]"
                  className="illustration h-auto w-full object-contain"
                />
                <figcaption className="illustration-caption">
                  &ldquo;Even the quietest nights hold the spark for tomorrow&apos;s build.&rdquo;
                </figcaption>
              </figure>

              {/* Right: Contact Copy + Dark Contact Card */}
              <div className="contact-copy min-w-0">
                <span className="eyebrow-label mb-2 text-stream before:bg-stream/60">
                  Contact · End of the Trail
                </span>
                <h2 className="font-serif text-[clamp(1.9rem,3.1vw,2.6rem)] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
                  Every great build starts with a{' '}
                  <span className="contact-heading-emphasis">conversation</span>.
                </h2>
                <p className="mt-2.5 max-w-[490px] text-[0.95rem] leading-[1.6] text-ink-soft">
                  Have an idea worth building, a team looking for a dedicated engineer, or simply a thought to share? My inbox is always open.
                </p>

                {/* Dark Contact Card */}
                <div className="contact-letter mt-5">
                  <span className="inline-flex items-center gap-2 font-mono text-[0.72rem] font-semibold tracking-[0.05em] text-stream">
                    <span
                      aria-hidden="true"
                      className="size-[7px] rounded-full bg-stream shadow-[0_0_0_3px_rgba(237,218,153,0.22)] animate-pulse-dot"
                    />
                    Open to roles &amp; collaborations
                  </span>

                  <span className="mt-3.5 block font-mono text-[0.67rem] font-semibold uppercase tracking-[0.13em] text-ink-muted">
                    Email
                  </span>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-b border-border-strong/35 pb-3.5">
                    <a
                      href={`mailto:${email}`}
                      className="break-all font-serif text-[clamp(1.04rem,1.65vw,1.3rem)] font-bold leading-[1.25] text-ink transition-colors hover:text-stream"
                    >
                      {email}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      data-copied={copied ? 'true' : undefined}
                      className="contact-copy-btn inline-flex items-center gap-1.5 rounded-full border border-border-strong/55 bg-paper/55 px-3 py-1 text-[0.8rem] font-bold text-ink transition-colors hover:border-stream hover:text-stream"
                    >
                      {copied ? (
                        <Check weight="bold" className="size-3.5" aria-hidden="true" />
                      ) : (
                        <Copy weight="bold" className="size-3.5" aria-hidden="true" />
                      )}
                      <span>{copied ? 'Copied!' : 'Copy'}</span>
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <a
                      href={`mailto:${email}`}
                      className="contact-send-btn inline-flex items-center gap-2 rounded-[12px_9px_13px_10px] border border-moss-dark bg-stream px-4 py-2 text-[0.87rem] font-bold text-[#1c3444] shadow-[3px_3px_0_rgba(12,24,34,0.6)] transition-transform duration-150 hover:-translate-x-px hover:-translate-y-px hover:brightness-105"
                    >
                      <EnvelopeSimple weight="bold" className="size-4" aria-hidden="true" />
                      Send an Email
                    </a>

                    {githubSocial && (
                      <a
                        href={githubSocial.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 py-1 text-[0.86rem] font-bold text-ink-soft transition-colors hover:text-stream"
                      >
                        GitHub
                        <ArrowUpRight weight="bold" className="size-3.5" aria-hidden="true" />
                      </a>
                    )}

                    {telegramSocial && (
                      <a
                        href={telegramSocial.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 py-1 text-[0.86rem] font-bold text-ink-soft transition-colors hover:text-stream"
                      >
                        Telegram
                        <ArrowUpRight weight="bold" className="size-3.5" aria-hidden="true" />
                      </a>
                    )}

                    {linkedinSocial && (
                      <a
                        href={linkedinSocial.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 py-1 text-[0.86rem] font-bold text-ink-soft transition-colors hover:text-stream"
                      >
                        LinkedIn
                        <ArrowUpRight weight="bold" className="size-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <p className="mt-3.5 font-mono text-[0.74rem] text-ink-muted">
                    EN / MY / JP (N3) · Usually replies within 24h
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
        </>
      )}

      {/* Real Portfolio Footer — exact original night-footer bg-paper (#1c3444) background */}
      <footer id="footer" className="night-footer bg-paper pt-12 pb-8">
        <div className="mx-auto max-w-[1120px] px-6 md:pl-10 md:pr-20">
          {/* Top Multi-Column Footer Grid */}
          <div className="grid grid-cols-1 gap-10 border-b border-border-soft/45 pb-10 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.85fr_0.95fr]">
            {/* Col 1: Brand, Bio & Credentials */}
            <div>
              <Link
                to="/#home"
                className="group inline-flex items-center gap-2.5 font-serif text-[1.35rem] font-bold tracking-[-0.03em] text-ink"
              >
                <TiltAvatar size={34} alt="" />
                <span>
                  mr.ant<span className="text-stream">.</span>
                </span>
              </Link>
              <p className="mt-3 max-w-[340px] text-[0.88rem] leading-[1.65] text-ink-soft">
                Full-stack developer crafting clean web platforms, AI tools, and maintainable desktop software.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[0.7rem] text-stream">
                <a
                  href="/certificates/itpec-fe.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-border-soft/70 bg-paper-card/65 px-2.5 py-0.5 transition-colors hover:border-stream hover:bg-paper-card hover:text-ink"
                >
                  <span>ITPEC FE Certified</span>
                  <ArrowUpRight weight="bold" className="size-3" aria-hidden="true" />
                </a>
                <a
                  href="/certificates/jlpt-n3.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-border-soft/70 bg-paper-card/65 px-2.5 py-0.5 transition-colors hover:border-stream hover:bg-paper-card hover:text-ink"
                >
                  <span>JLPT N3</span>
                  <ArrowUpRight weight="bold" className="size-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Col 2: Navigation */}
            <div>
              <h3 className="font-mono text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-stream">
                Explore
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-[0.88rem] text-ink-soft">
                <li>
                  <Link to="/#home" className="transition-colors hover:text-stream">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/#about" className="transition-colors hover:text-stream">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/#projects" className="transition-colors hover:text-stream">
                    Projects
                  </Link>
                </li>
                <li>
                  <Link to="/#contact" className="transition-colors hover:text-stream">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Resources & Direct Connect */}
            <div>
              <h3 className="font-mono text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-stream">
                Resources &amp; Connect
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-[0.88rem] text-ink-soft">
                <li>
                  <a
                    href="/Ant-Htoo-Aung-CV.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-stream"
                  >
                    CV Form
                    <ArrowUpRight weight="bold" className="size-3.5" aria-hidden="true" />
                  </a>
                </li>
                {githubSocial && (
                  <li>
                    <a
                      href={githubSocial.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-stream"
                    >
                      GitHub (@anthtooaung)
                      <ArrowUpRight weight="bold" className="size-3.5" aria-hidden="true" />
                    </a>
                  </li>
                )}
                <li>
                  <a
                    href={`mailto:${email}`}
                    className="break-all transition-colors hover:text-stream"
                  >
                    {email}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Legal & Tagline Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 text-[0.82rem] text-ink-muted">
            <span>&copy; {new Date().getFullYear()} Ant Htoo Aung (Mr.Ant)</span>

            <p className="text-center">
              Made with care, clean code &amp; a little curiosity.
            </p>

            <div className="flex items-center gap-3">
              <SocialLinks />
              <IconButton label="Back to top" variant="outline" asChild>
                <a href="#home">
                  <ArrowUp weight="bold" aria-hidden="true" />
                </a>
              </IconButton>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
