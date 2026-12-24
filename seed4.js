'use strict';
const fs = require('fs');
const db = require('./db');
(async () => {
  await db.init();
  const data = await db.load();
  const people = JSON.parse(fs.readFileSync('/tmp/a17_hashes.json', 'utf8'));
  const out = [];
  Object.keys(people).forEach((role) => {
    const p = people[role];
    const ex = data.users.find((u) => u.email === p.email);
    if (ex) { ex.name = p.name; ex.role = p.role; ex.pass = p.pass; out.push(p.email + ' updated'); return; }
    data.users.push({ id: 'u' + Math.random().toString(16).slice(2, 10), name: p.name, role: p.role, email: p.email, pass: p.pass, createdAt: new Date().toISOString() });
    out.push(p.email + ' created');
  });
  await db.save(data);
  const d2 = await db.load();
  console.log(out.join('\n'));
  console.log('users now:', d2.users.map((u) => u.role + ':' + u.email).join(', '));
  process.exit(0);
})();
