'use strict';
// الحضور: من هو متصل (للمدير فقط) وكم زائرًا على الصفحة الآن. لا تُخزَّن عناوين IP ولا بيانات شخصية للزوار:
// الزائر يُعرَّف برمز عشوائي مؤقت في الذاكرة، ويُحفظ فقط عدد الزيارات لكل ساعة.
const { db } = require('./db');
const U = require('./util');
const cfg = require('./config');

db.exec(`CREATE TABLE IF NOT EXISTS visitor_hours (day TEXT NOT NULL, hour INTEGER NOT NULL, visits INTEGER NOT NULL DEFAULT 0, peak INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(day, hour))`);
for (const [col, def] of [['last_seen', 'TEXT'], ['page', 'TEXT'], ['ua', 'TEXT']]) { if (!db.prepare('PRAGMA table_info(sessions)').all().some(c => c.name === col)) db.exec(`ALTER TABLE sessions ADD COLUMN ${col} ${def}`); }

const VISITOR_TTL = 45e3, STAFF_ONLINE = 90e3;
const visitors = new Map(); // id -> { ts, first, screen, lang, dev }
const kuwaitNow = () => new Date(Date.now() + cfg.TZ_OFFSET_HOURS * 3600e3);
const kDay = () => kuwaitNow().toISOString().slice(0, 10), kHour = () => kuwaitNow().getUTCHours();

function deviceOf(ua) {
  ua = String(ua || '');
  if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && /Mobile/i.test(ua))) return 'tablet';
  if (/iPhone|iPod|Android.*Mobile|Mobile/i.test(ua)) return 'phone';
  if (/Android|Tablet/i.test(ua)) return 'tablet';
  return 'desktop';
}
// ---- الموظفون ----
const lastWrite = new Map();
function touchSession(sth, req) {
  const now = Date.now(), prev = lastWrite.get(sth) || 0; if (now - prev < 15e3) return; lastWrite.set(sth, now);
  const pg = String(req.headers['x-page'] || '').slice(0, 60); const page = /^[#\w\/\-.]{0,60}$/.test(pg) ? pg : null;
  db.prepare('UPDATE sessions SET last_seen=?, page=COALESCE(?, page), ua=COALESCE(ua, ?) WHERE token_hash=?').run(new Date(now).toISOString(), page, deviceOf(req.headers['user-agent']), sth);
  if (lastWrite.size > 2000) for (const [k, t] of lastWrite) if (now - t > 3600e3) lastWrite.delete(k);
}
function staffPresence() {
  const now = Date.now(), cutOn = new Date(now - STAFF_ONLINE).toISOString(), cutRecent = new Date(now - 24 * 3600e3).toISOString();
  const rows = db.prepare(`SELECT s.token_hash, s.created_at, s.last_seen, s.page, s.ua, u.id uid, u.display_name, u.username, u.role, u.dept_id FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.expires_at > ? AND s.last_seen IS NOT NULL AND s.last_seen > ? ORDER BY s.last_seen DESC`).all(new Date(now).toISOString(), cutRecent);
  const map = r => ({ sid: r.token_hash.slice(0, 16), uid: r.uid, name: r.display_name, username: r.username, role: r.role, since: r.created_at, last_seen: r.last_seen, page: r.page || '', device: r.ua || 'desktop' });
  return { online: rows.filter(r => r.last_seen > cutOn).map(map), recent: rows.filter(r => r.last_seen <= cutOn).map(map),
    logins: db.prepare("SELECT actor, created_at FROM audit WHERE action='login' ORDER BY id DESC LIMIT 12").all() };
}
function kickSession(prefix) { if (!/^[0-9a-f]{16}$/.test(prefix)) return 0; return db.prepare('DELETE FROM sessions WHERE substr(token_hash,1,16)=?').run(prefix).changes; }
// ---- الزوار ----
function visitorPing({ id, screen, lang }, req) {
  if (!/^[A-Za-z0-9]{12,32}$/.test(id || '')) return false;
  const now = Date.now(); let v = visitors.get(id);
  const scr = ['browse', 'form', 'done'].includes(screen) ? screen : 'browse';
  if (!v) {
    if (visitors.size > 6000) for (const [k, x] of visitors) if (now - x.ts > VISITOR_TTL) visitors.delete(k);
    v = { first: now, dev: deviceOf(req.headers['user-agent']) }; visitors.set(id, v);
    const d = kDay(), h = kHour(); db.prepare('INSERT INTO visitor_hours(day,hour,visits,peak) VALUES(?,?,1,0) ON CONFLICT(day,hour) DO UPDATE SET visits=visits+1').run(d, h);
  }
  v.ts = now; v.screen = scr; v.lang = /^[a-z]{2,3}$/.test(lang || '') ? lang : (v.lang || 'ar');
  const n = visitorsNow().now; const d = kDay(), h = kHour(); db.prepare('UPDATE visitor_hours SET peak=MAX(peak,?) WHERE day=? AND hour=?').run(n, d, h);
  return true;
}
function visitorsNow() {
  const now = Date.now(), out = { now: 0, browse: 0, form: 0, done: 0, phone: 0, tablet: 0, desktop: 0, langs: {} };
  for (const [k, v] of visitors) { if (now - v.ts > VISITOR_TTL) { if (now - v.ts > 5 * 60e3) visitors.delete(k); continue; } out.now++; out[v.screen]++; out[v.dev] = (out[v.dev] || 0) + 1; out.langs[v.lang] = (out.langs[v.lang] || 0) + 1; }
  return out;
}
function visitorHours() {
  const day = kDay(), rows = db.prepare('SELECT hour, visits, peak FROM visitor_hours WHERE day=?').all(day), hours = Array.from({ length: 24 }, (_, h) => ({ h, visits: 0, peak: 0 }));
  for (const r of rows) { hours[r.hour].visits = r.visits; hours[r.hour].peak = r.peak; }
  const yest = new Date(kuwaitNow().getTime() - 86400e3).toISOString().slice(0, 10), y = db.prepare('SELECT COALESCE(SUM(visits),0) n FROM visitor_hours WHERE day=?').get(yest).n;
  return { day, hours, today: hours.reduce((s, x) => s + x.visits, 0), peak: Math.max(0, ...hours.map(x => x.peak)), yesterday: y, hour: kHour() };
}
module.exports = { touchSession, staffPresence, kickSession, visitorPing, visitorsNow, visitorHours, deviceOf };
