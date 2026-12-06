export const certificates = {
  'itpec-fe': { title: 'ITPEC FE Certificate', pages: 1 },
  'jlpt-n3': { title: 'JLPT N3 Certificate', pages: 2 },
  'metro-system-creator': { title: 'Metro System Creator Diploma', pages: 2 },
};

export type CertificateId = keyof typeof certificates;

export function certificateFromPath(path?: string) {
  return (Object.keys(certificates) as CertificateId[]).find(id => path === `/certificates/${id}.webp`);
}
