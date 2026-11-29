import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowSquareOut, GithubLogo, Code } from '@phosphor-icons/react';
import { Card, CardContent } from '@/components/ui/card';
import { IconButton } from '@/components/shared/IconButton';

interface ProjectCardProps {
  title: string;
  tags?: string[];
  image?: string;
  description: string;
  demo?: string;
  repo?: string;
}

export function ProjectCard({ title, tags = [], image, description, demo, repo }: ProjectCardProps) {
  return (
    <Card className="group overflow-hidden transition-colors hover:border-primary/30">
      <div className="flex aspect-video items-center justify-center overflow-hidden bg-muted">
        {image ? (
          <img src={image} alt={title} loading="lazy" className="size-full object-cover" />
        ) : (
          <Code aria-hidden="true" className="size-16 text-primary/40" />
        )}
      </div>
      <CardContent>
        <h3 className="mb-2 text-lg font-semibold">{title}</h3>
        <div className="mb-3 flex flex-wrap gap-2">
          {tags.map((tag) => <span key={tag} className="rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">{tag}</span>)}
        </div>
        <div className="prose prose-sm mb-4 text-muted-foreground dark:prose-invert">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{description}</ReactMarkdown>
        </div>
        {(demo || repo) && (
          <div className="flex items-center gap-2 border-t pt-3">
            {demo && (
              <IconButton label={`Open ${title} demo (new tab)`} asChild>
                <a href={demo} target="_blank" rel="noopener noreferrer"><ArrowSquareOut aria-hidden="true" /></a>
              </IconButton>
            )}
            {repo && (
              <IconButton label={`View ${title} source on GitHub (new tab)`} asChild>
                <a href={repo} target="_blank" rel="noopener noreferrer"><GithubLogo aria-hidden="true" /></a>
              </IconButton>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
