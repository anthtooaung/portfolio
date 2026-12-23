import { ArrowUpRight, PencilSimple, SealCheck } from '@phosphor-icons/react';
import { useSite } from '@/lib/business';
import { Portrait } from '@/components/shared/Portrait';

import { library, pageKeys, type LibraryKey } from './library';

function Thumbnail({ page }: { page: LibraryKey }) {
  const { site } = useSite();
  return (
    <div className={'thumbnail thumb-' + page} aria-hidden="true">
      <div className="mini-window">
        <div className="mini-toolbar"><i /><i /><i /></div>
        <div className="mini-body">
          {page === 'home' && <><b>{site.home.headline}</b><Portrait /></>}
          {page === 'projects' && Object.values(site.projects).map((project, i) => (
            <div key={i}><i /><b>{project.title}</b></div>
          ))}
          {page === 'about' && <><Portrait /><div><b>{site.about.heading}</b><i /><i /><i /></div></>}
          {page === 'contact' && <><b>{site.contact.heading}</b><div><i /><i /><i /></div></>}
          {page === 'resume' && site.resume.sections.map((section, i) => (
            <div key={i}><b>{section.heading}</b><i /></div>
          ))}
          {page === 'certificates' && site.certificates.slice(0, 4).map((item, i) => (
            <div key={i}><SealCheck weight="duotone" /><b>{item.title}</b></div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PageLibrary({ edit }: { edit: (page: LibraryKey) => void }) {
  return (
    <div className="page-library">
      {pageKeys.map((key) => {
        const { name, description, url } = library[key];
        return (
          <article key={key}>
            <button onClick={() => edit(key)} aria-label={'Edit ' + name}>
              <Thumbnail page={key} />
              <span className="page-title">{name}<PencilSimple /></span>
              <span className="page-description">{description}</span>
            </button>
            <a href={url} target="_blank" rel="noreferrer">
              View {name.toLowerCase()} <ArrowUpRight />
            </a>
          </article>
        );
      })}
    </div>
  );
}
