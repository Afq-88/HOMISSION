'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const cfg = require('./config');
const { verifyAudit, db, audit, getSettings, setSetting, getServices, setServices, DEFAULT_SETTINGS, newRefCode } = require('./db');
const S = require('./services');
const U = require('./util');
const R = require('./requests');
const P = require('./perms');
const PRES = require('./presence');
const PK = require('./passkeys');
const TEAM = require('./team');
const POP = require('./popups');
const TRN = require('./translate');
P.configure({ enabled: () => getSettings().perms_enabled !== false });
const REP = require('./reports');
const { runBackup, listBackups, FILE_RE } = require('./backup');
const T = require('./totp');
const N = require('./notify');
const SECRETS = require('./secrets');
const { HttpError } = U;

const COOKIE = 'tsid', COOKIE_HOST = '__Host-tsid';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };

// ---------- تحديد المعدل (في الذاكرة) ----------
const hits = new Map();
function rateLimit(key, max, windowMs) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter(t => now - t < windowMs);
  if (arr.length >= max) { hits.set(key, arr); return false; }
  arr.push(now); hits.set(key, arr); return true;
}
const rateFull = (key, max, windowMs) => { const now = Date.now(); return (hits.get(key) || []).filter(t => now - t < windowMs).length >= max; };
const rateHit = key => { const arr = hits.get(key) || []; arr.push(Date.now()); hits.set(key, arr); };
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 3600e3)) hits.delete(k); }, 600e3).unref();

const clientIp = req => (cfg.TRUST_PROXY && req.headers['x-forwarded-for'] ? String(req.headers['x-forwarded-for']).split(',')[0].trim() : req.socket.remoteAddress) || '?';
const secure = req => cfg.COOKIE_SECURE || (cfg.TRUST_PROXY && req.headers['x-forwarded-proto'] === 'https');

// ---------- مساعدات HTTP ----------
function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Cache-Control': 'no-store', ...headers });
  res.end(body);
}
const sendJson = (res, status, obj, headers) => send(res, status, JSON.stringify(obj), { 'Content-Type': 'application/json; charset=utf-8', ...headers });
function readBody(req, limit = 200 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', c => { size += c.length; if (size > limit) { reject(new HttpError(413, 'الطلب كبير جدًا')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => {
      if (!size) return resolve({});
      try { const j = JSON.parse(Buffer.concat(chunks).toString('utf8')); resolve(j && typeof j === 'object' ? j : {}); } catch { reject(new HttpError(400, 'صيغة البيانات غير صحيحة')); }
    });
    req.on('error', reject);
  });
}
const readToken = req => { const c = parseCookies(req); return c[COOKIE_HOST] || c[COOKIE]; };
function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) { const i = part.indexOf('='); if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); }
  return out;
}
function setCookie(req, res, val, maxAgeSec) {
  const parts = [`${secure(req) ? COOKIE_HOST : COOKIE}=${val}`, 'Path=/', 'HttpOnly', 'SameSite=Strict', `Max-Age=${maxAgeSec}`];
  if (secure(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
};

// تنبيه الجوال بطلب جديد (بلا بيانات شخصية)، ولا يُرسل للتجريبي ولا للتكرار بنفس مفتاح الإرسال
function announce(result, isTest) {
  if (result.replay || isTest) return;
  try {
    const svc = R.serviceById(result.row.service), d = result.row.dept_id ? db.prepare('SELECT name FROM departments WHERE id=?').get(result.row.dept_id) : null;
    N.notifyNewRequest(result.row, svc ? svc.label : result.row.service, d && d.name, result.settings);
  } catch { /* التنبيه لا يعطّل الحفظ */ }
}

// ---------- المصادقة ----------
function sessionUser(req) {
  const t = readToken(req);
  if (!t) return null;
  const h = U.sha256(t);
  const row = db.prepare(`SELECT u.*, s.expires_at, s.reauth_until, s.token_hash AS sth FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=?`).get(h);
  if (!row || !row.active || row.expires_at < new Date().toISOString()) { if (row) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(h); return null; }
  PRES.touchSession(h, req);
  return row; // مدة الجلسة مطلقة (SESSION_HOURS) ولا تتجدد بالنشاط
}
const needs2fa = u => !!getSettings().require_2fa && !u.totp_enabled;
const pkOn = () => getSettings().passkeys_enabled !== false;
const publicUser = u => ({ id: u.id, username: u.username, display_name: u.display_name, role: u.role, must_change: !!u.must_change, dept_id: u.dept_id || null, totp: !!u.totp_enabled, needs_2fa: needs2fa(u), perms: P.userPerms(u), passkeys: PK.countFor(u.id), passkeys_on: pkOn() });
// العامل الثاني: رمز TOTP (لا يُقبل مرتين) أو رمز استرداد يُستهلك
function checkSecondFactor(u, code) {
  const secret = SECRETS.open(u.totp_secret);
  if (secret) { const step = T.verify(secret, code, u.totp_last_step); if (step) { db.prepare('UPDATE users SET totp_last_step=? WHERE id=?').run(step, u.id); return true; } }
  const h = U.sha256(String(code).replace(/\s/g, '').toLowerCase()); const list = JSON.parse(u.recovery || '[]'); const i = list.indexOf(h);
  if (i >= 0) { list.splice(i, 1); db.prepare('UPDATE users SET recovery=? WHERE id=?').run(JSON.stringify(list), u.id); audit(u, 'recovery_code_used', { left: list.length }); return true; }
  return false;
}
function needReauth(c) {
  if (!c.user.reauth_until || c.user.reauth_until < new Date().toISOString()) throw new HttpError(403, 'يلزم تأكيد هويتك لهذا الإجراء الحساس', { reauth: true, totp: !!c.user.totp_enabled, passkey: pkOn() && PK.countFor(c.user.id) > 0 });
}
const DUMMY = U.hashPassword('dummy-password-1');

function login(req, res, body) {
  const username = U.clean(body.username, 40).toLowerCase(), password = typeof body.password === 'string' ? body.password : '';
  const ip = clientIp(req);
  // الحدّ على المحاولات الفاشلة فقط (الدخول الناجح لا يُحسب، فلا يُقفل موظفون يدخلون من جهاز مشترك)
  const LK = [['login:' + ip + ':' + username, 6], ['login:' + ip, 40], ['loginuser:' + username, 25]], failHit = () => LK.forEach(([k]) => rateHit(k));
  if (LK.some(([k, m]) => rateFull(k, m, 15 * 60e3))) throw new HttpError(429, 'محاولات كثيرة. انتظر ١٥ دقيقة ثم حاول مجددًا.');
  const u = db.prepare('SELECT * FROM users WHERE username=?').get(username);
  const ok = U.verifyPassword(password, u ? u.pass_hash : DUMMY);
  if (!u || !ok || !u.active) { failHit(); audit('محاولة دخول', 'login_failed', { username, ip }); throw new HttpError(401, 'اسم المستخدم أو كلمة المرور غير صحيحة'); }
  if (u.totp_enabled) {
    const code = U.clean(body.code, 24);
    if (!code) throw new HttpError(401, 'أدخل رمز التحقق من تطبيق المصادقة', { need_code: true });
    if (!checkSecondFactor(u, code)) { failHit(); audit('محاولة دخول', 'login_failed_2fa', { username, ip }); throw new HttpError(401, 'رمز التحقق غير صحيح أو مستخدم', { need_code: true }); }
  }
  return startSession(req, res, u, null);
}
function startSession(req, res, u, how) {
  const t = U.token(); const now = new Date();
  // الدخول بالبصمة يُعدّ تأكيدًا قويًا للهوية، فيُمنح نافذة تأكيد ٥ دقائق مباشرة
  db.prepare('INSERT INTO sessions(token_hash,user_id,created_at,expires_at,reauth_until) VALUES(?,?,?,?,?)').run(U.sha256(t), u.id, now.toISOString(), new Date(now.getTime() + cfg.SESSION_HOURS * 3600e3).toISOString(), how === 'passkey' ? new Date(now.getTime() + 5 * 60e3).toISOString() : null);
  db.prepare('UPDATE users SET last_login=? WHERE id=?').run(now.toISOString(), u.id);
  db.prepare('UPDATE sessions SET last_seen=?, ua=? WHERE token_hash=?').run(now.toISOString(), PRES.deviceOf(req.headers['user-agent']), U.sha256(t));
  setCookie(req, res, t, cfg.SESSION_HOURS * 3600);
  audit(u, 'login', how ? { via: how } : null);
  return publicUser(u);
}

// ---------- الإعدادات ----------
const SETTING_RULES = {
  event_name: ['str', 100], ref_prefix: ['code', 12], event_code: ['code', 12], event_start: ['date'], event_end: ['date'], accepting: ['bool'], route_enabled: ['bool'], perms_enabled: ['bool'], passkeys_enabled: ['bool'], auto_assign: ['bool'],
  closed_message: ['str', 300], public_base_url: ['url'], official_channel_text: ['str', 300], official_channel_url: ['str', 300], emergency_number: ['str', 30],
  response_promise: ['str', 300], whatsapp_link_enabled: ['bool'], retention_archive_days: ['int', 1, 3650], retention_delete_days: ['int', 1, 3650], retention_anonymize_days: ['int', 1, 3650], require_2fa: ['bool'],
  kiosk_idle_seconds: ['int', 30, 900], kiosk_warn_seconds: ['int', 10, 120], rate_limit_per_10min: ['int', 5, 2000], followup_template: ['str', 1500], privacy_text: ['str', 800],
};
function sanitizeSettings(input) {
  const out = {}, errors = {};
  for (const [k, rule] of Object.entries(SETTING_RULES)) {
    if (!(k in input)) continue;
    const v = input[k];
    switch (rule[0]) {
      case 'str': out[k] = typeof v === 'string' ? v.trim().slice(0, rule[1]) : ''; break;
      case 'code': if (typeof v === 'string' && /^[A-Za-z0-9]{2,12}$/.test(v.trim())) out[k] = v.trim().toUpperCase(); else errors[k] = 'أحرف إنجليزية وأرقام فقط (٢–١٢)'; break;
      case 'date': if (U.isDate(U.clean(v, 10))) out[k] = U.clean(v, 10); else errors[k] = 'تاريخ غير صحيح'; break;
      case 'bool': out[k] = v === true || v === 'true' || v === 1; break;
      case 'int': { const n = parseInt(U.normDigits(v), 10); if (Number.isFinite(n) && n >= rule[1] && n <= rule[2]) out[k] = n; else errors[k] = `رقم بين ${rule[1]} و${rule[2]}`; break; }
      case 'url': { const s = typeof v === 'string' ? v.trim().replace(/\/+$/, '') : ''; if (!s || /^https?:\/\/[^\s]+$/.test(s)) out[k] = s; else errors[k] = 'رابط غير صحيح'; break; }
    }
  }
  if (Object.keys(errors).length) throw new HttpError(422, 'تحقق من الإعدادات', { fields: errors });
  return out;
}

function publicConfig() {
  const s = getSettings();
  const services = getServices().filter(x => x.active !== false).map(x => ({ ...x, fields: x.fields.filter(f => f.active !== false).map(f => (f.options ? { ...f, options: f.options.filter(op => op.active !== false) } : f)) }));
  return {
    event: { name: s.event_name, start: s.event_start, end: s.event_end, accepting: s.accepting, closed_message: s.closed_message },
    popups: POP.activeFor('visitors'), notice: activeNotice(s.notice_visitors), route_enabled: s.route_enabled !== false, base_url: s.public_base_url || '', privacy_text: s.privacy_text, emergency_number: s.emergency_number, kiosk: { idle: s.kiosk_idle_seconds, warn: s.kiosk_warn_seconds },
    services, countries: U.COUNTRIES.map(c => ({ cc: c.cc, name: c.name, iso: c.iso, len: c.len, first: c.first.source })), party: S.PARTY, channels: S.allowedChannels(S.commonConfig()), pref_times: S.PREF_TIMES, common: S.commonConfig(),
    unknown_label: S.UNKNOWN_LABEL, unknown: S.UNKNOWN,
    logo: fs.existsSync(path.join(cfg.PUBLIC_DIR, 'brand', 'logo.png')) ? '/brand/logo.png' : null,
  };
}

// ---------- المسارات ----------
const routes = [];
const route = (method, pattern, opts, fn) => routes.push({ method, re: new RegExp('^' + pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), opts, fn });
const needAdmin = { auth: 'admin' }, needUser = { auth: 'user' }, need = k => ({ auth: 'user', perm: k });

route('GET', '/healthz', {}, (c) => { db.prepare('SELECT 1').get(); return { ok: true }; });
const cfgCache = { at: 0, body: null, etag: null, br: null, gz: null };
route('GET', '/api/public/config', {}, c => { // الإعدادات العامة (بلا أسرار): تُخزَّن ثانيتين وتُضغط
  const now = Date.now(); if (!cfgCache.body || now - cfgCache.at > 2000) { const body = Buffer.from(JSON.stringify(publicConfig()), 'utf8'); Object.assign(cfgCache, { at: now, body, etag: '"' + require('crypto').createHash('sha1').update(body).digest('base64url').slice(0, 20) + '"', br: zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }), gz: zlib.gzipSync(body) }); }
  const enc = pickEncoding(c.req), h = { 'Content-Type': 'application/json; charset=utf-8', ETag: cfgCache.etag, Vary: 'Accept-Encoding' };
  if (c.req.headers['if-none-match'] === cfgCache.etag) return { raw: '', type: h['Content-Type'], status304: true, headers: { ETag: cfgCache.etag, 'Cache-Control': 'no-cache' } };
  if (enc) h['Content-Encoding'] = enc === 'br' ? 'br' : 'gzip'; h['Cache-Control'] = 'no-cache';
  return { raw: enc === 'br' ? cfgCache.br : enc === 'gz' ? cfgCache.gz : cfgCache.body, type: h['Content-Type'], headers: h };
});

