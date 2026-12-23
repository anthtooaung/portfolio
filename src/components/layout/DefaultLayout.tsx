import { Outlet, useLocation } from 'react-router-dom';
import { Brand } from '@/components/shared/Portrait';
import { Footer } from '@/components/layout/Footer';

export function DefaultLayout() {
  const { pathname } = useLocation();
  const title = pathname === '/resume' ? 'Résumé'
    : pathname.startsWith('/certificates') ? 'Certificates' : 'Page not found';
  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-background p-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <main id="main-content" className="flex-grow wrap">
        {pathname !== '/' && (
          <div className="page-brand">
            <Brand />
            <span className="section-name">{title}</span>
          </div>
        )}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
