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
/* Sessions live in the stored document (the same row in Postgres / data.json), so a
   spin-down or a redeploy does not sign anyone out. The cookie carries the session
   id plus an HMAC signature of it. */
const SESSION_DAYS = 30;

function sessionSecret() {
  if (!DATA.sessionSecret) {
    DATA.sessionSecret = crypto.randomBytes(32).toString('hex');
    saveData();
  }
  return DATA.sessionSecret;
}
function signToken(token) {
  return crypto.createHmac('sha256', sessionSecret()).update(token).digest('base64url');
}
function pruneSessions() {
  const now = Date.now();
  const all = DATA.sessions || (DATA.sessions = {});
  Object.keys(all).forEach((k) => { if (!all[k] || all[k].exp < now) delete all[k]; });
}
function newSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  DATA.sessions = DATA.sessions || {};
  pruneSessions();
  DATA.sessions[token] = { userId, exp: Date.now() + SESSION_DAYS * 864e5, at: nowISO() };
  saveData();
  return token + '.' + signToken(token);
}
function readSessionId(cookie) {
  if (!cookie) return null;
  const i = cookie.lastIndexOf('.');
  if (i < 0) return null;
  const token = cookie.slice(0, i), sig = cookie.slice(i + 1);
  const want = signToken(token);
  if (sig.length !== want.length) return null;
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
  } catch (e) { return null; }
  return token;
}
function sessionUser(req) {
  const token = readSessionId(parseCookies(req)['sid']);
  if (!token) return null;
  const s = (DATA.sessions || {})[token];
  if (!s) return null;
  if (s.exp < Date.now()) { delete DATA.sessions[token]; saveData(); return null; }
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
const ROLE_LABEL = { owner: 'صاحبة العمل', ahmed: 'أحمد 17', ops: 'الأوبريشن', driver: 'أوبريشن عم أحمد' };
const MONEY_VISIBLE = { owner: true, ahmed: true, ops: false, driver: false };
const CAN_SEE_ALERTS = { owner: true, ahmed: true, ops: false, driver: false };
const CAN_ADD_TRIP = { owner: false, ahmed: false, ops: true, driver: false };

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
const CURRENCIES = { EGP: 'ج.م', EUR: 'يورو', USD: 'دولار' };
function normCurrency(c) { return CURRENCIES[c] ? c : 'EGP'; }
function stripMoney(trip, role) {
  if (role === 'driver') {
    /* the driver-details role sees neither the price nor the collections */
    const d = Object.assign({}, trip);
    d.price = null; d.priceHidden = true;
    d.collectAmount = null; d.collectCurrency = null; d.collectBy = '';
    return d;
  }
  if (MONEY_VISIBLE[role]) return trip;
  /* ops keeps the collection fields (they enter them) but never the price */
  const t = Object.assign({}, trip);
  delete t.price;
  t.price = null;
  t.priceHidden = true;
  return t;
}
function nowISO() { return new Date().toISOString(); }
/* times are stored and shown as 24-hour "HH:MM" */
function normTime(v) {
  const raw = String(v == null ? '' : v).trim();
  if (!raw) return '';
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return '';
  let h, m;
  if (digits.length <= 2) { h = Number(digits); m = 0; }
  else if (digits.length === 3) { h = Number(digits.slice(0, 1)); m = Number(digits.slice(1)); }
  else { h = Number(digits.slice(0, digits.length - 2)); m = Number(digits.slice(-2)); }
  if (!(h >= 0 && h <= 23) || !(m >= 0 && m <= 59)) return '';
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
/* a trip with a return time is فردتان, one without is فردة; airport transfers stay فردتان */
function normPlaces(v) {
  if (!Array.isArray(v)) return [];
  return v.map((p) => ({
    name: String((p && p.name) || '').trim(),
    lat: p && p.lat != null && p.lat !== '' ? Number(p.lat) : null,
    lon: p && p.lon != null && p.lon !== '' ? Number(p.lon) : null,
  })).filter((p) => p.name).slice(0, 20);
}
function normPlace(v) {
  if (!v || typeof v !== 'object') return null;
  const name = String(v.name || '').trim();
  if (!name) return null;
  return { name, lat: v.lat != null && v.lat !== '' ? Number(v.lat) : null, lon: v.lon != null && v.lon !== '' ? Number(v.lon) : null };
}
function legsFor(type, returnTime) {
  return (type === 'مطار' || (returnTime && String(returnTime).trim())) ? 2 : 1;
}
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
      title: alert.kind === 'cancel' ? 'أُلغيت رحلة' : alert.kind === 'depart' ? 'انطلقت رحلة' : 'تنبيه رحلة',
      body: [alert.hotel, alert.returnTime ? (alert.time + ' ← ' + alert.returnTime) : alert.time, alert.vehicle, alert.driverName, alert.driver].filter(Boolean).join(' · '),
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
  if (!user || !checkPassword(b.password || '', user.pass)) return json(res, 401, { error: 'بيانات الدخول غير صحيحة' });
  const token = newSession(user.id);
  const secure = (req.socket && req.socket.encrypted) || String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https' || process.env.SECURE_COOKIE === '1';
  json(res, 200, { ok: true, me: publicUser(user) }, {
    'Set-Cookie': `sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86400}${secure ? '; Secure' : ''}`,
  });
};
api['POST /api/logout'] = async (req, res) => {
  const token = readSessionId(parseCookies(req)['sid']);
  if (token && DATA.sessions && DATA.sessions[token]) { delete DATA.sessions[token]; saveData(); }
  json(res, 200, { ok: true }, { 'Set-Cookie': 'sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0' });
};
function publicUser(u) { return { id: u.id, name: u.name, role: u.role, roleLabel: ROLE_LABEL[u.role] }; }

/* the ops and driver accounts are shared by more than one person: each phone keeps
   a name and sends it with every change, so the log says who really did it.
   Everyone else, and any request without the header, falls back to the account. */
function actorOf(user, req) {
  try {
    const raw = decodeURIComponent(String((req.headers && req.headers['x-actor']) || ''))
      .replace(/[\u0000-\u001f]/g, '').trim().slice(0, 40);
    if (raw && (user.role === 'ops' || user.role === 'driver')) return raw;
  } catch (e) {}
  return user.name;
}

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
  if (!CAN_ADD_TRIP[user.role]) return json(res, 403, { error: 'غير مسموح' });
  const b = await readBody(req);
  const by = actorOf(user, req);
  const t = {
    id: uid(),
    date: b.date || '',
    time: normTime(b.time),
    returnTime: normTime(b.returnTime),
    presence: (b.presence === 'مندوب' || b.presence === 'فندق') ? b.presence : 'فندق',
    presenceTime: '',
    type: b.type || '',
    hotel: b.hotel || '',
    addr: b.addr || '',
    lat: b.lat != null ? Number(b.lat) : null,
    lon: b.lon != null ? Number(b.lon) : null,
    distKm: b.distKm != null ? Number(b.distKm) : null,
    zone: b.zone || null,
    zoneMode: b.zoneMode || 'auto',
    vehicle: b.vehicle || '',
    legs: legsFor(b.type, normTime(b.returnTime)),
    driverName: b.driverName || '',
    driver: b.driver || '',
    pickup: b.pickup || '',
    fromPlaces: normPlaces(b.fromPlaces),
    toPlaces: normPlaces(b.toPlaces && b.toPlaces.length ? b.toPlaces : (b.toPlace ? [b.toPlace] : [])),
    toPlace: normPlace(b.toPlace) || normPlaces(b.toPlaces)[0] || null,
    status: 'active',
    price: user.role === 'owner' ? (b.price != null && b.price !== '' ? Number(b.price) : null) : null,
    collectAmount: b.collectAmount != null && b.collectAmount !== '' ? Number(b.collectAmount) : null,
    collectCurrency: normCurrency(b.collectCurrency),
    collectBy: String(b.collectBy || '').trim(),
    createdAt: nowISO(),
    createdBy: by,
    updatedAt: nowISO(),
    updatedBy: by,
    history: [{ at: nowISO(), by: by, act: 'create' }],
  };
  /* التواجد: «فندق» يتبع وقت الذهاب دائمًا، و«مندوب» يحتاج وقتًا مكتوبًا */
  t.presenceTime = t.presence === 'مندوب' ? normTime(b.presenceTime) : normTime(t.time);
  if (t.presence === 'مندوب' && !t.presenceTime) return json(res, 400, { error: 'وقت التواجد مطلوب' });
  DATA.trips.push(t);
  await saveData();
  json(res, 201, { trip: stripMoney(t, user.role) });
};

