import { Link } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export function NotFound() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center px-6 py-16">
      <Card interactive={false} className="max-w-md text-center">
        <CardContent className="p-9">
          <img
            src="/assets/ant-mushroom.webp"
            alt=""
            aria-hidden="true"
            className="illustration mx-auto mb-4 w-36"
          />
          <span className="eyebrow-label mb-2 justify-center">Lost on the Trail</span>
          <h1 className="font-serif text-6xl font-bold text-moss mb-3">404</h1>
          <p className="text-base text-ink-soft mb-7">
            This page doesn&apos;t exist — let&apos;s head back to the main path.
          </p>
          <Button asChild>
            <Link to="/">
              <ArrowLeft weight="bold" aria-hidden="true" />
              Back to Home
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
