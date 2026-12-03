# Mr.Ant Portfolio

I'm Ant Htoo Aung (Mr.Ant), a full-stack developer. I built this portfolio to introduce myself, share my skills, and showcase my web and desktop projects. The site includes an about section, a filterable project gallery, and a contact section.

The design follows a watercolor sky from day to night as you scroll. I reuse one sky image across the page and give each section its own look with CSS gradients, masks, and animation. A canvas-rendered ant follows the scroll position.

## Languages, skills, and tools

| Area | Used in this project |
| --- | --- |
| Languages and content | TypeScript, HTML, CSS, and Markdown. React components are written in TSX. |
| Frontend | React, React Router, Tailwind CSS v4, shadcn/ui, Radix UI, and Phosphor Icons |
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

## Updating the project gallery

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
