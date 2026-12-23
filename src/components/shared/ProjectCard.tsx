import { useSite } from '@/lib/business';
import { ProjectPreview } from './ProjectPreview';
import { ArrowUpRight, GithubLogo } from '@phosphor-icons/react';
import type { ProjectFile } from '@/lib/markdown';
export function ProjectCard({ project }: { project: ProjectFile }) {
  const { meta, slug, content } = project;
  const {
    site: { projects },
  } = useSite();
  const copy = projects[slug as keyof typeof projects];
  return (
    <article className="project">
      <ProjectPreview slug={slug} />
      <h3>{copy?.title ?? String(meta.title)}</h3>
      <p>{copy?.description ?? content.trim().split('\n')[0]}</p>
      <div className="tags">
        {(Array.isArray(meta.tags) ? meta.tags : []).map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <div className="actions">
        {!!meta.repo && <a href={String(meta.repo)}>
          <GithubLogo />
          Source code
        </a>}
        {!!meta.demo && (
          <a href={String(meta.demo)}>
            Live demo <ArrowUpRight />
          </a>
        )}
      </div>
    </article>
  );
}
