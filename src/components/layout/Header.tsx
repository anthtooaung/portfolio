import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, List, X } from '@phosphor-icons/react';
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

const EXTRA_LINKS = [
  { to: '/resume', label: 'Resume' },
  { to: '/certificates', label: 'Certificates' },
];

const SECTION_IDS = SECTION_LINKS.map((s) => s.id);

export function Header() {
  const { pathname } = useLocation();
  const activeSection = useScrollSpy(SECTION_IDS, pathname, {
    syncHash: pathname === '/',
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY <= 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

  const activeKey = pathname === '/' ? `#${activeSection}` : '';

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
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

          {/* Cloud navigation follows the shared day/night palette. */}
          <div className="hidden items-center gap-4 md:flex">
            {SECTION_LINKS.map(({ id, label }) => {
              const key = `#${id}`;
              const active = activeKey === key;
              return (
                <Link
                  key={id}
                  to={`/#${id}`}
                  aria-current={active ? 'location' : undefined}
                  className="storybook-nav-link whitespace-nowrap px-3.5 py-2 text-[0.92rem] font-semibold"
                >
                  {label}
                </Link>
              );
            })}
          </div>

          {/* Right availability pill + mobile hamburger trigger */}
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
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="rounded-[10px] shadow-none hover:translate-x-0 hover:translate-y-0 hover:shadow-none md:hidden"
            >
              {mobileOpen ? <X weight="bold" /> : <List weight="bold" />}
            </Button>
          </div>
        </nav>
      </header>

      {/* Mobile right-side sidebar menu */}
      <div
        className={cn(
          'fixed inset-0 z-50 md:hidden',
          mobileOpen ? 'pointer-events-auto' : 'pointer-events-none',
        )}
        aria-hidden={!mobileOpen}
      >
        {/* Dimmed backdrop */}
        <div
          onClick={closeMobile}
          className={cn(
            'absolute inset-0 bg-ink/35 backdrop-blur-[2px] transition-opacity duration-300 motion-reduce:transition-none',
            mobileOpen ? 'opacity-100' : 'opacity-0',
          )}
        />

        {/* Slide-over drawer from the right */}
        <aside
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className={cn(
            'absolute inset-y-0 right-0 flex w-[min(82vw,300px)] flex-col border-l border-border-soft bg-paper-card/98 shadow-2xl backdrop-blur-md transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            mobileOpen ? 'translate-x-0' : 'translate-x-full',
          )}
        >
          {/* Sidebar header */}
          <div className="flex h-[68px] items-center justify-between border-b border-border-soft/80 px-5">
            <Link
              to="/#home"
              onClick={closeMobile}
              tabIndex={mobileOpen ? 0 : -1}
              className="inline-flex items-center gap-2 font-serif text-[1.18rem] font-bold tracking-[-0.03em] text-ink"
            >
              <TiltAvatar size={30} alt="" />
              <span>
                mr.ant<span className="text-terracotta">.</span>
              </span>
            </Link>

            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={closeMobile}
              tabIndex={mobileOpen ? 0 : -1}
              aria-label="Close navigation menu"
              className="rounded-[10px] shadow-none hover:translate-x-0 hover:translate-y-0 hover:shadow-none"
            >
              <X weight="bold" />
            </Button>
          </div>

          {/* Primary section links */}
          <div className="flex flex-1 flex-col overflow-y-auto px-4 py-5">
            <span className="mb-2 px-3 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Explore
            </span>
            <div className="flex flex-col gap-1">
              {SECTION_LINKS.map(({ id, label }) => {
                const active = activeKey === `#${id}`;
                return (
                  <Link
                    key={id}
                    to={`/#${id}`}
                    onClick={closeMobile}
                    tabIndex={mobileOpen ? 0 : -1}
                    aria-current={active ? 'location' : undefined}
                    className={cn(
                      'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[0.95rem] font-semibold transition-colors',
                      active
                        ? 'border border-moss/25 bg-moss-pale/80 text-moss-dark'
                        : 'border border-transparent text-ink-soft hover:bg-paper-warm hover:text-ink',
                    )}
                  >
                    <span>{label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-moss"
                      />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Secondary pages */}
            <div className="mt-6 border-t border-border-soft/75 pt-5">
              <span className="mb-2 block px-3 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Resources
              </span>
              <div className="flex flex-col gap-1">
                {EXTRA_LINKS.map(({ to, label }) => {
                  const active = pathname === to || pathname.startsWith(`${to}/`);
                  return (
                    <Link
                      key={to}
                      to={to}
                      onClick={closeMobile}
                      tabIndex={mobileOpen ? 0 : -1}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[0.92rem] font-semibold transition-colors',
                        active
                          ? 'border border-moss/25 bg-moss-pale/80 text-moss-dark'
                          : 'border border-transparent text-ink-soft hover:bg-paper-warm hover:text-ink',
                      )}
                    >
                      <span>{label}</span>
                      <ArrowUpRight weight="bold" className="size-3.5 opacity-70" aria-hidden="true" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar footer */}
          {contact.email && (
            <div className="border-t border-border-soft/80 px-5 py-4">
              <Badge
                variant="pill"
                asChild
                className="w-full justify-center py-2 hover:border-moss hover:bg-moss-pale"
              >
                <Link
                  to="/#contact"
                  onClick={closeMobile}
                  tabIndex={mobileOpen ? 0 : -1}
                >
                  <span
                    aria-hidden="true"
                    className="size-[7px] rounded-full bg-moss animate-pulse-dot"
                  />
                  <span>Available for work</span>
                </Link>
              </Badge>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
