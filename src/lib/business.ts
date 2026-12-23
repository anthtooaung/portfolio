import { createContext, useContext } from 'react';
import business from '@/content/business.json';
import resume from '@/content/resume.json';
import certificates from '@/content/certificates.json';

export const defaults = {
  ...business,
  resume,
  certificates: certificates.certificates.map(({ title, issuedDate }) => ({
    title,
    issuedDate,
  })),
};
export type Site = typeof defaults;
export type PageKey = keyof Site;
export const SiteContext = createContext({
  site: defaults,
  update: (_site: Site) => {
    void _site;
  },
});
export const useSite = () => useContext(SiteContext);
export async function api<T = unknown>(
  path: string,
  method = 'GET',
  body?: unknown,
): Promise<T> {
  const response = await fetch('/api/' + path, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Site': 'business' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data)
    throw new Error(data?.error || 'Server unavailable. Please try again.');
  return data;
}