route('POST', '/api/public/requests', {}, (c) => {
  const s = getSettings();
  if (!s.accepting) throw new HttpError(403, s.closed_message || 'استقبال الطلبات متوقف حاليًا');
  if (c.body.website) throw new HttpError(400, 'طلب غير صالح');
  const sharedIp = cfg.TRUST_PROXY && !c.req.headers['x-forwarded-for']; // وسيط لا يمرر عنوان الزائر: الكل يبدو من عنوان واحد
  if (!rateLimit('submit:' + clientIp(c.req), s.rate_limit_per_10min * (sharedIp ? 8 : 1), 600e3)) throw new HttpError(429, 'عدد المحاولات كبير. انتظر قليلًا ثم أعد المحاولة.');
  const key = String(c.req.headers['idempotency-key'] || '').trim();
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(key)) throw new HttpError(400, 'مفتاح الإرسال مفقود');
  let source = S.PUBLIC_SOURCES.includes(c.body.source) ? c.body.source : 'web';
  let tag = U.clean(c.body.tag, 30); if (!/^[A-Za-z0-9_-]{1,30}$/.test(tag)) tag = null;
  let assignTo = null;
  const repCode = U.clean(c.body.rep, 20).toLowerCase();
  if (repCode) { const u = db.prepare('SELECT id FROM users WHERE ref_code=? AND active=1').get(repCode); if (u) { assignTo = u.id; source = 'rep'; } }
  const r = R.createRequest(c.body, { source, idemKey: key, tag, assignTo, autoAssign: getSettings().auto_assign ? TEAM.pickAssignee : null });
  announce(r, false);
  c.status = r.replay ? 200 : 201;
  return { ok: true, replay: r.replay, receipt: R.receiptFor(r.row, r.settings) };
});

// ----- الجهاز اللوحي: نبض + أوامر التحكم عن بعد (لا تحمل أي بيانات عملاء) -----
route('POST', '/api/public/kiosk/ping', {}, c => {
  const id = String(c.body.device || '');
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(id)) throw new HttpError(400, 'معرّف الجهاز غير صالح');
  if (!rateLimit('ping:' + clientIp(c.req), 240, 60e3)) throw new HttpError(429, 'كثير');
  const now = new Date().toISOString(), screen = U.clean(c.body.screen, 20);
  let d = db.prepare('SELECT * FROM kiosk_devices WHERE id=?').get(id);
  if (!d) {
    if (db.prepare('SELECT COUNT(*) n FROM kiosk_devices').get().n >= 100) throw new HttpError(429, 'عدد الأجهزة كبير');
    db.prepare('INSERT INTO kiosk_devices(id,name,first_seen,last_seen,screen) VALUES(?,?,?,?,?)').run(id, 'جهاز ' + id.slice(0, 4).toUpperCase(), now, now, screen);
    d = db.prepare('SELECT * FROM kiosk_devices WHERE id=?').get(id);
  } else db.prepare('UPDATE kiosk_devices SET last_seen=?, screen=?, pending=? WHERE id=?').run(now, screen, '[]', id);
  const s = getSettings();
  return { commands: JSON.parse(d.pending || '[]'), paused: !!d.paused, pause_msg: d.pause_msg || '', banner: d.banner || '', accepting: s.accepting, name: d.name };
});

