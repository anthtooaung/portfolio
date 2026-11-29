# Mr.Ant Portfolio

A React + TypeScript portfolio built with Vite, Tailwind CSS v4, shadcn/ui, and Phosphor icons. Content lives in Markdown and JSON.

## Development

```sh
npm ci
npm run dev
npm run build
npm run lint
```

## UI conventions

- Use **shadcn/ui** primitives in `src/components/ui/` for interface controls.
- Use **Tailwind CSS utilities** for component styling. Keep `src/index.css` for Tailwind imports, theme tokens, global accessibility/print rules, and shared keyframes.
- Use **icons instead of visible text links** for navigation, social links, and actions. Compose `IconButton` with an anchor or React Router `Link`; it supplies an accessible label, keyboard/hover tooltip, and a 44px target. Hide decorative icons from assistive technology.
- Keep meaningful page titles, content, and descriptions as readable text. Do not remove accessibility labels to make a control visually icon-only.
- Keep the existing Phosphor icon library; avoid mixing icon packs.

## Structure

```text
src/
  components/
    layout/       # Header, footer, route layout, scroll handling
    sections/     # Home-page sections
    shared/       # Portfolio components, icon controls, PDF viewer
    ui/           # shadcn/ui primitives
  content/        # Home/project Markdown, résumé, certificate JSON
  hooks/          # Scroll tracking
  lib/            # Content access, shared contact data, class utilities
  pages/          # Home, résumé, certificates, not-found routes
public/
  certificates/   # Actual certificate PDFs
  profile.jpg
  favicon.svg
docs/
  cartoon-prototype.html
  assets/ant-explorer.png
```

## Cartoon design reference

Run `npm run dev` and visit `/docs/cartoon-prototype.html`. The HTML entry loads a dedicated React prototype, sharing the application's shadcn/ui components, Phosphor icons, and Tailwind foundation. Its woodland palette is scoped to `docs/cartoon-prototype.css`; all six supplied illustrations are preserved in `docs/assets/`. The prototype requires Vite rather than opening the HTML directly from disk.

The live React application remains separate from this design exploration. Use `npm run build:prototype` to build a separately shareable preview in `dist-prototype/`; serve that directory and open `/docs/cartoon-prototype.html`.

## Content

- Edit copy in `src/content/home/`, project entries in `src/content/projects/`, and résumé content in `src/content/resume.md`.
- Register project Markdown files in `src/lib/markdown.ts` when adding projects.
- Update contact links in `src/content/home/contact.md`; the contact section and footer share this source.
- Certificate records in `src/content/certificates.json` point to files in `public/certificates/`.
- Add a résumé PDF and its `pdf` frontmatter field only when the file exists. Likewise, add project `image` fields only for available images.
- The current frontmatter parser supports a limited YAML subset; it does not fully support nested résumé sections. Review that parser before expanding structured content.

Local AI tooling, planning state, credentials, dependencies, and build/test output are ignored by Git. Obsolete planning documents and unused starter files have been removed; committed versions remain available in Git history.
