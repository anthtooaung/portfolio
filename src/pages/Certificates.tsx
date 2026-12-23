import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Download, Eye, SealCheck } from '@phosphor-icons/react';
import {
  getSkills,
  getCertificates,
  getCertificatesBySkill,
  type Certificate,
} from '@/lib/certs';
import { PdfViewer } from '@/components/shared/PdfViewer';
import { NotFound } from './NotFound';

import { useSite } from '@/lib/business';
const filters = [{ name: 'All', slug: '' }, ...getSkills()];
export function CertificatesPage() {
  const { site } = useSite();
  const { skill = '' } = useParams();
  const [selected, setSelected] = useState<Certificate | null>(null);
  if (!filters.some((filter) => filter.slug === skill)) return <NotFound />;
  const all = getCertificates();
  const entries = (skill ? getCertificatesBySkill(skill) : all).map(
    (entry) => ({ ...entry, ...site.certificates[all.indexOf(entry)] }),
  );
  return (
    <section>
      <h1>Certificates</h1>
      <nav className="actions filters" aria-label="Filter certificates">
        {filters.map(({ name, slug }) => (
          <Link
            key={slug}
            className="pill"
            aria-current={slug === skill ? 'page' : undefined}
            to={slug ? '/certificates/' + slug : '/certificates'}
          >
            {name}
          </Link>
        ))}
      </nav>
      <div className="tiles">
        {entries.map((entry) => (
          <article className="credential" key={entry.id}>
            <span className="label">
              <SealCheck size={24} />
              {getSkills().find((item) => item.slug === entry.skill)?.name}
            </span>
            <h3>{entry.title}</h3>
            <time>{entry.issuedDate}</time>
            <div className="actions">
              <button onClick={() => setSelected(entry)}>
                <Eye />
                Preview
              </button>
              <a download href={entry.pdf}>
                <Download />
                Download
              </a>
            </div>
          </article>
        ))}
      </div>
      {!entries.length && <p>No certificates in this category yet.</p>}
      <PdfViewer
        title={selected?.title ?? ''}
        src={selected?.pdf ?? ''}
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </section>
  );
}
