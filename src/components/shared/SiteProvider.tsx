import { useEffect, useState, type ReactNode } from 'react';
import { api, defaults, SiteContext, type Site } from '@/lib/business';
export function SiteProvider({ children }: { children: ReactNode }) {
  const [site, update] = useState(defaults);
  useEffect(() => {
    const sync = () =>
      api<Site>('site')
        .then(update)
        .catch(() => {});
    void sync();
    window.addEventListener('focus', sync);
    return () => window.removeEventListener('focus', sync);
  }, []);
  return (
    <SiteContext.Provider value={{ site, update }}>
      {children}
    </SiteContext.Provider>
  );
}
