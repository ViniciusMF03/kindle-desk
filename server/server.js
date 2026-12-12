const express = require('express');
const path = require('node:path');
const crypto = require('node:crypto');
const db = require('./db');
const { wordOfTheDay } = require('./words');

const app = express();
const PORT = process.env.PORT || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// ACCESS_TOKEN protects the whole API: without it, nobody can read or change your note.
// It's optional on your computer, but required online.
const ACCESS_TOKEN = process.env.ACCESS_TOKEN || '';
if (IS_PRODUCTION && !ACCESS_TOKEN) {
  console.error('ACCESS_TOKEN is not set. Set it before running the server online.');
  process.exit(1);
}

app.use(express.json());

// CORS: the Kindle app runs from a local file, so it needs permission to call this server.
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, X-Token');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Compares in constant time, so the token can't be guessed by measuring response times.
function tokenMatches(given) {
  const a = Buffer.from(String(given || ''));
  const b = Buffer.from(ACCESS_TOKEN);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function requireToken(req, res, next) {
  if (!ACCESS_TOKEN || tokenMatches(req.get('X-Token'))) return next();
  res.status(401).json({ error: 'Wrong or missing token' });
}

function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: 'Invalid id' });
    return null;
  }
  return id;
}

// ---------- API ----------

// Health check for the hosting service. No token needed, no data returned.
app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/api', requireToken);

// Everything the Kindle needs, in one request.
app.get('/api/today', async (req, res) => {
  const [note, tasks] = await Promise.all([db.getNote(), db.listTasks()]);
  res.json({ serverTime: new Date().toISOString(), note, tasks, word: wordOfTheDay() });
});

app.get('/api/note', async (req, res) => res.json(await db.getNote()));

app.put('/api/note', async (req, res) => {
  const text = req.body && req.body.text;
  if (typeof text !== 'string') return res.status(400).json({ error: 'text must be a string' });
  res.json(await db.setNote(text.slice(0, 2000)));
});

app.get('/api/tasks', async (req, res) => res.json(await db.listTasks()));

app.post('/api/tasks', async (req, res) => {
  const text = req.body && typeof req.body.text === 'string' ? req.body.text.trim() : '';
  if (!text) return res.status(400).json({ error: 'text is required' });
  res.status(201).json(await db.addTask(text.slice(0, 200)));
});

app.patch('/api/tasks/:id', async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const body = req.body || {};
  const fields = {};
  if (typeof body.text === 'string' && body.text.trim()) fields.text = body.text.trim().slice(0, 200);
  if (typeof body.done === 'boolean') fields.done = body.done;
  const task = await db.updateTask(id, fields);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

// Simple toggle, used by the Kindle when you tap a task.
app.post('/api/tasks/:id/toggle', async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const task = await db.getTask(id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(await db.updateTask(id, { done: !task.done }));
});

app.delete('/api/tasks/:id', async (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  if (!(await db.deleteTask(id))) return res.status(404).json({ error: 'Task not found' });
  res.sendStatus(204);
});

app.post('/api/tasks/clear-done', async (req, res) => {
  res.json({ removed: await db.clearDone() });
});

// ---------- Pages ----------

app.use('/phone', express.static(path.join(__dirname, '..', 'phone')));
// Also serve the Kindle app, so you can preview it in a normal browser.
app.use('/kindle', express.static(path.join(__dirname, '..', 'kindle-app')));
app.get('/', (req, res) => res.redirect('/phone/'));

// Errors (for example, the database can't be reached) become a clean 500 response.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

db.init()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Kindle Desk server running on port ${PORT}`);
      console.log(`  Phone page:     http://localhost:${PORT}/phone/`);
      console.log(`  Kindle preview: http://localhost:${PORT}/kindle/`);
      console.log(`  Database: ${db.isRemote ? 'Turso (online)' : 'local file'}`);
      console.log(`  Access token: ${ACCESS_TOKEN ? 'ON' : 'off'}`);
    });
  })
  .catch((err) => {
    console.error('Could not open the database:', err.message);
    process.exit(1);
  });
