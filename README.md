# Mr.Ant Portfolio

I'm Ant Htoo Aung (Mr.Ant), a full-stack developer. I built this portfolio to introduce myself, share my skills, and showcase my web and desktop projects. The site includes an about section, a filterable project gallery, and a contact section.

The design follows a watercolor sky from day to night as you scroll. I reuse one sky image across the page and give each section its own look with CSS gradients, masks, and animation. A canvas-rendered ant follows the scroll position.

## Languages, skills, and tools

| Area | Used in this project |
| --- | --- |
| Languages and content | TypeScript, HTML, CSS, and Markdown. React components are written in TSX. |
| Frontend | React, React Router, Tailwind CSS, shadcn/ui, Radix UI, and Phosphor Icons |
| Skills demonstrated | Responsive layout, reusable React components, Markdown-driven content, CSS and Canvas animation, and accessible icon controls |
| Development and deployment | Vite, npm, ESLint, Git, and Vercel configuration |

## Portfolio screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <strong>Homepage</strong><br /><br />
      <img src="docs/screenshots/home.png" alt="Portfolio homepage with a watercolor sky and an illustration of Mr.Ant" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>About</strong><br /><br />
      <img src="docs/screenshots/about.png" alt="Portfolio about section with storybook field notes and certificate links" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <strong>Project Gallery</strong><br /><br />
      <img src="docs/screenshots/projects.png" alt="Portfolio project gallery with category filters and project cards" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>Contact &amp; Night Sky</strong><br /><br />
      <img src="docs/screenshots/contact.png" alt="Portfolio contact section with the night sky and sleeping ant illustration" width="100%" />
    </td>
  </tr>
</table>

## Run locally

```sh
npm ci
npm run dev
```

Use `npm run build` to create a production build, `npm run preview` to preview that build, and `npm run lint` to check the code.

Edit homepage copy in `src/content/home/`, including contact links in `src/content/home/contact.md`. UI components live in `src/components/`, and the shared styles and sky effects live in `src/index.css`.