api['PATCH /api/trips/:id'] = async (req, res, user, params) => {
  const t = DATA.trips.find((x) => x.id === params.id);
  if (!t) return json(res, 404, { error: 'الرحلة غير موجودة' });
  const b = await readBody(req);
  const by = actorOf(user, req);
  /* ahmed is read-only except for one thing: the driver's name and number */
  if (user.role === 'driver' || user.role === 'ahmed') {
    const fields0 = [];
    if ('driverName' in b && String(b.driverName || '') !== String(t.driverName || '')) { t.driverName = String(b.driverName || ''); fields0.push('اسم السائق'); }
    if ('driver' in b && String(b.driver || '') !== String(t.driver || '')) { t.driver = String(b.driver || ''); fields0.push('رقم السائق'); }
    if ('presence' in b && (b.presence === 'مندوب' || b.presence === 'فندق') && b.presence !== t.presence) { t.presence = b.presence; fields0.push('التواجد'); }
    if ('presenceTime' in b && t.presence !== 'فندق') {
      const pt = normTime(b.presenceTime);
      if (pt !== t.presenceTime) { t.presenceTime = pt; fields0.push('وقت التواجد'); }
    }
    if (t.presence === 'فندق') {
      const pt2 = normTime(t.time);
      if (t.presenceTime !== pt2) { t.presenceTime = pt2; if (fields0.indexOf('وقت التواجد') < 0) fields0.push('وقت التواجد'); }
    }
    if (t.presence === 'مندوب' && !normTime(t.presenceTime)) return json(res, 400, { error: 'وقت التواجد مطلوب' });
    if (fields0.length) {
      t.updatedAt = nowISO(); t.updatedBy = by;
      t.history = (t.history || []).concat([{ at: t.updatedAt, by: by, act: 'edit', fields: fields0 }]);
      await saveData();
    }
    return json(res, 200, { trip: stripMoney(t, user.role), changed: fields0 });
  }
  const before = Object.assign({}, t);
  const fields = [];
  const LABELS = { date: 'التاريخ', time: 'الوقت', returnTime: 'وقت العودة', type: 'اسم الرحلة', hotel: 'الفندق', zone: 'المنطقة', vehicle: 'نوع المركبة', legs: 'عدد الفردات', driverName: 'اسم السائق', driver: 'رقم السائق', price: 'السعر', pickup: 'فنادق التجميع', collectAmount: 'التحصيل', collectCurrency: 'عملة التحصيل', collectBy: 'من حصّل', presence: 'التواجد', presenceTime: 'وقت التواجد' };

  if (user.role === 'owner') {
    // owner may change the price only
    if ('price' in b) {
      const p = b.price === '' || b.price == null ? null : Number(b.price);
      if (p !== t.price) { t.price = p; fields.push('السعر'); }
    }
  } else {
    // ops may change everything except money
    if ('fromPlaces' in b) {
      const v = normPlaces(b.fromPlaces);
      if (JSON.stringify(v) !== JSON.stringify(t.fromPlaces || [])) { t.fromPlaces = v; fields.push('من'); }
    }
    if ('toPlaces' in b || 'toPlace' in b) {
      const list = normPlaces(('toPlaces' in b) ? b.toPlaces : (b.toPlace ? [b.toPlace] : []));
      if (JSON.stringify(list) !== JSON.stringify(t.toPlaces || [])) {
        t.toPlaces = list;
        t.toPlace = list[0] || null;            /* kept so older views keep working */
        fields.push('إلى');
      }
    }
    Object.keys(LABELS).forEach((k) => {
      if (k === 'price') return;
      if (!(k in b)) return;
      let v = b[k];
      if (k === 'legs') return;                 /* derived from the return time */
      if (k === 'time' || k === 'returnTime' || k === 'presenceTime') v = normTime(v);
      if (k === 'collectAmount') v = (v === '' || v == null) ? null : Number(v);
      if (k === 'collectCurrency') v = normCurrency(v);
      if (k === 'collectBy') v = String(v || '').trim();
      if (k === 'lat' || k === 'lon' || k === 'distKm') v = v == null ? null : Number(v);
      if (String(t[k] == null ? '' : t[k]) !== String(v == null ? '' : v)) { t[k] = v; fields.push(LABELS[k]); }
    });
    ['addr', 'lat', 'lon', 'distKm', 'zoneMode'].forEach((k) => { if (k in b) t[k] = b[k]; });
    /* أوفر داي keeps the location it resolved from «من / وإلى» (it is what the zone is computed from) */
    const newLegs = legsFor(t.type, t.returnTime);
    if (newLegs !== t.legs) { t.legs = newLegs; fields.push('عدد الفردات'); }
  }
  if (fields.length) {
    t.updatedAt = nowISO(); t.updatedBy = by;
    t.history = (t.history || []).concat([{ at: t.updatedAt, by: by, act: 'edit', fields }]);
  }
  /* «فندق» يتبع وقت الذهاب: أي تغيير في الوقت ينعكس على وقت التواجد */
  if (t.presence === 'فندق') {
    const pt = normTime(t.time);
    if (t.presenceTime !== pt) { t.presenceTime = pt; if (fields.indexOf('وقت التواجد') < 0) fields.push('وقت التواجد'); }
  }
  if (t.presence === 'مندوب' && !normTime(t.presenceTime)) return json(res, 400, { error: 'وقت التواجد مطلوب' });
  await saveData();
  json(res, 200, { trip: stripMoney(t, user.role), changed: fields });
};

