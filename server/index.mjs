import express from 'express';
import { createApi } from './api.mjs';
import { serveSite } from '../shared/web.mjs';

const app = express();
const port = Number(process.env.BACKEND_PORT || 3000);
app.disable('x-powered-by');
// Preserve per-visitor rate limits through the local frontend proxy.
app.set('trust proxy', 'loopback');
app.use('/api', createApi(
  process.env.DB_PATH || 'business.sqlite',
  process.env.ADMIN_PASSWORD,
  'shared/data/site.json',
));
app.use('/api', (_req, res) => res.sendStatus(404));
// The built dashboard also works when the frontend process is stopped.
await serveSite(app);
const server = app.listen(port, process.env.BACKEND_HOST || '127.0.0.1', () =>
  console.log('Backend listening on port ' + server.address().port),
);
