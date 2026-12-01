'use strict';
// أدوات الفريق: مناوبات الجناح وملاحظات التسليم، أداء الفريق، الردود الجاهزة، والتوزيع التلقائي للطلبات.
const { db } = require('./db');

db.exec(`
CREATE TABLE IF NOT EXISTS shifts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  station TEXT,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  note TEXT
);
CREATE INDEX IF NOT EXISTS ix_shifts_user ON shifts(user_id, ended_at);
CREATE INDEX IF NOT EXISTS ix_shifts_start ON shifts(started_at);
CREATE TABLE IF NOT EXISTS reply_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT,
  updated_at TEXT NOT NULL
);`);
// ردود افتراضية تُزرع مرة واحدة
if (!db.prepare('SELECT COUNT(*) n FROM reply_templates').get().n) {
  const ins = db.prepare('INSERT INTO reply_templates(title,body,sort,updated_by,updated_at) VALUES(?,?,?,?,?)'), now = new Date().toISOString();
  [['ترحيب واستلام', 'مرحبًا {name}، شكرًا لزيارتك جناح شركة النقل العام في {event}. استلمنا طلبك رقم {ref} بخصوص «{service}» وسيتواصل معك فريقنا قريبًا.'],
    ['طلب استكمال بيانات', 'مرحبًا {name}، بخصوص طلبك رقم {ref} ({service}): نحتاج منك المعلومات التالية لإكمال الطلب: {missing}. شكرًا لتعاونك.'],
    ['تأكيد موعد اتصال', 'مرحبًا {name}، سنتصل بك بخصوص طلبك {ref} في الوقت المناسب لك. إن رغبت بتغيير الوقت يرجى الرد على هذه الرسالة.'],
    ['إغلاق الطلب', 'مرحبًا {name}، تم الانتهاء من طلبك رقم {ref}. شكرًا لاختيارك شركة النقل العام الكويتية.']]
    .forEach(([t, b], i) => ins.run(t, b, i, 'النظام', now));
}

const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const iso = () => new Date().toISOString();

// ---- المناوبات ----
const openShift = uid => db.prepare('SELECT * FROM shifts WHERE user_id=? AND ended_at IS NULL ORDER BY id DESC LIMIT 1').get(uid);
function startShift(user, station) {
  const ex = openShift(user.id); if (ex) return ex;
  const id = db.prepare('INSERT INTO shifts(user_id,station,started_at) VALUES(?,?,?)').run(user.id, clean(station, 40) || null, iso()).lastInsertRowid;
  return db.prepare('SELECT * FROM shifts WHERE id=?').get(id);
}
function endShift(user, note) {
  const ex = openShift(user.id); if (!ex) return null;
  db.prepare('UPDATE shifts SET ended_at=?, note=? WHERE id=?').run(iso(), clean(note, 1000) || null, ex.id);
  return db.prepare('SELECT * FROM shifts WHERE id=?').get(ex.id);
}
// المناوبة المفتوحة أكثر من ١٤ ساعة تُغلق تلقائيًا (نسيان تسجيل الخروج)
function autoClose() { for (const r of db.prepare('SELECT id, started_at FROM shifts WHERE ended_at IS NULL AND started_at < ?').all(new Date(Date.now() - 14 * 3600e3).toISOString())) db.prepare('UPDATE shifts SET ended_at=? WHERE id=?').run(new Date(new Date(r.started_at).getTime() + 14 * 3600e3).toISOString(), r.id); }
const onDuty = () => { autoClose(); return db.prepare('SELECT s.id, s.user_id uid, s.station, s.started_at, u.display_name name, u.role FROM shifts s JOIN users u ON u.id=s.user_id WHERE s.ended_at IS NULL AND u.active=1 ORDER BY s.started_at').all(); };
const handovers = (limit = 8) => db.prepare("SELECT s.id, s.note, s.ended_at, s.started_at, s.station, u.display_name name FROM shifts s JOIN users u ON u.id=s.user_id WHERE s.note IS NOT NULL AND s.note != '' AND s.ended_at > ? ORDER BY s.ended_at DESC LIMIT ?").all(new Date(Date.now() - 72 * 3600e3).toISOString(), limit);
function shiftsReport(day) { // يوم بتوقيت الكويت
  const d = /^\d{4}-\d{2}-\d{2}$/.test(day || '') ? day : new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  const from = new Date(d + 'T00:00:00+03:00').toISOString(), to = new Date(new Date(d + 'T00:00:00+03:00').getTime() + 864e5).toISOString();
  const rows = db.prepare('SELECT s.*, u.display_name name FROM shifts s JOIN users u ON u.id=s.user_id WHERE s.started_at < ? AND (s.ended_at IS NULL OR s.ended_at > ?) ORDER BY s.started_at').all(to, from);
  const now = Date.now(), per = {};
  for (const r of rows) { const a = Math.max(new Date(r.started_at).getTime(), new Date(from).getTime()), b = Math.min(r.ended_at ? new Date(r.ended_at).getTime() : now, new Date(to).getTime()); r.minutes = Math.max(0, Math.round((b - a) / 60e3)); per[r.user_id] = per[r.user_id] || { uid: r.user_id, name: r.name, minutes: 0, shifts: 0 }; per[r.user_id].minutes += r.minutes; per[r.user_id].shifts++; }
  return { day: d, from, to, shifts: rows, people: Object.values(per).sort((x, y) => y.minutes - x.minutes) };
}

