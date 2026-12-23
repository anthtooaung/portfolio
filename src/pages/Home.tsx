import { Link } from 'react-router-dom';
import { useScrollSpy } from '@/hooks/useScrollSpy';
import { HeroSection } from '@/components/sections/HeroSection';
import { AboutSection } from '@/components/sections/AboutSection';
import { FeaturedProjects } from '@/components/sections/FeaturedProjects';
import { ContactSection } from '@/components/sections/ContactSection';

const sections = [
  { id: 'home', label: 'Hero', Content: HeroSection },
  { id: 'about', label: 'About', Content: AboutSection },
  { id: 'projects', label: 'Projects', Content: FeaturedProjects },
  { id: 'contact', label: 'Get in touch', Content: ContactSection },
];
const ids = sections.map(({ id }) => id);

export function Home() {
  const active = useScrollSpy(ids, '/');
  return (
    <div className="portfolio-pages">
      {sections.map(({ id, Content }) => <Content key={id} />)}
      <div className="section-name" aria-live="polite" aria-atomic="true">
        <span key={active}>{sections.find(({ id }) => id === active)?.label}</span>
      </div>
      <nav className="page-dots" aria-label="Portfolio sections">
        {sections.map(({ id, label }) => (
          <Link key={id} to={'/#' + id} aria-label={label}
            aria-current={active === id ? 'location' : undefined}>
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
