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
  assets/         # Six ant illustrations
```

## Cartoon design reference

Open `docs/cartoon-prototype.html` directly in a browser. It is a standalone HTML prototype with embedded styles, SVG icons, and JavaScript. Keep the `docs/assets/` folder beside it for the illustrations. No React, TSX, Vite server, package installation, or build step is needed to view it.

The prototype preserves the woodland design and icon-based controls. The production application continues to use shadcn/ui and Tailwind; its source is separate from this HTML design reference.

## Content

- Edit copy in `src/content/home/`, project entries in `src/content/projects/`, and résumé content in `src/content/resume.md`.
- Register project Markdown files in `src/lib/markdown.ts` when adding projects.
- Update contact links in `src/content/home/contact.md`; the contact section and footer share this source.
- Certificate records in `src/content/certificates.json` point to files in `public/certificates/`.
- Add a résumé PDF and its `pdf` frontmatter field only when the file exists. Likewise, add project `image` fields only for available images.
- The current frontmatter parser supports a limited YAML subset; it does not fully support nested résumé sections. Review that parser before expanding structured content.

Local AI tooling, planning state, credentials, dependencies, and build/test output are ignored by Git. Obsolete planning documents and unused starter files have been removed; committed versions remain available in Git history.

### Project gallery media

The project gallery supports any number of entries, with three cards per row on
large screens, two on tablets, and one on phones. Each project Markdown file in
`src/content/projects/` can include these optional frontmatter fields:

```yaml
image: "/projects/my-project-cover.webp"
youtube: "https://www.youtube.com/watch?v=YOUR_VIDEO_ID"
presentation: "/projects/my-project-slides.pptx"
demo: "https://your-demo.example"
repo: "https://github.com/your-account/your-project"
```

Put local images and presentations in `public/projects/`. The presentation field
also accepts a hosted presentation URL. PowerPoint links open the file (which the
browser may download); they are not embedded slide viewers. Video links open
YouTube. Only populated resource links are shown, on both cards and the details
dialog. Without an image, the card uses a watercolor cover with its project badge.

New project Markdown files must also be imported and added to the `modules` map
in `src/lib/markdown.ts`, matching the existing project entries. Projects are
sorted newest first by their `date` metadata.
