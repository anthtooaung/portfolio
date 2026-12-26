import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import business from '../src/content/business.json' with { type: 'json' };
import resume from '../src/content/resume.json' with { type: 'json' };
import certificates from '../src/content/certificates.json' with { type: 'json' };

const defaults = {
  ...business,
  resume,
  certificates: certificates.certificates.map(({ title, issuedDate }) => ({
    title,
    issuedDate,
  })),
};
const digest = (value) => createHash('sha256').update(value).digest();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (value, max = 2000) =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= max;
function validFields(value, template) {
  if (typeof template === 'string') return text(value);
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(template) !== Array.isArray(value)
  )
    return false;
  return (
    Object.keys(value).length === Object.keys(template).length &&
    Object.entries(template).every(([key, field]) =>
      validFields(value[key], field),
    )
  );
}
const limit = (count) =>
  rateLimit({
    windowMs: 900000,
    limit: count,
    message: { error: 'Too many attempts. Try again in 15 minutes.' },
  });

export function createApi(filename, password, publication) {
  const api = express.Router();
  const db = new DatabaseSync(filename);
  db.exec(`CREATE TABLE IF NOT EXISTS pages (name TEXT PRIMARY KEY, data TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS requests (id INTEGER PRIMARY KEY,name TEXT,email TEXT,message TEXT,slot TEXT,status TEXT DEFAULT 'New',created TEXT DEFAULT CURRENT_TIMESTAMP);`);
  function publish(site) {
    const temp = publication + '.' + process.pid + '.tmp';
    writeFileSync(temp, JSON.stringify(site, null, 2) + '\n');
    renameSync(temp, publication);
  }
  function readSite() {
    return JSON.parse(readFileSync(publication, 'utf8'));
  }
  if (!existsSync(publication)) {
    mkdirSync(dirname(publication), { recursive: true });
    const initial = { ...defaults };
    for (const { name, data } of db.prepare('SELECT name, data FROM pages').all()) {
      if (Object.hasOwn(defaults, name)) initial[name] = JSON.parse(data);
    }
    publish(initial);
  }
  const sessions = new Map();
  api.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  api.use(express.json({ limit: '96kb' }));
  api.use((req, res, next) => {
    if (
      req.method !== 'GET' &&
      (!req.is('application/json') || req.get('X-Site') !== 'business')
    )
      return res.sendStatus(403);
    next();
  });
  api.get('/site', (_req, res) => {
    res.json(readSite());
  });
  api.post('/requests', limit(12), (req, res) => {
    const { name, email, message, slot } = req.body ?? {};
    if (
      !text(name, 100) ||
      !text(email, 254) ||
      !emailPattern.test(email) ||
      !text(message, 3000)
    )
      return res
        .status(400)
        .json({ error: 'Enter your name, email and project details.' });
    if (
      slot !== null &&
      (!text(slot, 40) ||
        !(Date.parse(slot) > Date.now()) ||
        new Date(slot).toISOString() !== slot)
    )
      return res
        .status(400)
        .json({ error: 'Choose a future consultation time.' });
    db.prepare(
      'INSERT INTO requests(name,email,message,slot) VALUES(?,?,?,?)',
    ).run(name.trim(), email, message.trim(), slot);
    res.status(201).json({ ok: true });
  });
  const cookie = {
    httpOnly: true,
    sameSite: 'strict',
    path: '/api',
    secure: process.env.SECURE_COOKIE === 'true',
  };
  api.post('/login', limit(8), (req, res) => {
    if (!password || password.length < 16)
      return res
        .status(503)
        .json({ error: 'Configure ADMIN_PASSWORD on the server first.' });
    if (
      !text(req.body?.password, 512) ||
      !timingSafeEqual(digest(req.body.password), digest(password))
    )
      return res.status(401).json({ error: 'Incorrect password.' });
    const token = randomBytes(32).toString('hex');
    const duration = 8 * 3600000;
    for (const [id, expiry] of sessions)
      if (expiry < Date.now()) sessions.delete(id);
    sessions.set(token, Date.now() + duration);
    res
      .cookie('admin', token, { ...cookie, maxAge: duration })
      .json({ ok: true });
  });
  api.use((req, res, next) => {
    const token = req.headers.cookie?.match(
      /(?:^|; *)admin=([a-f0-9]{64})(?:;|$)/,
    )?.[1];
    if (!(sessions.get(token) > Date.now()))
      return res.status(401).json({ error: 'Sign in to continue.' });
    res.locals.token = token;
    next();
  });
  api.post('/logout', (_req, res) => {
    sessions.delete(res.locals.token);
    res.clearCookie('admin', cookie).json({ ok: true });
  });
  api.get('/requests', (_req, res) =>
    res.json(db.prepare('SELECT * FROM requests ORDER BY id DESC').all()),
  );
  api.patch('/requests/:id', (req, res) => {
    const entry = db
      .prepare('SELECT * FROM requests WHERE id=?')
      .get(req.params.id);
    if (!entry) return res.sendStatus(404);
    const status = req.body?.status;
    const options = entry.slot
      ? ['New', 'Confirmed', 'Declined', 'Completed']
      : ['New', 'Replied', 'Closed'];
    if (!options.includes(status)) return res.sendStatus(400);
    if (status === 'Confirmed') {
      const conflict = db
        .prepare(
          "SELECT id FROM requests WHERE status='Confirmed' AND id!=? AND abs(unixepoch(slot)-unixepoch(?))<1800",
        )
        .get(entry.id, entry.slot);
      if (conflict)
        return res
          .status(409)
          .json({
            error: 'Another confirmed consultation overlaps this time.',
          });
    }
    db.prepare('UPDATE requests SET status=? WHERE id=?').run(status, entry.id);
    res.json({ ok: true });
  });
  api.put('/pages/:key', (req, res) => {
    const { key } = req.params;
    const data = req.body;
    if (!Object.hasOwn(defaults, key)) return res.sendStatus(404);
    const valid =
      key === 'services'
        ? Array.isArray(data) &&
          data.length >= 1 &&
          data.length <= 30 &&
          data.every((service) => validFields(service, defaults.services[0]))
        : validFields(data, defaults[key]);
    if (!valid || (key === 'contact' && !emailPattern.test(data.email)))
      return res
        .status(400)
        .json({ error: 'Check all fields and use a valid email address.' });
    publish({ ...readSite(), [key]: data });
    res.json({ ok: true });
  });
  return api;
}
