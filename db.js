'use strict';
/*
  Storage for the A17 app.
  - DATABASE_URL set  -> one jsonb row in Postgres (works on free Neon/Render Postgres)
  - otherwise         -> data.json next to the code (fine for local use or a server with a disk)
*/
const fs = require('fs');
const path = require('path');

const FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');
const EMPTY = { users: [], trips: [], alerts: [], subs: [], vapid: null, sessions: {} };

let pool = null;
if (process.env.DATABASE_URL) {
  const { Pool } = require('pg');
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_SSL === '0' ? false : { rejectUnauthorized: false },
    max: 3,
  });
}

let queue = Promise.resolve();

async function init() {
  if (!pool) return;
  await pool.query('CREATE TABLE IF NOT EXISTS a17_state (id int primary key, doc jsonb not null)');
  const r = await pool.query('SELECT doc FROM a17_state WHERE id = 1');
  if (!r.rows.length) await pool.query('INSERT INTO a17_state (id, doc) VALUES (1, $1)', [EMPTY]);
}

async function load() {
  if (pool) {
    const r = await pool.query('SELECT doc FROM a17_state WHERE id = 1');
    return Object.assign({}, EMPTY, r.rows[0] ? r.rows[0].doc : EMPTY);
  }
  try { return Object.assign({}, EMPTY, JSON.parse(fs.readFileSync(FILE, 'utf8'))); }
  catch (e) { return Object.assign({}, EMPTY); }
}

function save(doc) {
  queue = queue.then(async () => {
    if (pool) {
      await pool.query('UPDATE a17_state SET doc = $1 WHERE id = 1', [doc]);
      return;
    }
    const tmp = FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(doc, null, 1));
    fs.renameSync(tmp, FILE);
  }).catch((e) => console.error('save failed', e.message));
  return queue;
}

module.exports = { init, load, save, usingPostgres: !!pool };
