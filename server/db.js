// Storage, using libSQL (SQLite-compatible).
// - On your computer: a local file (kindle-desk.db).
// - Online: a Turso database, set with DATABASE_URL and DATABASE_AUTH_TOKEN.
const { createClient } = require('@libsql/client');
const path = require('node:path');

const url = process.env.DATABASE_URL || 'file:' + path.join(__dirname, 'kindle-desk.db');
const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });

async function init() {
  await client.executeMultiple(`
    CREATE TABLE IF NOT EXISTS note (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      text TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    INSERT OR IGNORE INTO note (id, text) VALUES (1, '');

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function toTask(row) {
  return { id: Number(row.id), text: row.text, done: Number(row.done) === 1 };
}

async function query(sql, args = []) {
  return client.execute({ sql, args });
}

module.exports = {
  init,
  isRemote: !url.startsWith('file:'),

  async getNote() {
    const { rows } = await query('SELECT text, updated_at FROM note WHERE id = 1');
    return { text: rows[0].text, updatedAt: rows[0].updated_at };
  },

  async setNote(text) {
    await query("UPDATE note SET text = ?, updated_at = datetime('now') WHERE id = 1", [text]);
    return this.getNote();
  },

  async listTasks() {
    const { rows } = await query('SELECT * FROM tasks ORDER BY done ASC, id ASC');
    return rows.map(toTask);
  },

  async getTask(id) {
    const { rows } = await query('SELECT * FROM tasks WHERE id = ?', [id]);
    return rows.length ? toTask(rows[0]) : null;
  },

  async addTask(text) {
    const result = await query('INSERT INTO tasks (text) VALUES (?)', [text]);
    return this.getTask(Number(result.lastInsertRowid));
  },

  async updateTask(id, fields) {
    const task = await this.getTask(id);
    if (!task) return null;
    const text = fields.text !== undefined ? fields.text : task.text;
    const done = fields.done !== undefined ? fields.done : task.done;
    await query('UPDATE tasks SET text = ?, done = ? WHERE id = ?', [text, done ? 1 : 0, id]);
    return this.getTask(id);
  },

  async deleteTask(id) {
    const result = await query('DELETE FROM tasks WHERE id = ?', [id]);
    return result.rowsAffected > 0;
  },

  async clearDone() {
    const result = await query('DELETE FROM tasks WHERE done = 1');
    return result.rowsAffected;
  },
};
