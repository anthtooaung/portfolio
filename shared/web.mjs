import express from 'express';
import path from 'node:path';

export async function serveSite(app, devServer) {
  // Only expose the published document, never the database or draft files.
  app.get('/data/site.json', (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.sendFile(path.resolve('shared/data/site.json'));
  });
  if (devServer) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: { server: devServer },
        watch: { ignored: ['**/shared/data/**', '**/*.sqlite*'] },
        fs: {
          deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/*.sqlite*', '**/*.local/**'],
        },
      },
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('/{*path}', (_req, res) => res.sendFile(path.resolve('dist/index.html')));
  }
}