route('POST', '/api/auth/login', {}, c => ({ user: login(c.req, c.res, c.body) }));
route('POST', '/api/auth/logout', {}, c => {
  const t = readToken(c.req); if (t) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(U.sha256(t));
  setCookie(c.req, c.res, '', 0); return { ok: true };
});
route('GET', '/api/auth/me', {}, c => ({ user: c.user ? publicUser(c.user) : null }));
route('POST', '/api/auth/totp/setup', { auth: 'user', allowSetup: true }, c => {
  if (c.user.totp_enabled) throw new HttpError(409, 'المصادقة الثنائية مفعّلة مسبقًا');
  const secret = T.newSecret();
  db.prepare('UPDATE users SET totp_secret=?, totp_last_step=0 WHERE id=?').run(SECRETS.seal(secret), c.user.id);
  return { secret, uri: T.uri(c.user.username, secret) };
});
route('POST', '/api/auth/totp/enable', { auth: 'user', allowSetup: true }, c => {
  if (c.user.totp_enabled) throw new HttpError(409, 'المصادقة الثنائية مفعّلة مسبقًا');
  if (!rateLimit('totpen:' + c.user.id, 10, 15 * 60e3)) throw new HttpError(429, 'محاولات كثيرة');
  const secret = SECRETS.open(c.user.totp_secret); if (!secret) throw new HttpError(409, 'ابدأ الإعداد أولًا');
  const step = T.verify(secret, c.body.code, 0); if (!step) throw new HttpError(422, 'الرمز غير صحيح. تأكد من ساعة الجوال وأعد المحاولة.');
  const codes = T.recoveryCodes();
  db.prepare('UPDATE users SET totp_enabled=1, totp_last_step=?, recovery=? WHERE id=?').run(step, JSON.stringify(codes.map(x => U.sha256(x))), c.user.id);
  audit(c.user, 'totp_enabled', null); return { recovery: codes };
});
route('POST', '/api/auth/reauth', needUser, c => {
  if (!rateLimit('reauth:' + c.user.id, 8, 15 * 60e3)) throw new HttpError(429, 'محاولات كثيرة. انتظر قليلًا.');
  if (!U.verifyPassword(String(c.body.password || ''), c.user.pass_hash)) { audit(c.user, 'reauth_failed', null); throw new HttpError(401, 'كلمة المرور غير صحيحة'); }
  if (c.user.totp_enabled && !checkSecondFactor(c.user, U.clean(c.body.code, 24))) { audit(c.user, 'reauth_failed_2fa', null); throw new HttpError(401, 'رمز التحقق غير صحيح', { need_code: true }); }
  db.prepare('UPDATE sessions SET reauth_until=? WHERE token_hash=?').run(new Date(Date.now() + 5 * 60e3).toISOString(), c.user.sth);
  return { ok: true, valid_minutes: 5 };
});
// ----- البصمة (مفاتيح المرور) -----
const pkGuard = () => { if (!pkOn()) throw new HttpError(403, 'الدخول بالبصمة معطّل من الإدارة'); };
const pkErr = e => { throw e instanceof HttpError ? e : new HttpError(400, e.message || 'تعذّر التحقق'); };
route('GET', '/api/auth/passkeys', needUser, c => ({ items: PK.listFor(c.user.id), enabled: pkOn() }));
route('POST', '/api/auth/passkey/register/options', needUser, c => { pkGuard(); needReauth(c); try { return PK.registerOptions(c.req, c.user); } catch (e) { pkErr(e); } });
route('POST', '/api/auth/passkey/register', needUser, c => {
  pkGuard(); needReauth(c); let r; try { r = PK.register(c.req, c.user, c.body || {}); } catch (e) { audit(c.user, 'passkey_register_failed', { err: String(e.message).slice(0, 80) }); pkErr(e); }
  audit(c.user, 'passkey_added', { name: r.name }); return { ok: true, ...r, count: PK.countFor(c.user.id) };
});
route('PATCH', '/api/auth/passkeys/:id', needUser, c => { if (!PK.rename(c.user.id, c.params.id, c.body.name)) throw new HttpError(404, 'غير موجود'); return { ok: true }; });
route('DELETE', '/api/auth/passkeys/:id', needUser, c => { needReauth(c); if (!PK.remove(c.user.id, c.params.id)) throw new HttpError(404, 'غير موجود'); audit(c.user, 'passkey_removed', null); return { ok: true, count: PK.countFor(c.user.id) }; });
route('POST', '/api/auth/passkey/reauth/options', needUser, c => { pkGuard(); try { return PK.getOptions(c.req, c.user, 'reauth'); } catch (e) { pkErr(e); } });
route('POST', '/api/auth/passkey/reauth', needUser, c => {
  pkGuard(); if (!rateLimit('pkre:' + c.user.id, 20, 15 * 60e3)) throw new HttpError(429, 'محاولات كثيرة. انتظر قليلًا.');
  try { PK.verifyAssertion(c.req, c.body || {}, 'reauth', c.user); } catch (e) { audit(c.user, 'reauth_failed_passkey', null); throw new HttpError(401, e.message || 'تعذّر التحقق'); }
  db.prepare('UPDATE sessions SET reauth_until=? WHERE token_hash=?').run(new Date(Date.now() + 5 * 60e3).toISOString(), c.user.sth);
  return { ok: true, valid_minutes: 5 };
});
route('POST', '/api/auth/passkey/login/options', {}, c => { pkGuard(); if (!rateLimit('pklo:' + clientIp(c.req), 30, 5 * 60e3)) throw new HttpError(429, 'محاولات كثيرة'); try { return PK.getOptions(c.req, null, 'login'); } catch (e) { pkErr(e); } });
route('POST', '/api/auth/passkey/login', {}, c => {
  pkGuard(); const ip = clientIp(c.req); if (rateFull('pkl:' + ip, 15, 15 * 60e3)) throw new HttpError(429, 'محاولات كثيرة. انتظر ١٥ دقيقة.');
  let pk; try { pk = PK.verifyAssertion(c.req, c.body || {}, 'login', null); } catch (e) { rateHit('pkl:' + ip); audit('محاولة دخول', 'login_failed_passkey', { ip }); throw new HttpError(401, e.message || 'تعذّر التحقق'); }
  const u = db.prepare('SELECT * FROM users WHERE id=?').get(pk.user_id); if (!u || !u.active) throw new HttpError(403, 'الحساب معطّل');
  return { user: startSession(c.req, c.res, u, 'passkey') };
});
route('POST', '/api/auth/password', { auth: 'user', allowSetup: true }, c => {
  const { current, next } = c.body;
  if (!U.verifyPassword(String(current || ''), c.user.pass_hash)) throw new HttpError(401, 'كلمة المرور الحالية غير صحيحة');
  const prob = U.passwordProblem(next); if (prob) throw new HttpError(422, prob);
  if (next === current) throw new HttpError(422, 'اختر كلمة مرور مختلفة عن الحالية');
  db.prepare('UPDATE users SET pass_hash=?, must_change=0 WHERE id=?').run(U.hashPassword(next), c.user.id);
  const keep = U.sha256(readToken(c.req) || '');
  db.prepare('DELETE FROM sessions WHERE user_id=? AND token_hash!=?').run(c.user.id, keep);
  audit(c.user, 'password_change', null); return { ok: true };
});

