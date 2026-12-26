import express from 'express';
import http from 'node:http';
import { serveSite } from '../shared/web.mjs';

const app = express();
const dev = process.argv.includes('--dev');
const port = Number(process.env.PORT || (dev ? 5173 : 4173));
app.disable('x-powered-by');

// Keep forms and admin cookies same-origin. Public reads never use this route.
app.use('/api', (req, res) => {
  const upstream = http.request({
    hostname: process.env.BACKEND_HOST || '127.0.0.1',
    port: Number(process.env.BACKEND_PORT || 3000),
    method: req.method,
    path: req.originalUrl,
    headers: { ...req.headers, 'x-forwarded-for': req.socket.remoteAddress },
  }, (reply) => {
    res.writeHead(reply.statusCode, reply.headers);
    reply.pipe(res);
  });
  upstream.on('error', () => {
    if (!res.headersSent) res.status(503).json({ error: 'Server unavailable. Please try again.' });
    else res.destroy();
  });
  req.pipe(upstream);
});
const server = http.createServer(app);
await serveSite(app, dev ? server : undefined);
server.listen(port, process.env.HOST || '127.0.0.1', () =>
  console.log('Frontend listening on port ' + server.address().port),
);