api['POST /api/trips/:id/cancel'] = async (req, res, user, params) => {
  if (user.role !== 'ops') return json(res, 403, { error: 'الإلغاء للأوبريشن فقط' });
  const t = DATA.trips.find((x) => x.id === params.id);
  if (!t) return json(res, 404, { error: 'الرحلة غير موجودة' });
  const at = nowISO();
  const by = actorOf(user, req);
  t.status = 'cancelled'; t.cancelledAt = at; t.cancelledBy = by;
  t.updatedAt = at; t.updatedBy = by;
  t.history = (t.history || []).concat([{ at, by: by, act: 'cancel' }]);
  const alert = pushAlert('cancel', t, by);
  await saveData();
  notify(alert);
  json(res, 200, { trip: stripMoney(t, user.role) });
};

api['POST /api/trips/:id/restore'] = async (req, res, user, params) => {
  if (user.role !== 'ops') return json(res, 403, { error: 'الإرجاع للأوبريشن فقط' });
  const t = DATA.trips.find((x) => x.id === params.id);
  if (!t) return json(res, 404, { error: 'الرحلة غير موجودة' });
  const at = nowISO();
  const by = actorOf(user, req);
  t.status = 'active'; t.restoredAt = at; t.restoredBy = by;
  t.updatedAt = at; t.updatedBy = by;
  t.history = (t.history || []).concat([{ at, by: by, act: 'restore' }]);
  await saveData();
  json(res, 200, { trip: stripMoney(t, user.role) });
};