// ----- الموظف -----
route('GET', '/api/staff/config', needUser, c => {
  const s = getSettings();
  const users = P.can(c.user, 'requests.assign') ? db.prepare('SELECT id, display_name, role, dept_id FROM users WHERE active=1 ORDER BY display_name').all() : [{ id: c.user.id, display_name: c.user.display_name, role: c.user.role, dept_id: c.user.dept_id || null }];
  return { ...publicConfig(), departments: db.prepare('SELECT id,name,color,icon,active FROM departments ORDER BY sort,id').all(), all_services: getServices(), statuses: S.STATUSES, outcomes: S.OUTCOMES, note_required: S.NOTE_REQUIRED_OUTCOMES, sources: S.SOURCES, users,
    settings: { event_code: s.event_code, whatsapp_link_enabled: s.whatsapp_link_enabled, public_base_url: s.public_base_url }, me: publicUser(c.user) };
});
route('GET', '/api/staff/stats', needUser, c => R.statsFor(c.user));
route('GET', '/api/staff/live', needUser, c => {
  const out = R.liveFeed(c.user, c.query.since === undefined ? -1 : parseInt(c.query.since, 10));
  out.notice = activeNotice(getSettings().notice_staff);
  if (P.can(c.user, 'kiosks.manage')) { const cut = new Date(Date.now() - 25e3).toISOString(); const k = db.prepare('SELECT COUNT(*) total, SUM(last_seen>?) online FROM kiosk_devices').get(cut); out.kiosks = { total: k.total, online: k.online || 0 }; }
  return out;
});
route('GET', '/api/staff/requests', needUser, c => R.listRequests(c.query, c.user));
route('POST', '/api/staff/requests', need('requests.create'), c => {
  const key = String(c.req.headers['idempotency-key'] || '').trim();
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(key)) throw new HttpError(400, 'مفتاح الإرسال مفقود');
  const body = { ...c.body, assisted_by: c.user.display_name };
  const r = R.createRequest(body, { source: 'staff', createdBy: c.user.id, idemKey: key, isTest: !!c.body.is_test, actor: c.user });
  announce(r, !!c.body.is_test);
  c.status = r.replay ? 200 : 201;
  return { ok: true, replay: r.replay, id: r.row.id, receipt: R.receiptFor(r.row, r.settings) };
});
route('GET', '/api/staff/requests/:id', needUser, c => R.getRequest(+c.params.id, c.user));
route('PATCH', '/api/staff/requests/:id', need('requests.edit'), c => R.updateRequest(+c.params.id, c.body, c.user));
route('POST', '/api/staff/requests/:id/contacts', need('requests.edit'), c => R.addContact(+c.params.id, c.body, c.user));
route('GET', '/api/staff/requests/:id/message', need('requests.edit'), c => { const t = c.query.t ? TEAM.getTemplate(+c.query.t) : null; if (c.query.t && !t) throw new HttpError(404, 'الرد غير موجود'); return R.followupMessage(+c.params.id, c.user, t && t.body); });
// ----- الفريق: المناوبات والتسليم والأداء والردود الجاهزة -----
const teamErr = e => { throw e.status ? new HttpError(e.status, e.message) : e; };
route('GET', '/api/staff/shift', need('shifts.use'), c => ({ current: TEAM.openShift(c.user.id) || null, on_duty: TEAM.onDuty(), handover: TEAM.handovers(), auto_assign: !!getSettings().auto_assign }));
route('POST', '/api/staff/shift/start', need('shifts.use'), c => { const sh = TEAM.startShift(c.user, c.body.station); audit(c.user, 'shift_start', { station: sh.station }); return { current: sh }; });
route('POST', '/api/staff/shift/end', need('shifts.use'), c => { const sh = TEAM.endShift(c.user, c.body.note); if (!sh) throw new HttpError(409, 'لا توجد مناوبة مفتوحة'); audit(c.user, 'shift_end', { minutes: Math.round((new Date(sh.ended_at) - new Date(sh.started_at)) / 60e3), note: !!sh.note }); return { ended: sh }; });
route('GET', '/api/admin/shifts', need('shifts.manage'), c => TEAM.shiftsReport(c.query.day));
route('GET', '/api/admin/team', need('team.view'), () => TEAM.teamStats());
route('GET', '/api/staff/templates', need('requests.edit'), () => ({ items: TEAM.listTemplates(false) }));
route('GET', '/api/admin/templates', need('templates.manage'), () => ({ items: TEAM.listTemplates(true) }));
route('POST', '/api/admin/templates', need('templates.manage'), c => { let id; try { id = TEAM.saveTemplate(c.user, null, c.body || {}); } catch (e) { teamErr(e); } audit(c.user, 'template_save', { id }); return { id }; });
route('PUT', '/api/admin/templates/:id', need('templates.manage'), c => { try { TEAM.saveTemplate(c.user, +c.params.id, c.body || {}); } catch (e) { teamErr(e); } audit(c.user, 'template_save', { id: +c.params.id }); return { ok: true }; });
route('DELETE', '/api/admin/templates/:id', need('templates.manage'), c => { if (!TEAM.deleteTemplate(+c.params.id)) throw new HttpError(404, 'غير موجود'); audit(c.user, 'template_delete', { id: +c.params.id }); return { ok: true }; });

// ----- المدير -----
route('GET', '/api/admin/perms', need('users.manage'), () => ({ catalog: P.CATALOG, presets: P.PRESETS, default_staff: P.DEFAULT_STAFF }));
route('GET', '/api/admin/reps', need('kiosks.manage'), () => ({ users: db.prepare('SELECT id,username,display_name,role,ref_code,active FROM users WHERE active=1 ORDER BY id').all() }));
route('GET', '/api/admin/users', need('users.manage'), c => ({ users: db.prepare('SELECT id,username,display_name,role,active,must_change,created_at,last_login,dept_id,ref_code,totp_enabled,perms,(SELECT COUNT(*) FROM passkeys p WHERE p.user_id=users.id) passkeys FROM users ORDER BY id').all()
  .map(u => ({ ...u, perms: undefined, eff: P.userPerms(u), custom_perms: u.perms ? true : false, locked: u.role === 'admin' && c.user.role !== 'admin' })) }));
