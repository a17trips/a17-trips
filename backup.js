'use strict';
/* Snapshot / restore the A17 document (the single jsonb row).
     node backup.js dump [file]        writes a full snapshot (default snapshot.json)
     node backup.js restore <file> --yes   writes that snapshot back into the database
   Needs DATABASE_URL (same as the server). */
const fs = require('fs');
const db = require('./db');

function counts(doc) {
  return 'trips=' + ((doc.trips || []).length) +
    ' users=' + ((doc.users || []).length) +
    ' alerts=' + ((doc.alerts || []).length) +
    ' subs=' + ((doc.subs || []).length);
}

(async () => {
  const cmd = process.argv[2];
  if (cmd === 'dump') {
    const file = process.argv[3] || 'snapshot.json';
    await db.init();
    const doc = await db.load();
    const payload = { app: 'a17-trips', format: 1, takenAt: new Date().toISOString(), doc };
    fs.writeFileSync(file, JSON.stringify(payload));
    console.log('snapshot written:', file, '|', counts(doc), '| bytes=' + fs.statSync(file).size);
    process.exit(0);
  }
  if (cmd === 'restore') {
    const file = process.argv[3];
    const ok = process.argv.includes('--yes');
    if (!file || !ok) { console.log('usage: node backup.js restore <file> --yes'); process.exit(1); }
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
    const doc = raw && raw.doc ? raw.doc : raw;
    if (!doc || !Array.isArray(doc.users) || !Array.isArray(doc.trips)) {
      console.log('refusing: not an A17 snapshot'); process.exit(1);
    }
    await db.init();
    await db.save(doc);
    const back = await db.load();
    const same = JSON.stringify(back) === JSON.stringify(doc);
    console.log('restored:', file, '|', counts(back), '| verified identical=' + same);
    process.exit(same ? 0 : 1);
  }
  console.log('usage: node backup.js dump [file] | restore <file> --yes');
})();
