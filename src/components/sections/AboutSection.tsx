import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FileText, SealCheck } from '@phosphor-icons/react';
import { HeadingWords } from '@/components/shared/HeadingWords';
import { PdfViewer } from '@/components/shared/PdfViewer';
import { useSite } from '@/lib/business';
import { getCertificates, getSkills, type Certificate } from '@/lib/certs';
import { SkillsSection } from './SkillsSection';

export function AboutSection() {
  const { site: { about, certificates } } = useSite();
  const [selected, setSelected] = useState<Certificate | null>(null);
  return (
    <section id="about">
      <div className="split about-intro">
        <div>
          <h2><HeadingWords text={about.heading} /></h2>
          <p>{about.description}</p>
          <div className="actions">
            <Link to="/resume"><FileText /> View résumé <ArrowUpRight /></Link>
          </div>
        </div>
        <SkillsSection />
      </div>
      <div className="credentials-heading">
        <h3>Certificates &amp; badges</h3>
        <Link to="/certificates">View all <ArrowUpRight /></Link>
      </div>
      <div className="certificate-badges">
        {getCertificates().map((record, index) => {
          const entry = { ...record, ...certificates[index] };
          const issuer = getSkills().find(({ slug }) => slug === entry.skill);
          return (
            <button key={entry.id} onClick={() => setSelected(entry)}>
              <SealCheck weight="duotone" />
              <span><small>{issuer?.name}</small>{entry.title}</span>
              <ArrowUpRight />
            </button>
          );
        })}
      </div>
      <PdfViewer title={selected?.title ?? ''} src={selected?.pdf ?? ''}
        open={!!selected} onOpenChange={(open) => { if (!open) setSelected(null); }} />
    </section>
  );
}
