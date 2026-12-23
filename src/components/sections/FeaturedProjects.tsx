import { HeadingWords } from '@/components/shared/HeadingWords';
import { getProjects } from '@/lib/markdown';
import { ProjectCard } from '../shared/ProjectCard';
import { useSite } from '@/lib/business';
export function FeaturedProjects() {
  const { site } = useSite();
  return (
    <section id="projects">
      <h2><HeadingWords text={site.home.projectsHeading} /></h2>
      <div className="tiles">
        {getProjects().map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </section>
  );
}
