'use strict';
/* Adds one person. Usage:
     node add-user.js <email> "<الاسم>" <owner|ahmed|ops|driver>
   Prints the password once. Works with the same storage as the server. */
const crypto = require('crypto');
const db = require('./db');

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  return 'scrypt$' + salt + '$' + crypto.scryptSync(String(pw), salt, 64).toString('hex');
}
function makePw() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 8; i++) s += a[crypto.randomInt(a.length)];
  return s;
}

(async () => {
  const [email, name, role] = process.argv.slice(2);
  if (!email || !name || !['owner', 'ahmed', 'ops', 'driver'].includes(role)) {
    console.log('usage: node add-user.js <email> "<name>" <owner|ahmed|ops|driver>');
    process.exit(1);
  }
  await db.init();
  const data = await db.load();
  if (data.users.find((u) => u.email === email.toLowerCase())) {
    console.log('الايميل ده موجود بالفعل:', email);
    process.exit(0);
  }
  const password = makePw();
  data.users.push({
    id: 'u' + crypto.randomBytes(4).toString('hex'),
    name, role, email: email.toLowerCase(),
    pass: hashPassword(password), createdAt: new Date().toISOString(),
  });
  await db.save(data);
  console.log('اتضاف:', name, '|', email, '|', role);
  console.log('الباسورد:', password);
  process.exit(0);
})();