api['POST /api/trips/:id/depart'] = async (req, res, user, params) => {
  if (user.role !== 'ops') return json(res, 403, { error: 'تسجيل «انطلقت» للأوبريشن فقط' });
  const t = DATA.trips.find((x) => x.id === params.id);
  if (!t) return json(res, 404, { error: 'الرحلة غير موجودة' });
  const at = nowISO();
  const by = actorOf(user, req);
  t.departedAt = at; t.departedBy = by;
  t.updatedAt = at; t.updatedBy = by;
  t.history = (t.history || []).concat([{ at, by: by, act: 'depart' }]);
  const alert = pushAlert('depart', t, by);
  await saveData();
  notify(alert);
  json(res, 200, { trip: stripMoney(t, user.role) });
};

api['DELETE /api/trips/:id'] = async (req, res, user, params) => {
  /* nobody deletes a trip: a wrong entry is cancelled (stays visible, out of the totals) */
  return json(res, 403, { error: 'الحذف مقفل. تُلغى الرحلات وتبقى ظاهرة' });
};

function pushAlert(kind, trip, by) {
  const alert = {
    id: 'a' + Date.now().toString(36) + crypto.randomBytes(2).toString('hex'),
    at: nowISO(), kind, by,
    tripId: trip.id, hotel: trip.hotel, date: trip.date, time: trip.time, returnTime: trip.returnTime || '',
    type: trip.type, zone: trip.zone, vehicle: trip.vehicle, legs: trip.legs,
    driverName: trip.driverName, driver: trip.driver,
  };
  DATA.alerts.unshift(alert);
  DATA.alerts = DATA.alerts.slice(0, 200);
  return alert;
}

