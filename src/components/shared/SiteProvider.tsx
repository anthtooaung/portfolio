import { useEffect, useState, type ReactNode } from 'react';
import { defaults, SiteContext, type Site } from '@/lib/business';
export function SiteProvider({ children }: { children: ReactNode }) {
  const [site, update] = useState(defaults);
  useEffect(() => {
    let pending: AbortController | undefined;
    async function sync() {
      pending?.abort();
      pending = new AbortController();
      const { signal } = pending;
      try {
        const response = await fetch('/data/site.json', { cache: 'no-store', signal });
        if (!response.ok) return;
        const data: Site = await response.json();
        if (!signal.aborted && Object.keys(defaults).every(key => Object.hasOwn(data, key))) {
          update(data);
        }
      } catch {
        // Keep the last published content or bundled defaults while offline.
      }
    }
    void sync();
    window.addEventListener('focus', sync);
    return () => {
      pending?.abort();
      window.removeEventListener('focus', sync);
    };
  }, []);
  return (
    <SiteContext.Provider value={{ site, update }}>
      {children}
    </SiteContext.Provider>
  );
}
