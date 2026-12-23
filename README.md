# Mr.Ant web development services

React, TypeScript, Tailwind, Phosphor, Express and Node SQLite. Use Node 24 and npm. The API and client share one origin.

## Local development

1. Install with `npm ci`.
2. Run `npm run admin:setup` once. It generates a random password in the ignored `.env.local` file without printing or replacing it.
3. Run `npm run dev` and open http://127.0.0.1:5173.
4. Open `/admin` and enter the value of `ADMIN_PASSWORD`. To rotate it, change the environment variable and restart the server.

Run `npm run lint`, `npm run test:api` and `npm run build` to verify changes. Tests use an in-memory database and random test credentials.

## Admin dashboard

- **Inquiries** lists project messages. Use the email link to reply and update the internal status.
- **Bookings** lists proposed 30-minute calls in your local timezone. Confirmed appointments cannot overlap. Contact customers manually. No email or calendar provider is configured.
- **Services** adds, edits, removes and publishes service cards. Keep at least one service.
- **Pages** edits home copy and brand name, project titles and descriptions, About, contact details, résumé entries, and certificate titles and dates. Publish before switching tabs. Public pages refresh on reload or window focus.
- Project URLs and tags are in `src/content/projects/`. Certificate PDF paths are in `src/content/certificates.json`. The hero uses `public/ant-htoo-aung.webp`, the hand overlay `public/ant-original.webp`, and `public/portrait-mask.svg`. The avatar logo and browser icon use `public/avatar.webp`.
- Defaults come from `src/content/business.json`, `resume.json` and `certificates.json`. Published page values override the corresponding defaults in SQLite. Preserve the order of certificate records when updating the source list.

## Hosting

Build with `npm run build` and serve with `npm start` (default 127.0.0.1:4173). Deploy the Node application including server, content JSON, production dependencies and dist. Static hosting alone cannot handle the forms or dashboard.

Use HTTPS, set `SECURE_COOKIE=true`, provide a private high-entropy `ADMIN_PASSWORD` (16–512 characters), and set `DB_PATH` to a persistent, writable location outside the web root. Default storage is `business.sqlite` in the working directory. Restrict access and back up the database because it contains customer information. Set `HOST` and `PORT` as needed. Run one server process. Sessions are held in memory for eight hours and expire on restart. Keep the development server local.

## Structure

- `server/` contains the Express API, setup script, server entry and tests.
- `src/components/` contains reusable public sections, layout, dashboard forms and shared controls.
- `src/pages/` contains public and admin routes.
- `src/styles/` contains layout, home, business forms and page styles. Theme tokens are in `src/index.css`.
- `docs/` holds independent design prototypes.
