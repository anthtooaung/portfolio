import express from 'express';
import path from 'node:path';
import { createApi } from './api.mjs';

const dev = process.argv.includes('--dev');
const port = Number(process.env.PORT || (dev ? 5173 : 4173));
const app = express();
app.disable('x-powered-by');
app.use(
  '/api',
  createApi(
    process.env.DB_PATH || 'business.sqlite',
    process.env.ADMIN_PASSWORD,
  ),
);
if (dev) {
  const { createServer } = await import('vite');
  const vite = await createServer({
    server: {
      middlewareMode: true,
      fs: {
        deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/*.sqlite*'],
      },
    },
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static('dist'));
  app.get('/{*path}', (_req, res) =>
    res.sendFile(path.resolve('dist/index.html')),
  );
}
app.listen(port, process.env.HOST || '127.0.0.1', () =>
  console.log('Site listening on port ' + port),
);
