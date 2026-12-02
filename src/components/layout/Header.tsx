import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { List, X } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TiltAvatar } from '@/components/shared/TiltAvatar';
import { useScrollSpy } from '@/hooks/useScrollSpy';
import { contact } from '@/lib/contact';
import { cn } from '@/lib/utils';

const SECTION_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

const SECTION_IDS = SECTION_LINKS.map((s) => s.id);

export function Header() {
  const { pathname } = useLocation();
  const activeSection = useScrollSpy(SECTION_IDS, pathname);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);

  const navRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [underline, setUnderline] = useState({ left: 0, width: 0, ready: false });

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY <= 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  const activeKey = pathname === '/' ? `#${activeSection}` : '';

  const updateUnderline = () => {
    const el = linkRefs.current[activeKey];
    if (!el || !el.offsetWidth) {
      setUnderline((prev) => ({ ...prev, ready: false }));
      return;
    }
    setUnderline({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
  };

  useLayoutEffect(() => {
    updateUnderline();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey]);

  useEffect(() => {
    const onResize = () => updateUnderline();
    window.addEventListener('resize', onResize);
    if (document.fonts?.ready) {
      document.fonts.ready.then(onResize);
    }
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey]);

  const closeMobile = () => setMobileOpen(false);

  return (
    <header
      data-at-top={atTop ? 'true' : 'false'}
      className={cn(
        'sky-navigation sticky top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-300',
        atTop
          ? 'border-transparent bg-transparent backdrop-blur-none'
          : 'border-border-soft/75 bg-paper/85 backdrop-blur-md',
      )}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-[68px] max-w-[1040px] items-center justify-between gap-6 px-6 md:pl-10 md:pr-20"
      >
        {/* Brand lockup */}
        <Link
          to="/#home"
          onClick={closeMobile}
          aria-label="Mr.Ant Home"
          className="group inline-flex shrink-0 items-center gap-2.5 font-serif text-[1.32rem] font-bold tracking-[-0.03em] text-ink"
        >
          <TiltAvatar size={36} alt="Mr.Ant avatar logo" />
          <span>
            mr.ant<span className="text-terracotta">.</span>
          </span>
        </Link>

        {/* Desktop editorial links with sliding ink underline */}
        <div ref={navRef} className="relative hidden items-center gap-6.5 md:flex">
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute -bottom-1 left-0 h-[2px] rounded-full bg-moss transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
              underline.ready ? 'opacity-100' : 'opacity-0',
            )}
            style={{
              width: `${underline.width}px`,
              transform: `translateX(${underline.left}px)`,
            }}
          />

          {SECTION_LINKS.map(({ id, label }) => {
            const key = `#${id}`;
            const active = activeKey === key;
            return (
              <Link
                key={id}
                ref={(node) => {
                  linkRefs.current[key] = node;
                }}
                to={`/#${id}`}
                aria-current={active ? 'location' : undefined}
                className={cn(
                  'relative whitespace-nowrap px-0.5 py-1.5 text-[0.92rem] transition-colors duration-200',
                  active
                    ? 'font-semibold text-moss-dark'
                    : 'font-medium text-ink-soft hover:text-ink',
                )}
              >
                {label}
              </Link>
            );
          })}
        </div>

        {/* Right availability pill + mobile toggle */}
        <div className="flex items-center gap-2">
          {contact.email && (
            <Badge
              variant="pill"
              asChild
              className="hidden hover:border-moss hover:bg-moss-pale lg:inline-flex"
            >
              <Link to="/#contact">
                <span
                  aria-hidden="true"
                  className="size-[7px] rounded-full bg-moss animate-pulse-dot"
                />
                <span>Available</span>
              </Link>
            </Badge>
          )}

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="rounded-[10px] shadow-none hover:translate-x-0 hover:translate-y-0 hover:shadow-none md:hidden"
          >
            {mobileOpen ? <X weight="bold" /> : <List weight="bold" />}
          </Button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-border-soft/75 bg-paper-card/95 px-6 pb-4 pt-3 backdrop-blur-md md:hidden">
          <div className="flex flex-col gap-1">
            {SECTION_LINKS.map(({ id, label }) => {
              const active = activeKey === `#${id}`;
              return (
                <Link
                  key={id}
                  to={`/#${id}`}
                  onClick={closeMobile}
                  className={cn(
                    'rounded-lg px-3 py-2.5 text-[0.94rem] transition-colors',
                    active
                      ? 'bg-moss-pale font-semibold text-moss-dark'
                      : 'font-medium text-ink-soft hover:bg-moss-pale/60 hover:text-moss-dark',
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
