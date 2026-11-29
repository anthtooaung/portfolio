import { Link } from 'react-router-dom';
import { IconButton } from '@/components/shared/IconButton';
import { ArrowLeft } from '@phosphor-icons/react';

export function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
        <p className="text-xl text-muted-foreground mb-8">
          This page doesn't exist.
        </p>
        <IconButton label="Back to home" asChild>
          <Link to="/"><ArrowLeft aria-hidden="true" /></Link>
        </IconButton>
      </div>
    </div>
  );
}
