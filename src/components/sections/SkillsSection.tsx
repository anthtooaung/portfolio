import { Link } from 'react-router-dom';
import { Certificate, Lightbulb } from '@phosphor-icons/react';
import { Card, CardContent } from '@/components/ui/card';
import { IconButton } from '@/components/shared/IconButton';
import { getSkills, getSkillLevel, getCertificatesBySkill } from '@/lib/certs';
import { getSection } from '@/lib/markdown';

export function SkillsSection() {
  const section = getSection('home/skills.md');

  return (
    <section id="skills" className="bg-muted/30 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-2 flex items-center gap-2">
          <Lightbulb aria-hidden="true" className="size-5 text-primary" />
          <h2 className="text-3xl font-bold tracking-tight">{String(section?.meta.title || 'Skills & Technologies')}</h2>
        </div>
        <p className="mb-10 max-w-lg text-muted-foreground">{section?.content}</p>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {getSkills().map((skill) => {
            const level = getSkillLevel(skill.slug);
            const count = getCertificatesBySkill(skill.slug).length;
            return (
              <Card key={skill.slug}>
                <CardContent>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold">{skill.name}</h3>
                    <IconButton label={`View ${skill.name} certificates`} asChild>
                      <Link to={`/certificates/${skill.slug}`}><Certificate aria-hidden="true" /></Link>
                    </IconButton>
                  </div>
                  <progress value={level} max={100} aria-label={`${skill.name} skill level`} className="h-2 w-full overflow-hidden rounded-full border-0 bg-secondary [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-secondary [&::-webkit-progress-value]:bg-primary" />
                  <p className="mt-3 text-sm text-muted-foreground">{level}% · {count} certificate{count === 1 ? '' : 's'}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
