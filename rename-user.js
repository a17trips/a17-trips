'use strict';
/* Renames one person (the display name shown in the app). Usage:
     node rename-user.js <email> "<الاسم الجديد>"
   Same storage as the server, so it works on the live database too. */
const db = require('./db');

(async () => {
  const [email, name] = process.argv.slice(2);
  if (!email || !name) {
    console.log('usage: node rename-user.js <email> "<الاسم الجديد>"');
    process.exit(1);
  }
  await db.init();
  const data = await db.load();
  const u = (data.users || []).find((x) => x.email === email.toLowerCase());
  if (!u) {
    console.log('مفيش حساب بالايميل ده:', email);
    process.exit(0);
  }
  const before = u.name;
  u.name = name;
  await db.save(data);
  console.log('الاسم اتغير: ' + before + ' → ' + u.name + ' (' + u.email + ' · ' + u.role + ')');
  process.exit(0);
})().catch((e) => { console.error('فشل:', e.message); process.exit(1); });