api['GET /api/alerts'] = async (req, res, user) => {
  if (!CAN_SEE_ALERTS[user.role]) return json(res, 403, { error: 'غير متاح لك' });
  json(res, 200, { alerts: DATA.alerts });
};

api['GET /api/accounts'] = async (req, res, user, params, query) => {
  if (!MONEY_VISIBLE[user.role]) return json(res, 403, { error: 'غير متاح لك' });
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
  const collected = active.filter((t) => t.collectAmount != null && Number(t.collectAmount) > 0);
  const byCurrency = {};
  const byCollector = {};
  for (const t of collected) {
    const cur = normCurrency(t.collectCurrency);
    const amt = Number(t.collectAmount) || 0;
    const c = (byCurrency[cur] = byCurrency[cur] || { currency: cur, total: 0, count: 0 });
    c.total += amt; c.count++;
    const who = String(t.collectBy || '').trim() || 'غير محدد';
    const row = (byCollector[who] = byCollector[who] || { name: who, count: 0, byCurrency: {} });
    row.count++;
    const rc = (row.byCurrency[cur] = row.byCurrency[cur] || { currency: cur, total: 0, count: 0 });
    rc.total += amt; rc.count++;
  }
  json(res, 200, {
    month, total,
    collections: {
      count: collected.length,
      byCurrency: Object.keys(byCurrency).map((k) => byCurrency[k]).sort((a, b) => b.total - a.total),
      byCollector: Object.keys(byCollector).map((k) => ({ name: byCollector[k].name, count: byCollector[k].count, byCurrency: Object.keys(byCollector[k].byCurrency).map((c) => byCollector[k].byCurrency[c]).sort((a, b) => b.total - a.total) })).sort((a, b) => b.count - a.count),
    },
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
  if (!MONEY_VISIBLE[user.role]) return json(res, 403, { error: 'غير متاح لك' });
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

api['GET /api/backup'] = async (req, res, user) => {
  /* her own copy: everything except the sign-in sessions (those can be re-created by signing in) */
  if (user.role !== 'owner') return json(res, 403, { error: 'غير متاح لك' });
  const copy = Object.assign({}, DATA);
  delete copy.sessions;
  delete copy.sessionSecret;
  const body = JSON.stringify({ app: 'a17-trips', format: 1, takenAt: nowISO(), doc: copy }, null, 1);
  const name = 'A17-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Disposition': 'attachment; filename="' + name + '"',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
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
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('غير موجود'); }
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
      if (key !== 'POST /api/login' && !user) return json(res, 401, { error: 'يجب تسجيل الدخول' });
      const query = Object.fromEntries(new URL(req.url, 'http://x').searchParams.entries());
      return await api[key](req, res, user, params, query);
    }
    serveStatic(req, res, pathname);
  } catch (e) {
    console.error(e);
    json(res, 500, { error: 'حدث خطأ في الخادم' });
  }
});

(async function main() {
  await db.init();
  DATA = await db.load();
  server.listen(PORT, () => console.log('A17 server on ' + PORT + (db.usingPostgres ? ' (postgres)' : ' (json file)')));
})();
