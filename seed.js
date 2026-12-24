'use strict';
/* Creates the three accounts if they do not exist.
   Usage:  node seed.js
   Prints the passwords ONCE. Change them after first sign-in. */
const crypto = require('crypto');
const db = require('./db');

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  return 'scrypt$' + salt + '$' + crypto.scryptSync(String(pw), salt, 64).toString('hex');
}
function pw() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 8; i++) s += a[crypto.randomInt(a.length)];
  return s;
}

(async () => {
  await db.init();
  const data = await db.load();
  const people = [
    { name: 'كوكا', role: 'owner', email: 'koka@a17.local' },
    { name: 'أحمد 17', role: 'ahmed', email: 'ahmed@a17.local' },
    { name: 'الأوبريشن', role: 'ops', email: 'ops@a17.local' },
  ];
  const out = [];
  people.forEach((p) => {
    if (data.users.find((u) => u.email === p.email)) { out.push([p.email, '(موجود بالفعل)']); return; }
    const password = pw();
    data.users.push({ id: 'u' + crypto.randomBytes(4).toString('hex'), name: p.name, role: p.role, email: p.email, pass: hashPassword(password), createdAt: new Date().toISOString() });
    out.push([p.email, password]);
  });
  await db.save(data);
  console.log('\n=== A17 accounts ===');
  out.forEach(([e, p]) => console.log(e.padEnd(22), p));
  console.log('====================\n');
  process.exit(0);
})();
