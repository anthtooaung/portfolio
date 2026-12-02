import { useEffect, useState } from 'react';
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

  const activeKey = pathname === '/' ? `#${activeSection}` : '';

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
                  aria-current={active ? 'location' : undefined}
                  className="storybook-nav-link px-3 py-2.5 text-[0.94rem] font-semibold"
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
