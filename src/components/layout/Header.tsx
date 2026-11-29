import { Link, useLocation } from 'react-router-dom';
import { Bug, House, User, Folder, GearSix, PaperPlaneTilt, Certificate, FileText } from '@phosphor-icons/react';
import { IconButton } from '@/components/shared/IconButton';
import { useScrollSpy } from '@/hooks/useScrollSpy';

const SECTIONS = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'about', label: 'About me', icon: User },
  { id: 'projects', label: 'Projects', icon: Folder },
  { id: 'skills', label: 'Skills', icon: GearSix },
  { id: 'contact', label: 'Contact', icon: PaperPlaneTilt },
];
const SECTION_IDS = SECTIONS.map(({ id }) => id);
const PAGES = [
  { to: '/certificates', label: 'Certificates', icon: Certificate },
  { to: '/resume', label: 'Résumé', icon: FileText },
];

export function Header() {
  const { pathname } = useLocation();
  const activeId = useScrollSpy(SECTION_IDS, pathname);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-1 px-4 py-2 sm:flex-row sm:justify-between">
        <IconButton label="Mr.Ant home" asChild>
          <Link to="/#home"><Bug aria-hidden="true" weight="duotone" /></Link>
        </IconButton>
        <nav aria-label="Main navigation" className="flex max-w-full items-center gap-0.5 overflow-x-auto sm:gap-1">
          {SECTIONS.map(({ id, label, icon: Icon }) => {
            const active = pathname === '/' && activeId === id;
            return (
              <IconButton key={id} label={label} variant={active ? 'secondary' : 'ghost'} asChild>
                <Link to={`/#${id}`} aria-current={active ? 'location' : undefined}>
                  <Icon aria-hidden="true" weight={active ? 'fill' : 'regular'} />
                </Link>
              </IconButton>
            );
          })}
          {PAGES.map(({ to, label, icon: Icon }) => {
            const active = pathname.startsWith(to);
            return (
              <IconButton key={to} label={label} variant={active ? 'secondary' : 'ghost'} asChild>
                <Link to={to} aria-current={active ? 'page' : undefined}>
                  <Icon aria-hidden="true" weight={active ? 'fill' : 'regular'} />
                </Link>
              </IconButton>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
