'use strict';
// إعلانات منبثقة (Pop-up) للزوار والموظفين: يديرها المدير بالكامل — جمهور، تصميم، جدولة، تكرار، وترجمات.
const { db } = require('./db');

db.exec(`CREATE TABLE IF NOT EXISTS popups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  audience TEXT NOT NULL DEFAULT 'visitors',
  theme TEXT NOT NULL DEFAULT 'aurora',
  icon TEXT,
  cta_text TEXT,
  cta_url TEXT,
  freq TEXT NOT NULL DEFAULT 'session',
  starts_at TEXT,
  ends_at TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  tr TEXT NOT NULL DEFAULT '{}',
  views INTEGER NOT NULL DEFAULT 0,
  clicks INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
)`);

const AUDIENCES = ['visitors', 'staff', 'all'];
const THEMES = ['aurora', 'festival', 'bus', 'gold', 'alert', 'night'];
const FREQS = ['always', 'session', 'daily', 'once'];
const LANGS = ['en', 'ur', 'hi', 'bn', 'fil', 'si', 'ta'];
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const err = (m, status = 422) => { const e = new Error(m); e.status = status; return e; };
const okUrl = u => !u || /^(https:\/\/[^\s]{3,300}|\/[^\s]{0,300}|#\/?[^\s]{0,100})$/.test(u);
const isoOrNull = v => { if (!v) return null; const d = new Date(v); if (isNaN(d)) throw err('تاريخ غير صالح'); return d.toISOString(); };

function sanitize(b) {
  const title = clean(b.title, 90), body = clean(b.body, 700);
  if (!title) throw err('العنوان مطلوب');
  const cta_text = clean(b.cta_text, 40), cta_url = clean(b.cta_url, 300);
  if (!okUrl(cta_url)) throw err('رابط الزر يجب أن يبدأ بـ https:// أو / أو #');
  if (cta_url && !cta_text) throw err('اكتب نص الزر');
  const audience = AUDIENCES.includes(b.audience) ? b.audience : 'visitors', theme = THEMES.includes(b.theme) ? b.theme : 'aurora', freq = FREQS.includes(b.freq) ? b.freq : 'session';
  const starts_at = isoOrNull(b.starts_at), ends_at = isoOrNull(b.ends_at);
  if (starts_at && ends_at && ends_at <= starts_at) throw err('تاريخ الانتهاء يجب أن يكون بعد البداية');
  const icon = [...clean(b.icon, 12)].slice(0, 2).join('');
  const tr = {};
  for (const l of LANGS) { const t = b.tr && b.tr[l]; if (!t) continue; const o = { title: clean(t.title, 90), body: clean(t.body, 700), cta_text: clean(t.cta_text, 40) }; if (o.title || o.body || o.cta_text) tr[l] = o; }
  return { title, body, audience, theme, freq, icon: icon || null, cta_text: cta_text || null, cta_url: cta_url || null, starts_at, ends_at, active: b.active === false ? 0 : 1, sort: Number.isInteger(+b.sort) ? +b.sort : 0, tr: JSON.stringify(tr) };
}
const row = r => r && ({ ...r, active: !!r.active, tr: JSON.parse(r.tr || '{}') });
const list = () => db.prepare('SELECT * FROM popups ORDER BY active DESC, sort, id DESC').all().map(row);
const get = id => row(db.prepare('SELECT * FROM popups WHERE id=?').get(id));
function save(user, id, b) {
  const v = sanitize(b), now = new Date().toISOString();
  if (id) {
    if (!db.prepare('UPDATE popups SET title=@title,body=@body,audience=@audience,theme=@theme,icon=@icon,cta_text=@cta_text,cta_url=@cta_url,freq=@freq,starts_at=@starts_at,ends_at=@ends_at,active=@active,sort=@sort,tr=@tr,updated_at=@now WHERE id=@id').run({ ...v, now, id }).changes) throw err('غير موجود', 404);
    return id;
  }
  if (db.prepare('SELECT COUNT(*) n FROM popups').get().n >= 60) throw err('الحد الأقصى ٦٠ إعلانًا');
  return db.prepare('INSERT INTO popups(title,body,audience,theme,icon,cta_text,cta_url,freq,starts_at,ends_at,active,sort,tr,created_by,created_at,updated_at) VALUES(@title,@body,@audience,@theme,@icon,@cta_text,@cta_url,@freq,@starts_at,@ends_at,@active,@sort,@tr,@by,@now,@now)').run({ ...v, by: user.display_name, now }).lastInsertRowid;
}
const setActive = (id, on) => db.prepare('UPDATE popups SET active=?, updated_at=? WHERE id=?').run(on ? 1 : 0, new Date().toISOString(), id).changes;
const remove = id => db.prepare('DELETE FROM popups WHERE id=?').run(id).changes;
function duplicate(user, id) { const p = get(id); if (!p) throw err('غير موجود', 404); return save(user, null, { ...p, title: p.title + ' (نسخة)', active: false }); }
// ما يُعرض للجمهور الآن (بلا أي حقول إدارية)
function activeFor(aud) {
  const now = new Date().toISOString();
  return db.prepare("SELECT * FROM popups WHERE active=1 AND (audience=? OR audience='all') AND (starts_at IS NULL OR starts_at<=?) AND (ends_at IS NULL OR ends_at>?) ORDER BY sort, id DESC LIMIT 6").all(aud, now, now)
    .map(r => { const x = row(r); return { id: x.id, v: Date.parse(x.updated_at) || 0, title: x.title, body: x.body, theme: x.theme, icon: x.icon, cta_text: x.cta_text, cta_url: x.cta_url, freq: x.freq, tr: x.tr }; });
}
function event(id, type) { if (!db.prepare(`UPDATE popups SET ${type === 'click' ? 'clicks' : 'views'}=${type === 'click' ? 'clicks' : 'views'}+1 WHERE id=? AND active=1`).run(id).changes) throw err('غير موجود', 404); }

// ملء الترجمات الناقصة تلقائيًا في الخلفية (للإعلانات المفعّلة): لا يمسّ ما كُتب يدويًا ولا يغيّر وقت التعديل
const tried = new Map(); let busy = false;
async function autoFill(translate) {
  if (busy) return 0; busy = true; let n = 0;
  try {
    for (const p of db.prepare("SELECT * FROM popups WHERE active=1").all().map(row)) {
      const has = l => p.tr[l] && (p.tr[l].title || p.tr[l].body), missing = LANGS.filter(l => !has(l)); if (!missing.length || !p.title) continue;
      const k = p.id + '|' + p.updated_at + '|' + missing.join(); if (tried.has(k) && Date.now() - tried.get(k) < 10 * 60e3) continue; tried.set(k, Date.now());
      let r; try { r = await translate({ title: p.title, body: p.body, cta_text: p.cta_text || '' }, missing); } catch { continue; }
      const cur = row(db.prepare('SELECT * FROM popups WHERE id=? AND updated_at=?').get(p.id, p.updated_at)); if (!cur) continue;
      Object.entries(r.tr).forEach(([l, v]) => { if (!(cur.tr[l] && (cur.tr[l].title || cur.tr[l].body))) { cur.tr[l] = v; n++; } });
      db.prepare('UPDATE popups SET tr=? WHERE id=?').run(JSON.stringify(cur.tr), p.id);
    }
  } finally { busy = false; } return n;
}
module.exports = { autoFill, list, get, save, setActive, remove, duplicate, activeFor, event, THEMES, AUDIENCES, FREQS, LANGS };
