'use strict';
/*
  A17 trips — server version
  Node 18+ (no framework). Single JSON data file, atomic writes.
  Roles: owner | ahmed | ops
*/
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const url = require('url');

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
const PORT = process.env.PORT || 8080;

/* ---------------- storage ---------------- */
const db = require('./db');
let DATA = { users: [], trips: [], alerts: [], subs: [], vapid: null };

function saveData() { return db.save(DATA); }

/* ---------------- passwords & sessions ---------------- */
function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const h = crypto.scryptSync(String(pw), salt, 64).toString('hex');
  return 'scrypt$' + salt + '$' + h;
}
function checkPassword(pw, stored) {
  try {
    const [, salt, h] = String(stored).split('$');
    const calc = crypto.scryptSync(String(pw), salt, 64).toString('hex');
    return crypto.timingSafeEqual(Buffer.from(h, 'hex'), Buffer.from(calc, 'hex'));
  } catch (e) { return false; }
}
const SESSIONS = new Map(); // token -> {userId, exp}
const SESSION_DAYS = 30;

function newSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  SESSIONS.set(token, { userId, exp: Date.now() + SESSION_DAYS * 864e5 });
  return token;
}
function sessionUser(req) {
  const c = parseCookies(req)['sid'];
  if (!c) return null;
  const s = SESSIONS.get(c);
  if (!s || s.exp < Date.now()) { SESSIONS.delete(c); return null; }
  return DATA.users.find((u) => u.id === s.userId) || null;
}
function parseCookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach((p) => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

/* ---------------- helpers ---------------- */
const ROLE_LABEL = { owner: 'صاحبة الشغل', ahmed: 'أحمد 17', ops: 'الأوبريشن', driver: 'بيانات السواقين' };
const MONEY_VISIBLE = { owner: true, ahmed: true, ops: false, driver: false };
const CAN_SEE_ALERTS = { owner: true, ahmed: true, ops: false, driver: false };
const CAN_ADD_TRIP = { owner: true, ahmed: false, ops: true, driver: false };

function json(res, code, obj, extraHeaders) {
  const body = JSON.stringify(obj);
  res.writeHead(code, Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  }, extraHeaders || {}));
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let b = '';
    req.on('data', (c) => { b += c; if (b.length > 2e6) req.destroy(); });
    req.on('end', () => { try { resolve(b ? JSON.parse(b) : {}); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}
function stripMoney(trip, role) {
  if (MONEY_VISIBLE[role]) return trip;
  const t = Object.assign({}, trip);
  delete t.price;
  t.price = null;
  t.priceHidden = true;
  return t;
}
function nowISO() { return new Date().toISOString(); }
function uid() { return 't' + Date.now().toString(36) + crypto.randomBytes(3).toString('hex'); }

/* ---------------- push (optional) ---------------- */
let webpush = null;
try { webpush = require('web-push'); } catch (e) { webpush = null; }

function ensureVapid() {
  if (DATA.vapid) return DATA.vapid;
  if (!webpush) return null;
  const keys = webpush.generateVAPIDKeys();
  DATA.vapid = { publicKey: keys.publicKey, privateKey: keys.privateKey };
  saveData();
  return DATA.vapid;
}

function notify(alert) {
  if (!webpush || !DATA.vapid) return;
  webpush.setVapidDetails('mailto:owner@example.com', DATA.vapid.publicKey, DATA.vapid.privateKey);
  DATA.subs.forEach((sub) => {
    const payload = JSON.stringify({
      title: alert.kind === 'cancel' ? 'رحلة اتلغت' : alert.kind === 'depart' ? 'رحلة طلعت' : 'تنبيه رحلة',
      body: [alert.hotel, alert.time, alert.vehicle, alert.driverName, alert.driver].filter(Boolean).join(' · '),
      tripId: alert.tripId,
    });
    webpush.sendNotification(sub, payload).catch(() => {
      DATA.subs = DATA.subs.filter((s) => s.endpoint !== sub.endpoint);
      saveData();
    });
  });
}

/* ---------------- api ---------------- */
const api = {};
api['POST /api/login'] = async (req, res) => {
  const b = await readBody(req);
  const email = String(b.email || '').trim().toLowerCase();
  let user = DATA.users.find((u) => u.email === email);
  if (!user) {
    // a person added with add-user.js while the server was running
    DATA = await db.load();
    user = DATA.users.find((u) => u.email === email);
  }
  if (!user || !checkPassword(b.password || '', user.pass)) return json(res, 401, { error: 'بيانات الدخول غلط' });
  const token = newSession(user.id);
  json(res, 200, { ok: true, me: publicUser(user) }, {
    'Set-Cookie': `sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86400}${process.env.SECURE_COOKIE ? '; Secure' : ''}`,
  });
};
api['POST /api/logout'] = async (req, res) => {
  const c = parseCookies(req)['sid'];
  if (c) SESSIONS.delete(c);
  json(res, 200, { ok: true }, { 'Set-Cookie': 'sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0' });
};
function publicUser(u) { return { id: u.id, name: u.name, role: u.role, roleLabel: ROLE_LABEL[u.role] }; }

api['GET /api/me'] = async (req, res, user) => json(res, 200, publicUser(user));

api['GET /api/trips'] = async (req, res, user, params, query) => {
  const today = new Date().toISOString().slice(0, 10);
  const to = query.to || today;
  const from = query.from || new Date(Date.now() - 21 * 864e5).toISOString().slice(0, 10);
  const trips = DATA.trips
    .filter((t) => t.date >= from && t.date <= to)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const older = DATA.trips.filter((t) => t.date < from).length;
  json(res, 200, { trips: trips.map((t) => stripMoney(t, user.role)), moneyVisible: !!MONEY_VISIBLE[user.role], from, to, older });
};

api['POST /api/trips'] = async (req, res, user) => {
  if (!CAN_ADD_TRIP[user.role]) return json(res, 403, { error: 'مش مسموح' });
  const b = await readBody(req);
  const t = {
    id: uid(),
    date: b.date || '',
    time: b.time || '',
    type: b.type || '',
    hotel: b.hotel || '',
    addr: b.addr || '',
    lat: b.lat != null ? Number(b.lat) : null,
    lon: b.lon != null ? Number(b.lon) : null,
    distKm: b.distKm != null ? Number(b.distKm) : null,
    zone: b.type === 'أوفر داي' ? null : (b.zone || null),
    zoneMode: b.zoneMode || 'auto',
    vehicle: b.vehicle || '',
    legs: Number(b.legs) || 1,
    driverName: b.driverName || '',
    driver: b.driver || '',
    pickup: b.pickup || '',
    status: 'active',
    price: user.role === 'owner' ? (b.price != null && b.price !== '' ? Number(b.price) : null) : null,
    createdAt: nowISO(),
    createdBy: user.name,
    updatedAt: nowISO(),
    updatedBy: user.name,
    history: [{ at: nowISO(), by: user.name, act: 'create' }],
  };
  DATA.trips.push(t);
  await saveData();
  json(res, 201, { trip: stripMoney(t, user.role) });
};

api['PATCH /api/trips/:id'] = async (req, res, user, params) => {
  const t = DATA.trips.find((x) => x.id === params.id);
  if (!t) return json(res, 404, { error: 'الرحلة مش موجودة' });
  if (user.role === 'ahmed') return json(res, 403, { error: 'عرض بس' });
  const b = await readBody(req);
  if (user.role === 'driver') {
    const fields0 = [];
    if ('driverName' in b && String(b.driverName || '') !== String(t.driverName || '')) { t.driverName = String(b.driverName || ''); fields0.push('اسم السواق'); }
    if ('driver' in b && String(b.driver || '') !== String(t.driver || '')) { t.driver = String(b.driver || ''); fields0.push('رقم السواق'); }
    if (fields0.length) {
      t.updatedAt = nowISO(); t.updatedBy = user.name;
      t.history = (t.history || []).concat([{ at: t.updatedAt, by: user.name, act: 'edit', fields: fields0 }]);
      await saveData();
    }
    return json(res, 200, { trip: stripMoney(t, user.role), changed: fields0 });
  }
  const before = Object.assign({}, t);
  const fields = [];
  const LABELS = { date: 'التاريخ', time: 'الوقت', type: 'نوع الرحلة', hotel: 'الفندق', zone: 'المنطقة', vehicle: 'نوع العربية', legs: 'عدد الفردات', driverName: 'اسم السواق', driver: 'رقم السواق', price: 'السعر', pickup: 'فنادق التجميع' };

  if (user.role === 'owner') {
    // owner may change the price only
    if ('price' in b) {
      const p = b.price === '' || b.price == null ? null : Number(b.price);
      if (p !== t.price) { t.price = p; fields.push('السعر'); }
    }
  } else {
    // ops may change everything except money
    Object.keys(LABELS).forEach((k) => {
      if (k === 'price') return;
      if (!(k in b)) return;
      let v = b[k];
      if (k === 'legs') v = Number(v) || 1;
      if (k === 'lat' || k === 'lon' || k === 'distKm') v = v == null ? null : Number(v);
      if (String(t[k] == null ? '' : t[k]) !== String(v == null ? '' : v)) { t[k] = v; fields.push(LABELS[k]); }
    });
    ['addr', 'lat', 'lon', 'distKm', 'zoneMode'].forEach((k) => { if (k in b) t[k] = b[k]; });
    if (t.type === 'أوفر داي') { t.zone = null; t.lat = null; t.lon = null; t.distKm = null; }
  }
  if (fields.length) {
    t.updatedAt = nowISO(); t.updatedBy = user.name;
    t.history = (t.history || []).concat([{ at: t.updatedAt, by: user.name, act: 'edit', fields }]);
  }
  await saveData();
  json(res, 200, { trip: stripMoney(t, user.role), changed: fields });
};

api['POST /api/trips/:id/cancel'] = async (req, res, user, params) => {
  if (user.role === 'ahmed' || user.role === 'driver') return json(res, 403, { error: 'مش مسموح' });
  const t = DATA.trips.find((x) => x.id === params.id);
  if (!t) return json(res, 404, { error: 'الرحلة مش موجودة' });
  const at = nowISO();
  t.status = 'cancelled'; t.cancelledAt = at; t.cancelledBy = user.name;
  t.updatedAt = at; t.updatedBy = user.name;
  t.history = (t.history || []).concat([{ at, by: user.name, act: 'cancel' }]);
  const alert = pushAlert('cancel', t, user.name);
  await saveData();
  notify(alert);
  json(res, 200, { trip: stripMoney(t, user.role) });
};

api['POST /api/trips/:id/restore'] = async (req, res, user, params) => {
  if (user.role === 'ahmed' || user.role === 'driver') return json(res, 403, { error: 'مش مسموح' });
  const t = DATA.trips.find((x) => x.id === params.id);
  if (!t) return json(res, 404, { error: 'الرحلة مش موجودة' });
  const at = nowISO();
  t.status = 'active'; t.restoredAt = at; t.restoredBy = user.name;
  t.updatedAt = at; t.updatedBy = user.name;
  t.history = (t.history || []).concat([{ at, by: user.name, act: 'restore' }]);
  await saveData();
  json(res, 200, { trip: stripMoney(t, user.role) });
};

api['POST /api/trips/:id/depart'] = async (req, res, user, params) => {
  if (user.role === 'ahmed' || user.role === 'driver') return json(res, 403, { error: 'مش مسموح' });
  const t = DATA.trips.find((x) => x.id === params.id);
  if (!t) return json(res, 404, { error: 'الرحلة مش موجودة' });
  const at = nowISO();
  t.departedAt = at; t.departedBy = user.name;
  t.updatedAt = at; t.updatedBy = user.name;
  t.history = (t.history || []).concat([{ at, by: user.name, act: 'depart' }]);
  const alert = pushAlert('depart', t, user.name);
  await saveData();
  notify(alert);
  json(res, 200, { trip: stripMoney(t, user.role) });
};

api['DELETE /api/trips/:id'] = async (req, res, user, params) => {
  if (user.role !== 'owner') return json(res, 403, { error: 'الحذف لصاحبة الشغل بس' });
  const i = DATA.trips.findIndex((x) => x.id === params.id);
  if (i < 0) return json(res, 404, { error: 'الرحلة مش موجودة' });
  DATA.trips.splice(i, 1);
  await saveData();
  json(res, 200, { ok: true });
};

function pushAlert(kind, trip, by) {
  const alert = {
    id: 'a' + Date.now().toString(36) + crypto.randomBytes(2).toString('hex'),
    at: nowISO(), kind, by,
    tripId: trip.id, hotel: trip.hotel, date: trip.date, time: trip.time,
    type: trip.type, zone: trip.zone, vehicle: trip.vehicle, legs: trip.legs,
    driverName: trip.driverName, driver: trip.driver,
  };
  DATA.alerts.unshift(alert);
  DATA.alerts = DATA.alerts.slice(0, 200);
  return alert;
}

api['GET /api/alerts'] = async (req, res, user) => {
  if (!CAN_SEE_ALERTS[user.role]) return json(res, 403, { error: 'مش لك' });
  json(res, 200, { alerts: DATA.alerts });
};

api['GET /api/accounts'] = async (req, res, user, params, query) => {
  if (!MONEY_VISIBLE[user.role]) return json(res, 403, { error: 'مش لك' });
  const month = query.month || new Date().toISOString().slice(0, 7);
  const inMonth = DATA.trips.filter((t) => (t.date || '').slice(0, 7) === month);
  const active = inMonth.filter((t) => t.status !== 'cancelled');
  const priced = active.filter((t) => t.price != null);
  const unpriced = active.filter((t) => t.price == null);
  const total = priced.reduce((s2, t) => s2 + (Number(t.price) || 0), 0);
  const days = {};
  priced.forEach((t) => {
    const d = (days[t.date] = days[t.date] || { date: t.date, total: 0, trips: [] });
    d.total += Number(t.price) || 0;
    d.trips.push(t);
  });
  json(res, 200, {
    month, total,
    pricedCount: priced.length,
    unpricedCount: unpriced.length,
    cancelledCount: inMonth.filter((t) => t.status === 'cancelled').length,
    days: Object.keys(days).sort().reverse().map((k) => days[k]),
    unpriced: unpriced.slice(0, 80),
  });
};

api['GET /api/month'] = async (req, res, user, params, query) => {
  /* per-day totals for one month: aggregates only, so a whole month never has to be
     shipped to the phone. Day details are loaded on tap from /api/trips?from=D&to=D */
  if (!MONEY_VISIBLE[user.role]) return json(res, 403, { error: 'مش لك' });
  const month = (query.month || new Date().toISOString().slice(0, 7)).slice(0, 7);
  const inMonth = DATA.trips.filter((t) => (t.date || '').slice(0, 7) === month);
  const days = {};
  let total = 0, pricedCount = 0, unpricedCount = 0, cancelledCount = 0, tripsCount = 0, legs = 0;
  for (const t of inMonth) {
    const d = (days[t.date] = days[t.date] || { date: t.date, total: 0, count: 0, priced: 0, unpriced: 0, cancelled: 0, legs: 0 });
    if (t.status === 'cancelled') { d.cancelled++; cancelledCount++; continue; }
    const lg = Number(t.legs) || 0;
    d.count++; d.legs += lg; tripsCount++; legs += lg;
    if (t.price != null) { const p = Number(t.price) || 0; d.total += p; d.priced++; total += p; pricedCount++; }
    else { d.unpriced++; unpricedCount++; }
  }
  json(res, 200, {
    month, total, tripsCount, legs, pricedCount, unpricedCount, cancelledCount,
    days: Object.keys(days).sort().reverse().map((k) => days[k]),
  });
};

api['GET /api/push/key'] = async (req, res, user) => {
  const v = ensureVapid();
  json(res, 200, { key: v ? v.publicKey : null });
};
api['POST /api/push/subscribe'] = async (req, res, user) => {
  const sub = await readBody(req);
  if (!sub || !sub.endpoint) return json(res, 400, { error: 'bad subscription' });
  DATA.subs = DATA.subs.filter((s) => s.endpoint !== sub.endpoint);
  DATA.subs.push(Object.assign({ user: user.name, at: nowISO() }, sub));
  await saveData();
  json(res, 200, { ok: true });
};

/* ---------------- static files ---------------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json' };

function serveStatic(req, res, pathname) {
  let p = pathname === '/' ? '/index.html' : pathname;
  const file = path.join(PUBLIC, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end('no'); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('مش موجود'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
}

/* ---------------- router ---------------- */
const server = http.createServer(async (req, res) => {
  const { pathname } = url.parse(req.url);
  try {
    if (pathname.startsWith('/api/')) {
      const user = sessionUser(req);
      const key = Object.keys(api).find((k) => {
        const [m, p] = k.split(' ');
        if (m !== req.method) return false;
        const re = new RegExp('^' + p.replace(/:[a-zA-Z]+/g, '([^/]+)') + '$');
        return re.test(pathname);
      });
      if (!key) return json(res, 404, { error: 'not found' });
      const [, p] = key.split(' ');
      const m = pathname.match(new RegExp('^' + p.replace(/:[a-zA-Z]+/g, '([^/]+)') + '$'));
      const params = {};
      (p.match(/:[a-zA-Z]+/g) || []).forEach((ph, i) => { params[ph.slice(1)] = decodeURIComponent(m[i + 1]); });
      if (key !== 'POST /api/login' && !user) return json(res, 401, { error: 'لازم تسجّل دخول' });
      const query = Object.fromEntries(new URL(req.url, 'http://x').searchParams.entries());
      return await api[key](req, res, user, params, query);
    }
    serveStatic(req, res, pathname);
  } catch (e) {
    console.error(e);
    json(res, 500, { error: 'حصل خطأ في السيرفر' });
  }
});

(async function main() {
  await db.init();
  DATA = await db.load();
  server.listen(PORT, () => console.log('A17 server on ' + PORT + (db.usingPostgres ? ' (postgres)' : ' (json file)')));
})();
