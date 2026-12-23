export const library = {
  home: { name: 'Home', url: '/', description: 'Brand, introduction and headings' },
  projects: { name: 'Projects', url: '/#projects', description: 'Project titles and descriptions' },
  about: { name: 'About', url: '/#about', description: 'Biography and work process' },
  contact: { name: 'Contact', url: '/#contact', description: 'Contact details and form introduction' },
  resume: { name: 'Résumé', url: '/resume', description: 'Experience, education and skills' },
  certificates: { name: 'Certificates', url: '/certificates', description: 'Credentials and issue dates' },
};
export type LibraryKey = keyof typeof library;
export const pageKeys = Object.keys(library) as LibraryKey[];
