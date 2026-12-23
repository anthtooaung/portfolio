import { useSite } from '@/lib/business';

export function SkillsSection() {
  const { site } = useSite();
  const skills = site.resume.sections.find(
    ({ heading }) => heading.toLowerCase().includes('skill'),
  ) ?? site.resume.sections.at(-1);

  if (!skills) return null;
  return (
    <div className="skills">
      <h3>Skills &amp; tools</h3>
      {skills.items.map((item, index) => (
        <div key={index} className="skill-row">
          <strong>{item.title}</strong>
          <div className="tags">
            {item.details.flatMap((line) => line.split(',')).map((skill, i) => (
              <span key={i}>{skill.trim()}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