// لا يمنح المستخدم غيرَه صلاحية لا يملكها (إلا المدير)
function checkGrant(actor, perms) {
  if (actor.role === 'admin') return;
  const have = new Set(P.userPerms(actor)), bad = perms.filter(k => !have.has(k));
  if (bad.length) throw new HttpError(403, 'لا يمكنك منح صلاحيات لا تملكها: ' + bad.map(k => (P.CATALOG.find(x => x.k === k) || {}).l || k).join('، '));
}
route('POST', '/api/admin/users', need('users.manage'), c => {
  needReauth(c);
  const username = U.clean(c.body.username, 32).toLowerCase(), display = U.clean(c.body.display_name, 80), role = c.body.role === 'admin' ? 'admin' : 'staff';
  if (role === 'admin' && c.user.role !== 'admin') throw new HttpError(403, 'إنشاء مدير نظام للمدير فقط');
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) throw new HttpError(422, 'اسم المستخدم: ٣–٣٢ حرفًا إنجليزيًا أو أرقامًا (. _ -)');
  if (display.length < 2) throw new HttpError(422, 'أدخل اسم العرض');
  if (db.prepare('SELECT 1 FROM users WHERE username=?').get(username)) throw new HttpError(409, 'اسم المستخدم مستخدم مسبقًا');
  const perms = role === 'staff' && Array.isArray(c.body.perms) ? P.sanitize(c.body.perms) : null; if (perms) checkGrant(c.user, perms);
  const dept = c.body.dept_id ? +c.body.dept_id : null; if (dept && !db.prepare('SELECT 1 FROM departments WHERE id=?').get(dept)) throw new HttpError(422, 'الإدارة غير موجودة');
  const pw = U.strongPassword();
  const info = db.prepare('INSERT INTO users(username,display_name,role,pass_hash,must_change,created_at,perms,dept_id) VALUES(?,?,?,?,1,?,?,?)').run(username, display, role, U.hashPassword(pw), new Date().toISOString(), perms ? JSON.stringify(perms) : null, dept);
  audit(c.user, 'user_create', { username, role, perms });
  c.status = 201; return { id: info.lastInsertRowid, username, temp_password: pw, note: 'تُعرض كلمة المرور المؤقتة مرة واحدة فقط، وسيُطلب تغييرها عند أول دخول.' };
});
route('PATCH', '/api/admin/users/:id', need('users.manage'), c => {
  if ('role' in c.body || 'active' in c.body || 'perms' in c.body) needReauth(c);
  const id = +c.params.id, u = db.prepare('SELECT * FROM users WHERE id=?').get(id);
  if (!u) throw new HttpError(404, 'المستخدم غير موجود');
  if (u.role === 'admin' && c.user.role !== 'admin') throw new HttpError(403, 'لا يمكنك تعديل حساب مدير النظام');
  const set = {};
  if (typeof c.body.display_name === 'string' && U.clean(c.body.display_name, 80).length >= 2) set.display_name = U.clean(c.body.display_name, 80);
  if (c.body.role && ['admin', 'staff'].includes(c.body.role)) { if (c.user.role !== 'admin' && c.body.role !== u.role) throw new HttpError(403, 'تغيير نوع الحساب للمدير فقط'); set.role = c.body.role; }
  if ('active' in c.body) set.active = c.body.active ? 1 : 0;
  if ('perms' in c.body) {
    if (id === c.user.id) throw new HttpError(409, 'لا يمكنك تعديل صلاحياتك بنفسك');
    if (c.body.perms === null) set.perms = null; else { const list = P.sanitize(c.body.perms); checkGrant(c.user, list); set.perms = JSON.stringify(list); }
  }
  if ('dept_id' in c.body) {
    const dv = c.body.dept_id === null || c.body.dept_id === '' ? null : +c.body.dept_id;
    if (dv !== null && !db.prepare('SELECT 1 FROM departments WHERE id=?').get(dv)) throw new HttpError(422, 'الإدارة غير موجودة');
    set.dept_id = dv;
  }
  const admins = db.prepare("SELECT COUNT(*) n FROM users WHERE role='admin' AND active=1 AND id!=?").get(id).n;
  if (u.role === 'admin' && u.active && admins === 0 && ((set.role && set.role !== 'admin') || set.active === 0)) throw new HttpError(409, 'لا يمكن تعطيل أو تنزيل آخر مدير نشط');
  if (id === c.user.id && (set.active === 0 || (set.role && set.role !== 'admin'))) throw new HttpError(409, 'لا يمكنك تعطيل حسابك أو تغيير صلاحيتك بنفسك');
  if (!Object.keys(set).length) return { ok: true };
  db.prepare(`UPDATE users SET ${Object.keys(set).map(k => k + '=@' + k).join(',')} WHERE id=@id`).run({ ...set, id });
  if (set.active === 0 || set.role) db.prepare('DELETE FROM sessions WHERE user_id=?').run(id);
  audit(c.user, 'user_update', { id, ...set }); return { ok: true };
});
route('DELETE', '/api/admin/users/:id/passkeys', need('users.manage'), c => {
  needReauth(c); const id = +c.params.id, tu = db.prepare('SELECT role FROM users WHERE id=?').get(id); if (!tu) throw new HttpError(404, 'المستخدم غير موجود');
  if (tu.role === 'admin' && c.user.role !== 'admin') throw new HttpError(403, 'لا يمكنك تعديل حساب مدير النظام');
  const n = PK.removeAll(id); audit(c.user, 'passkeys_reset', { user_id: id, n }); return { ok: true, removed: n };
});
route('POST', '/api/admin/users/:id/reset-2fa', need('users.manage'), c => {
  needReauth(c); const id = +c.params.id, tu = db.prepare('SELECT role FROM users WHERE id=?').get(id); if (!tu) throw new HttpError(404, 'المستخدم غير موجود'); if (tu.role === 'admin' && c.user.role !== 'admin') throw new HttpError(403, 'لا يمكنك تعديل حساب مدير النظام');
  db.prepare("UPDATE users SET totp_secret=NULL, totp_enabled=0, totp_last_step=0, recovery='[]' WHERE id=?").run(id); db.prepare('DELETE FROM sessions WHERE user_id=?').run(id);
  audit(c.user, 'totp_reset', { id }); return { ok: true };
});
route('POST', '/api/admin/users/:id/reset', need('users.manage'), c => {
  needReauth(c);
  const id = +c.params.id, tu = db.prepare('SELECT role FROM users WHERE id=?').get(id); if (!tu) throw new HttpError(404, 'المستخدم غير موجود'); if (tu.role === 'admin' && c.user.role !== 'admin') throw new HttpError(403, 'لا يمكنك تعديل حساب مدير النظام');
  const pw = U.strongPassword();
  db.prepare('UPDATE users SET pass_hash=?, must_change=1 WHERE id=?').run(U.hashPassword(pw), id);
  db.prepare('DELETE FROM sessions WHERE user_id=?').run(id);
  audit(c.user, 'user_reset_password', { id }); return { temp_password: pw };
});
route('POST', '/api/admin/users/:id/refcode', need('kiosks.manage'), c => {
  const id = +c.params.id; if (!db.prepare('SELECT 1 FROM users WHERE id=?').get(id)) throw new HttpError(404, 'المستخدم غير موجود');
  const code = newRefCode(); db.prepare('UPDATE users SET ref_code=? WHERE id=?').run(code, id); audit(c.user, 'refcode_regen', { id }); return { ref_code: code };
});
// ----- الإدارات -----
// أيقونة: رمز تعبيري واحد أو اثنان فقط (بلا وسوم أو نص)
const cleanIcon = v => { const t = U.clean(String(v == null ? '' : v), 16); if (!t || /[<>&"'`\\]/.test(t) || /[A-Za-z0-9\u0600-\u06FF]/.test(t)) return null; return [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(t)].slice(0, 2).map(x => x.segment).join('') || null; };
route('GET', '/api/admin/departments', need('departments.manage'), () => ({ departments: db.prepare(`SELECT d.*, (SELECT COUNT(*) FROM requests r WHERE r.dept_id=d.id) requests FROM departments d ORDER BY sort,id`).all() }));
route('POST', '/api/admin/departments', need('departments.manage'), c => {
  const name = U.clean(c.body.name, 60), color = /^#[0-9a-fA-F]{6}$/.test(c.body.color || '') ? c.body.color : '#2e2c78', icon = cleanIcon(c.body.icon);
  if (name.length < 2) throw new HttpError(422, 'أدخل اسم الإدارة');
  if (db.prepare('SELECT 1 FROM departments WHERE name=?').get(name)) throw new HttpError(409, 'الاسم مستخدم');
  const max = db.prepare('SELECT COALESCE(MAX(sort),0)+1 n FROM departments').get().n;
  const info = db.prepare('INSERT INTO departments(name,color,icon,sort) VALUES(?,?,?,?)').run(name, color, icon, max);
  audit(c.user, 'dept_create', { name }); c.status = 201; return { id: info.lastInsertRowid };
});
route('PATCH', '/api/admin/departments/:id', need('departments.manage'), c => {
  const id = +c.params.id, d = db.prepare('SELECT * FROM departments WHERE id=?').get(id); if (!d) throw new HttpError(404, 'الإدارة غير موجودة');
  const set = {};
  if (typeof c.body.name === 'string' && U.clean(c.body.name, 60).length >= 2) set.name = U.clean(c.body.name, 60);
  if (/^#[0-9a-fA-F]{6}$/.test(c.body.color || '')) set.color = c.body.color;
  if ('icon' in c.body) set.icon = cleanIcon(c.body.icon);
  if ('active' in c.body) set.active = c.body.active ? 1 : 0;
  if (Number.isInteger(c.body.sort)) set.sort = c.body.sort;
  if (set.name && db.prepare('SELECT 1 FROM departments WHERE name=? AND id!=?').get(set.name, id)) throw new HttpError(409, 'الاسم مستخدم');
  if (!Object.keys(set).length) return { ok: true };
  db.prepare(`UPDATE departments SET ${Object.keys(set).map(k => k + '=@' + k).join(',')} WHERE id=@id`).run({ ...set, id });
  audit(c.user, 'dept_update', { id, ...set }); return { ok: true };
});
route('DELETE', '/api/admin/departments/:id', need('departments.manage'), c => {
  const id = +c.params.id;
  const used = db.prepare('SELECT (SELECT COUNT(*) FROM requests WHERE dept_id=@i)+(SELECT COUNT(*) FROM users WHERE dept_id=@i) n').get({ i: id }).n + getServices().filter(x => x.dept_id === id).length;
  if (used) throw new HttpError(409, 'الإدارة مرتبطة بطلبات أو خدمات أو مستخدمين؛ عطّلها بدل حذفها.');
  db.prepare('DELETE FROM departments WHERE id=?').run(id); audit(c.user, 'dept_delete', { id }); return { ok: true };
});
// ----- أجهزة الجناح والتحكم عن بعد -----
route('GET', '/api/admin/kiosks', need('kiosks.manage'), () => {
  const cut = Date.now() - 25e3;
  return { kiosks: db.prepare('SELECT * FROM kiosk_devices ORDER BY last_seen DESC').all().map(d => ({ ...d, pending: JSON.parse(d.pending || '[]'), online: new Date(d.last_seen).getTime() > cut,
    requests: db.prepare("SELECT COUNT(*) n FROM requests WHERE tag=? AND is_test=0").get(d.id).n })) };
});
route('POST', '/api/admin/kiosks/:id', need('kiosks.manage'), c => {
  const id = c.params.id, d = db.prepare('SELECT * FROM kiosk_devices WHERE id=?').get(id); if (!d) throw new HttpError(404, 'الجهاز غير موجود');
  const b = c.body, act = b.action;
  if (act === 'rename') { const n = U.clean(b.name, 40); if (n.length < 2) throw new HttpError(422, 'اسم قصير'); db.prepare('UPDATE kiosk_devices SET name=? WHERE id=?').run(n, id); }
  else if (act === 'pause') db.prepare('UPDATE kiosk_devices SET paused=1, pause_msg=? WHERE id=?').run(U.clean(b.message, 200) || 'الجهاز متوقف مؤقتًا، يرجى التوجه إلى موظف الجناح.', id);
  else if (act === 'resume') db.prepare('UPDATE kiosk_devices SET paused=0, pause_msg=NULL WHERE id=?').run(id);
  else if (act === 'banner') db.prepare('UPDATE kiosk_devices SET banner=? WHERE id=?').run(U.clean(b.message, 200) || null, id);
  else if (act === 'reset' || act === 'reload') { const p = JSON.parse(d.pending || '[]'); if (!p.includes(act)) p.push(act); db.prepare('UPDATE kiosk_devices SET pending=? WHERE id=?').run(JSON.stringify(p), id); }
  else if (act === 'forget') db.prepare('DELETE FROM kiosk_devices WHERE id=?').run(id);
  else throw new HttpError(422, 'أمر غير معروف');
  audit(c.user, 'kiosk_' + act, { id, name: d.name }); return { ok: true };
});
route('GET', '/api/admin/settings', need('settings.manage'), () => ({ settings: getSettings(), defaults_note: Object.keys(DEFAULT_SETTINGS) }));
route('PUT', '/api/admin/settings', need('settings.manage'), c => {
  needReauth(c);
  const clean = sanitizeSettings(c.body); const before = getSettings();
  for (const [k, v] of Object.entries(clean)) setSetting(k, v);
  audit(c.user, 'settings_update', Object.fromEntries(Object.keys(clean).filter(k => JSON.stringify(before[k]) !== JSON.stringify(clean[k])).map(k => [k, [before[k], clean[k]]])));
  cfgCache.at = 0; return { settings: getSettings() };
});
route('GET', '/api/admin/services', need('services.manage'), () => ({ services: getServices() }));
route('PUT', '/api/admin/services', need('services.manage'), c => {
  const cur = getServices(); let next;
  const usage = Object.fromEntries(db.prepare('SELECT service, COUNT(*) n FROM requests GROUP BY service').all().map(r => [r.service, r.n]));
  try { next = S.sanitizeServices(c.body.services, cur, usage); } catch (e) { throw new HttpError(422, e.message); }
  if (!next.some(s => s.active)) throw new HttpError(422, 'يجب إبقاء خدمة واحدة على الأقل مفعّلة');
  for (const sv of next) if (sv.dept_id && !db.prepare('SELECT 1 FROM departments WHERE id=?').get(sv.dept_id)) throw new HttpError(422, 'إدارة غير موجودة في الخدمة: ' + sv.label);
  setServices(next); cfgCache.at = 0; audit(c.user, 'services_update', null); return { services: next };
});
route('GET', '/api/admin/common-fields', need('services.manage'), () => ({ fields: S.commonConfig() }));
route('PUT', '/api/admin/common-fields', need('services.manage'), c => {
  let next; try { next = S.sanitizeCommon(c.body.fields); } catch (e) { throw new HttpError(422, e.message); }
  setSetting('common_fields', next); cfgCache.at = 0; audit(c.user, 'common_fields_update', next); return { fields: S.commonConfig() };
});
// ---------- الحضور ولوحة المؤشرات والإعلانات ----------
function activeNotice(n) { return n && n.on && n.text && (!n.until || n.until > new Date().toISOString()) ? { text: n.text, level: n.level || 'info', id: String(n.at || '').slice(0, 30) } : null; }
const noticeIn = (x, cur) => { // يتحقق من إعلان وارد
  const o = x && typeof x === 'object' ? x : {}, level = ['info', 'warn', 'urgent'].includes(o.level) ? o.level : 'info', text = U.clean(o.text, 240);
  let until = null; if (o.until) { const t = new Date(o.until); if (!isNaN(t) && t > new Date()) until = t.toISOString(); }
  return { on: !!o.on && !!text, text, level, until, by: cur.display_name, at: new Date().toISOString() };
};
const visitRate = new Map();
route('POST', '/api/public/ping', {}, c => { // نبض الزائر المجهول (رمز عشوائي مؤقت، بلا IP)
  const ip = clientIp(c.req), k = 'vp:' + ip; if (!rateLimit(k, 40, 60e3)) throw new HttpError(429, 'كثير');
  PRES.visitorPing({ id: c.body.id, screen: c.body.screen, lang: c.body.lang }, c.req); return { ok: true };
});
route('GET', '/api/admin/dashboard', need('dashboard.view'), c => {
  const today = U.kuwaitToday(), off = `+${cfg.TZ_OFFSET_HOURS} hours`, cnt = (w, p = []) => db.prepare(`SELECT COUNT(*) n FROM requests WHERE is_test=0 AND is_dup=0 AND archived=0 ${w}`).get(...p).n;
  const reqs = { today: cnt(`AND date(received_at,'${off}')=?`, [today]), week: cnt(`AND received_at >= datetime('now','-7 days')`), total: cnt(''), open: cnt(`AND status NOT IN ('completed','closed')`), unassigned: cnt(`AND assigned_to IS NULL AND status NOT IN ('completed','closed')`), overdue: cnt(`AND follow_up_date < ? AND status NOT IN ('completed','closed')`, [today]) };
  const days = db.prepare(`SELECT date(received_at,'${off}') d, COUNT(*) n FROM requests WHERE is_test=0 AND is_dup=0 AND received_at >= datetime('now','-7 days') GROUP BY d`).all();
  const weekByDay = Array.from({ length: 7 }, (_, i) => { const d = new Date(Date.now() + cfg.TZ_OFFSET_HOURS * 3600e3 - (6 - i) * 86400e3).toISOString().slice(0, 10); return { d, n: (days.find(x => x.d === d) || {}).n || 0 }; });
  const bk = (() => { try { return listBackups(); } catch { return []; } })();
  const kcut = new Date(Date.now() - 25e3).toISOString(), k = db.prepare('SELECT COUNT(*) total, SUM(last_seen>?) online FROM kiosk_devices').get(kcut);
  const s = getSettings(); let dbMB = 0; try { dbMB = fs.statSync(cfg.DB_PATH).size / 1048576; } catch { /* */ }
  const out = { now: new Date().toISOString(), requests: reqs, week: weekByDay, visitors: { ...PRES.visitorsNow(), ...PRES.visitorHours() }, kiosks: { total: k.total, online: k.online || 0 },
    server: { uptime: Math.round(process.uptime()), node: process.version, rss: Math.round(process.memoryUsage().rss / 1048576), db_mb: +dbMB.toFixed(1), backups: bk.length, last_backup: bk[0] ? bk[0].created_at : null, asset_v: assetVersion() },
    settings: { accepting: s.accepting, route_enabled: s.route_enabled !== false, perms_enabled: s.perms_enabled !== false, passkeys_enabled: s.passkeys_enabled !== false, auto_assign: !!s.auto_assign, require_2fa: !!s.require_2fa }, notices: P.can(c.user, 'announcements.manage') ? { staff: s.notice_staff, visitors: s.notice_visitors } : null };
  out.security = db.prepare('SELECT COUNT(*) users, SUM(totp_enabled) totp, SUM((SELECT COUNT(*) FROM passkeys p WHERE p.user_id=users.id) > 0) pk FROM users WHERE active=1').get();
  out.duty = TEAM.onDuty().map(x => ({ name: x.name, since: x.started_at, station: x.station }));
  if (c.user.role === 'admin') out.presence = PRES.staffPresence();
  return out;
});
route('POST', '/api/admin/sessions/:sid/kick', { auth: 'admin' }, c => {
  needReauth(c); const n = PRES.kickSession(c.params.sid); if (!n) throw new HttpError(404, 'الجلسة غير موجودة أو انتهت');
  audit(c.user, 'session_kick', { sid: c.params.sid }); return { ok: true };
});
// ----- الإعلانات المنبثقة (Pop-up) -----
const popErr = e => { throw e.status ? new HttpError(e.status, e.message) : e; };
route('GET', '/api/staff/popups', needUser, () => ({ items: POP.activeFor('staff') }));
route('POST', '/api/public/popup/:id/:type', {}, c => {
  if (!/^(view|click)$/.test(c.params.type)) throw new HttpError(400, 'نوع غير صالح');
  if (!rateLimit('pop:' + clientIp(c.req), 90, 60e3)) throw new HttpError(429, 'كثير');
  try { POP.event(+c.params.id, c.params.type); } catch (e) { popErr(e); } return { ok: true };
});
route('POST', '/api/admin/popups/translate', need('announcements.manage'), async c => {
  if (!rateLimit('trn:' + c.user.id, 12, 60e3)) throw new HttpError(429, 'محاولات ترجمة كثيرة. انتظر دقيقة.');
  const b = c.body || {}, langs = (Array.isArray(b.langs) ? b.langs : []).filter(l => POP.LANGS.includes(l)).slice(0, 7);
  if (!String(b.title || '').trim()) throw new HttpError(422, 'اكتب العنوان أولًا');
  if (!langs.length) throw new HttpError(422, 'لا لغات مطلوبة');
  const r = await TRN.popup({ title: U.clean(b.title, 90), body: U.clean(b.body, 700), cta_text: U.clean(b.cta_text, 40) }, langs);
  audit(c.user, 'popup_translate', { langs: Object.keys(r.tr), failed: r.failed }); return r;
});
route('GET', '/api/admin/popups', need('announcements.manage'), () => ({ items: POP.list(), themes: POP.THEMES, langs: POP.LANGS }));
const kickFill = () => setTimeout(() => POP.autoFill(TRN.popup).then(n => { if (n) cfgCache.at = 0; }).catch(() => {}), 300);
route('POST', '/api/admin/popups', need('announcements.manage'), c => { let id; try { id = POP.save(c.user, null, c.body || {}); } catch (e) { popErr(e); } cfgCache.at = 0; kickFill(); audit(c.user, 'popup_save', { id, title: String(c.body.title || '').slice(0, 40) }); return { id }; });
route('PUT', '/api/admin/popups/:id', need('announcements.manage'), c => { try { POP.save(c.user, +c.params.id, c.body || {}); } catch (e) { popErr(e); } cfgCache.at = 0; kickFill(); audit(c.user, 'popup_save', { id: +c.params.id }); return { ok: true }; });
route('POST', '/api/admin/popups/:id/toggle', need('announcements.manage'), c => { if (!POP.setActive(+c.params.id, !!c.body.active)) throw new HttpError(404, 'غير موجود'); cfgCache.at = 0; kickFill(); audit(c.user, 'popup_toggle', { id: +c.params.id, active: !!c.body.active }); return { ok: true }; });
route('POST', '/api/admin/popups/:id/duplicate', need('announcements.manage'), c => { let id; try { id = POP.duplicate(c.user, +c.params.id); } catch (e) { popErr(e); } audit(c.user, 'popup_save', { id, from: +c.params.id }); return { id }; });
route('DELETE', '/api/admin/popups/:id', need('announcements.manage'), c => { if (!POP.remove(+c.params.id)) throw new HttpError(404, 'غير موجود'); cfgCache.at = 0; audit(c.user, 'popup_delete', { id: +c.params.id }); return { ok: true }; });
route('GET', '/api/admin/announcements', need('announcements.manage'), () => { const s = getSettings(); return { staff: s.notice_staff, visitors: s.notice_visitors }; });
route('PUT', '/api/admin/announcements', need('announcements.manage'), c => {
  const b = c.body || {}; if ('staff' in b) setSetting('notice_staff', noticeIn(b.staff, c.user)); if ('visitors' in b) { setSetting('notice_visitors', noticeIn(b.visitors, c.user)); cfgCache.at = 0; }
  audit(c.user, 'announcement_update', { staff: !!(b.staff && b.staff.on), visitors: !!(b.visitors && b.visitors.on) }); const s = getSettings(); return { staff: s.notice_staff, visitors: s.notice_visitors };
});
route('GET', '/api/admin/reports/summary', need('reports.view'), c => REP.summary(c.query));
route('GET', '/api/admin/reports/pivot', need('reports.view'), c => REP.pivot(c.query));
route('GET', '/api/admin/export/pivot.csv', need('export.data'), c => {
  const { csv, count } = REP.pivotCsv(c.query); audit(c.user, 'export', { kind: 'pivot', by: c.query.by });
  return { raw: csv, type: 'text/csv; charset=utf-8', headers: { 'Content-Disposition': `attachment; filename="talabak-report-${U.kuwaitToday()}.csv"`, 'X-Row-Count': String(count) } };
});
route('GET', '/api/admin/export/requests.csv', need('export.data'), c => {
  const pii = c.query.pii === '1'; if (pii) { if (!P.can(c.user, 'export.pii')) throw new HttpError(403, 'ليست لديك صلاحية تصدير بيانات التواصل'); needReauth(c); }
  const { csv, count } = REP.requestsCsv(c.query, c.user, pii);
  audit(c.user, 'export', { kind: 'requests', pii, count, filters: c.query });
  return { raw: csv, type: 'text/csv; charset=utf-8', headers: { 'Content-Disposition': `attachment; filename="talabak-requests${pii ? '-with-contacts' : ''}-${U.kuwaitToday()}.csv"`, 'X-Row-Count': String(count) } };
});
route('GET', '/api/admin/export/summary.csv', need('export.data'), c => {
  const { csv, count } = REP.summaryCsv(REP.summary(c.query));
  audit(c.user, 'export', { kind: 'summary' });
  return { raw: csv, type: 'text/csv; charset=utf-8', headers: { 'Content-Disposition': `attachment; filename="talabak-summary-${U.kuwaitToday()}.csv"`, 'X-Row-Count': String(count) } };
});
route('GET', '/api/admin/duplicates', need('duplicates.manage'), c => ({ groups: R.duplicateGroups(c.query.event || getSettings().event_code) }));
route('POST', '/api/admin/retention', need('privacy.manage'), c => {
  if (c.body.dryRun === false) needReauth(c);
  const s = getSettings();
  const a = c.body.archive ? s.retention_archive_days : null, d = c.body.delete ? s.retention_delete_days : null;
  return R.applyRetention(c.user, { archiveDays: a, deleteDays: d, dryRun: c.body.dryRun !== false });
});
route('DELETE', '/api/admin/requests/:id', need('requests.delete'), c => { needReauth(c); R.deleteRequest(+c.params.id, c.user); return { ok: true }; });
route('GET', '/api/admin/backups', need('backups.manage'), () => ({ backups: listBackups(), dir: cfg.BACKUP_DIR }));
route('GET', '/api/admin/backups/:file/download', need('backups.manage'), c => {
  needReauth(c);
  const f = c.params.file;
  if (!FILE_RE.test(f)) throw new HttpError(400, 'اسم الملف غير صالح');
  const full = path.join(cfg.BACKUP_DIR, f);
  if (!fs.existsSync(full)) throw new HttpError(404, 'النسخة غير موجودة');
  audit(c.user, 'backup_download', { file: f });
  return { sendFile: full, type: 'application/octet-stream', headers: { 'Content-Disposition': `attachment; filename="${f}"` } };
});
route('POST', '/api/admin/backups', need('backups.manage'), c => { const b = runBackup('manual'); audit(c.user, 'backup', b); c.status = 201; return b; });
route('GET', '/api/admin/audit/verify', need('audit.view'), () => verifyAudit());
route('POST', '/api/admin/anonymize', need('privacy.manage'), c => {
  const dry = c.body.dryRun !== false; if (!dry) needReauth(c);
  return R.anonymize(c.user, { days: getSettings().retention_anonymize_days, dryRun: dry });
});
route('GET', '/api/admin/audit', need('audit.view'), c => {
  const limit = Math.min(500, parseInt(c.query.limit, 10) || 100);
  return { rows: db.prepare('SELECT id,request_id,actor,action,detail,created_at FROM audit ORDER BY id DESC LIMIT ?').all(limit).map(r => ({ ...r, detail: r.detail ? JSON.parse(r.detail) : null })) };
});

// ---------- الخادم ----------
// ---------- الملفات الثابتة: ضغط (Brotli/gzip) مخزَّن في الذاكرة، ETag، وروابط بإصدار تُخزَّن سنة كاملة ----------
const zlib = require('zlib');
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.svg', '.json', '.webmanifest']);
const staticCache = new Map(); // مسار الملف -> { mtime, raw, br, gz, etag }
function walkMtime(dir) { let m = 0; for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) { if (e.name === 'source') continue; m = Math.max(m, walkMtime(p)); } else m = Math.max(m, fs.statSync(p).mtimeMs); } return m; }
let ASSET_V = null, assetVAt = 0;
function assetVersion() { const now = Date.now(); if (!ASSET_V || now - assetVAt > 5000) { assetVAt = now; try { ASSET_V = Math.floor(walkMtime(cfg.PUBLIC_DIR) / 1000).toString(36); } catch { ASSET_V = '1'; } } return ASSET_V; }
const ASSET_RE = /((?:href|src)=")(\/[^"?#]+\.(?:css|js|png|webmanifest))(")/g;
function loadStatic(file, ext, isHtml) {
  const st = fs.statSync(file); let c = staticCache.get(file);
  const key = isHtml ? st.mtimeMs + ':' + assetVersion() : st.mtimeMs;
  if (c && c.key === key) return c;
  let raw = fs.readFileSync(file);
  if (isHtml) raw = Buffer.from(raw.toString('utf8').replace(ASSET_RE, (m, a, u, z) => a + u + '?v=' + assetVersion() + z), 'utf8');
  c = { key, raw, etag: '"' + require('crypto').createHash('sha1').update(raw).digest('base64url').slice(0, 20) + '"' };
  if (COMPRESSIBLE.has(ext) && raw.length > 600) { c.br = zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 } }); c.gz = zlib.gzipSync(raw, { level: 9 }); }
  staticCache.set(file, c); return c;
}
function pickEncoding(req) { const ae = String(req.headers['accept-encoding'] || ''); return /\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gz' : null; }
function serveStatic(req, res, pathname, query) {
  let rel = pathname;
  if (rel === '/' || rel === '/kiosk') rel = '/index.html';
  else if (rel === '/staff' || rel === '/staff/') rel = '/staff.html';
  else if (rel === '/route' || rel === '/route/') rel = '/route/index.html'; // معاينة نماذج خط المباركية
  const file = path.normalize(path.join(cfg.PUBLIC_DIR, rel));
  if (!file.startsWith(cfg.PUBLIC_DIR + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return false;
  const ext = path.extname(file), isHtml = ext === '.html', versioned = !!(query && query.has('v'));
  const c = loadStatic(file, ext, isHtml);
  let cache;
  if (isHtml || rel === '/sw.js') cache = rel === '/staff.html' ? 'no-store' : 'no-cache';
  else if (rel.startsWith('/fonts/') || versioned) cache = 'public, max-age=31536000, immutable';
  else cache = 'public, max-age=300, stale-while-revalidate=86400';
  const h = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': cache, ETag: c.etag, Vary: 'Accept-Encoding' };
  if (req.headers['if-none-match'] === c.etag) { res.writeHead(304, h); res.end(); return true; }
  const enc = c.br || c.gz ? pickEncoding(req) : null; const body = enc === 'br' ? c.br : enc === 'gz' ? c.gz : c.raw;
  if (enc) h['Content-Encoding'] = enc === 'br' ? 'br' : 'gzip'; h['Content-Length'] = body.length;
  res.writeHead(200, h); res.end(req.method === 'HEAD' ? undefined : body); return true;
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  for (const [k, v] of Object.entries(SEC_HEADERS)) res.setHeader(k, v);
  if (secure(req)) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  const pathname = decodeURIComponent(url.pathname);
  // Tailscale Funnel يضيف الترويسة Tailscale-Funnel-Request لكل طلب قادم من الإنترنت العام (وليس من شبكتك الخاصة)
  if (cfg.FUNNEL_PUBLIC_ONLY && req.headers['tailscale-funnel-request'] && /^\/(staff|admin2?\.js|staff[-.][\w.]+|api\/(staff|admin|auth))(\/|$|\.)?/.test(pathname)) return send(res, 404, 'غير موجود', { 'Content-Type': 'text/plain; charset=utf-8' });
  if (!pathname.startsWith('/api/') && pathname !== '/healthz') {
    if ((req.method === 'GET' || req.method === 'HEAD') && serveStatic(req, res, pathname, url.searchParams)) return;
    return send(res, 404, 'غير موجود', { 'Content-Type': 'text/plain; charset=utf-8' });
  }
  try {
    const query = Object.fromEntries(url.searchParams);
    let matched = null, params = null;
    for (const r of routes) { if (r.method !== req.method) continue; const m = r.re.exec(pathname); if (m) { matched = r; params = m.groups || {}; break; } }
    if (!matched) throw new HttpError(404, 'المسار غير موجود');
    const user = sessionUser(req);
    const unsafe = req.method !== 'GET' && req.method !== 'HEAD';
    if (unsafe) {
      if (req.headers['x-requested-with'] !== 'talabak') throw new HttpError(403, 'طلب غير مصرّح');
      const origin = req.headers.origin; if (origin && new URL(origin).host !== req.headers.host) throw new HttpError(403, 'مصدر الطلب غير مسموح');
    }
    const auth = matched.opts.auth;
    if (auth) {
      if (!user) throw new HttpError(401, 'سجّل الدخول للمتابعة');
      if (user.must_change && !matched.opts.allowSetup) throw new HttpError(403, 'يجب تغيير كلمة المرور أولًا', { must_change: true });
      if (!user.must_change && needs2fa(user) && !matched.opts.allowSetup) throw new HttpError(403, 'يجب تفعيل المصادقة الثنائية أولًا', { setup_2fa: true });
      if (auth === 'admin' && user.role !== 'admin') throw new HttpError(403, 'هذه الصلاحية للمدير فقط');
      if (matched.opts.perm && !P.can(user, matched.opts.perm)) throw new HttpError(403, 'ليست لديك صلاحية لهذا الإجراء' + ((P.CATALOG.find(x => x.k === matched.opts.perm) || {}).l ? ': ' + P.CATALOG.find(x => x.k === matched.opts.perm).l : ''));
    }
    const body = unsafe ? await readBody(req) : {};
    const c = { req, res, user, query, params, body, status: 200 };
    const out = await matched.fn(c);
    if (out && out.sendFile) { res.writeHead(200, { 'Content-Type': out.type, 'Cache-Control': 'no-store', ...out.headers }); fs.createReadStream(out.sendFile).pipe(res); return; }
    if (out && out.raw !== undefined) return send(res, out.status304 ? 304 : 200, out.raw, { 'Content-Type': out.type, ...out.headers });
    return sendJson(res, c.status, out);
  } catch (e) {
    if (e instanceof HttpError) return sendJson(res, e.status, { error: e.message, ...(e.extra || {}) });
    console.error('[خطأ]', req.method, req.url, e);
    return sendJson(res, 500, { error: 'تعذّر تنفيذ الطلب. لم يُحفظ شيء. حاول مرة أخرى.' });
  }
}

if (!process.env.NO_AUTOTRANSLATE) { setTimeout(() => POP.autoFill(TRN.popup).catch(() => {}), 4000); setInterval(() => POP.autoFill(TRN.popup).then(n => { if (n) cfgCache.at = 0; }).catch(() => {}), 120e3).unref(); }
function createServer() { return http.createServer((req, res) => { handle(req, res); }); }
module.exports = { createServer };