// ---- أداء الفريق ----
function teamStats() {
  const today = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10), off = "'+3 hours'";
  const users = db.prepare('SELECT id, display_name name, role, dept_id, last_login FROM users WHERE active=1 ORDER BY display_name').all();
  const q = (sql, ...a) => { const m = new Map(); for (const r of db.prepare(sql).all(...a)) m.set(r.uid, r); return m; };
  const open = q("SELECT assigned_to uid, COUNT(*) n, SUM(follow_up_date < ?) late FROM requests WHERE assigned_to IS NOT NULL AND status NOT IN ('completed','closed') AND archived=0 AND is_test=0 GROUP BY assigned_to", today);
  const done = q("SELECT assigned_to uid, COUNT(*) n, SUM(date(updated_at," + off + ")=?) today FROM requests WHERE assigned_to IS NOT NULL AND status IN ('completed','closed') AND is_test=0 GROUP BY assigned_to", today);
  const contacts = q('SELECT user_id uid, COUNT(*) n, SUM(date(created_at,' + off + ')=?) today FROM contact_log WHERE user_id IS NOT NULL GROUP BY user_id', today);
  // متوسط زمن أول تواصل (دقائق) للطلبات التي وثّق الموظف أول تواصل فيها
  const first = q(`SELECT f.user_id uid, AVG((julianday(f.created_at) - julianday(r.received_at)) * 1440) avg, COUNT(*) n FROM (SELECT request_id, user_id, MIN(created_at) created_at FROM contact_log GROUP BY request_id) f JOIN requests r ON r.id=f.request_id WHERE f.user_id IS NOT NULL AND r.is_test=0 GROUP BY f.user_id`);
  const created = q("SELECT created_by uid, COUNT(*) n FROM requests WHERE created_by IS NOT NULL AND is_test=0 GROUP BY created_by");
  const duty = new Set(onDuty().map(x => x.uid));
  const out = users.map(u => {
    const o = open.get(u.id) || {}, d = done.get(u.id) || {}, c = contacts.get(u.id) || {}, f = first.get(u.id) || {}, cr = created.get(u.id) || {};
    const score = (d.n || 0) * 3 + (c.n || 0) * 2 + (cr.n || 0) - (o.late || 0) * 2;
    return { uid: u.id, name: u.name, role: u.role, on_duty: duty.has(u.id), open: o.n || 0, late: o.late || 0, done: d.n || 0, done_today: d.today || 0, contacts: c.n || 0, contacts_today: c.today || 0, created: cr.n || 0, first_contact_min: f.avg == null ? null : Math.round(f.avg), score };
  });
  const unassigned = db.prepare("SELECT COUNT(*) n FROM requests WHERE assigned_to IS NULL AND status NOT IN ('completed','closed') AND archived=0 AND is_test=0").get().n;
  return { people: out.sort((a, b) => b.score - a.score), unassigned, on_duty: duty.size };
}

// ---- التوزيع التلقائي: إلى المناوب الأقل حملًا (ويفضّل من في إدارة الطلب نفسها) ----
function pickAssignee(deptId) {
  const duty = onDuty(); if (!duty.length) return null;
  const users = db.prepare(`SELECT u.id, u.dept_id, (SELECT COUNT(*) FROM requests r WHERE r.assigned_to=u.id AND r.status NOT IN ('completed','closed') AND r.archived=0) load FROM users u WHERE u.active=1 AND u.id IN (${duty.map(() => '?').join(',')})`).all(...duty.map(x => x.uid));
  const pool = deptId ? (users.filter(u => u.dept_id === deptId).length ? users.filter(u => u.dept_id === deptId) : users.filter(u => !u.dept_id)) : users;
  const list = pool.length ? pool : users;
  list.sort((a, b) => a.load - b.load || a.id - b.id);
  return list[0] ? list[0].id : null;
}

// ---- الردود الجاهزة ----
const listTemplates = all => db.prepare(`SELECT id,title,body,sort,active,updated_by,updated_at FROM reply_templates ${all ? '' : 'WHERE active=1'} ORDER BY sort, id`).all();
function saveTemplate(user, id, b) {
  const title = clean(b.title, 60), body = clean(b.body, 1500); if (!title || !body) { const e = new Error('العنوان والنص مطلوبان'); e.status = 422; throw e; }
  const sort = Number.isInteger(+b.sort) ? +b.sort : 0, active = b.active === false ? 0 : 1;
  if (id) { if (!db.prepare('UPDATE reply_templates SET title=?, body=?, sort=?, active=?, updated_by=?, updated_at=? WHERE id=?').run(title, body, sort, active, user.display_name, iso(), id).changes) { const e = new Error('غير موجود'); e.status = 404; throw e; } return id; }
  if (db.prepare('SELECT COUNT(*) n FROM reply_templates').get().n >= 40) { const e = new Error('الحد الأقصى ٤٠ ردًا'); e.status = 422; throw e; }
  return db.prepare('INSERT INTO reply_templates(title,body,sort,active,updated_by,updated_at) VALUES(?,?,?,?,?,?)').run(title, body, sort, active, user.display_name, iso()).lastInsertRowid;
}
const deleteTemplate = id => db.prepare('DELETE FROM reply_templates WHERE id=?').run(id).changes;
const getTemplate = id => db.prepare('SELECT * FROM reply_templates WHERE id=? AND active=1').get(id);

module.exports = { openShift, startShift, endShift, onDuty, handovers, shiftsReport, teamStats, pickAssignee, listTemplates, saveTemplate, deleteTemplate, getTemplate };
