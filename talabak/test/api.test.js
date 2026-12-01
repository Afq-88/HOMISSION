'use strict';
// اختبارات الخادم الفعلية: قاعدة SQLite مؤقتة + خادم حقيقي على منفذ عشوائي.
const fs = require('fs');
const http = require('node:http');
const os = require('os');
const path = require('path');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'talabak-'));
process.env.DATA_DIR = tmp; process.env.DB_PATH = path.join(tmp, 't.db'); process.env.BACKUP_DIR = path.join(tmp, 'bk');
process.env.PORT = '0'; process.env.BACKUP_EVERY_HOURS = '0'; process.env.TRUST_PROXY = '1'; process.env.FUNNEL_PUBLIC_ONLY = '1';

const test = require('node:test');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const { db, setSetting } = require('../server/db');
const { createServer } = require('../server/app');
const U = require('../server/util');
const { runBackup, encryptBuffer, decryptBuffer } = require('../server/backup');
const T = require('../server/totp');
const { verifyAudit } = require('../server/db');

let base;
const server = createServer();
test.before(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
  const mk = (u, n, role) => db.prepare('INSERT INTO users(username,display_name,role,pass_hash,created_at) VALUES(?,?,?,?,?)').run(u, n, role, U.hashPassword('Passw0rd-test1'), new Date().toISOString());
  mk('boss', 'المدير', 'admin'); mk('sara', 'سارة', 'staff'); mk('omar', 'عمر', 'staff'); mk('boss2', 'مدير ٢', 'admin');
  setSetting('require_2fa', false); // الاختبارات العامة بلا عامل ثانٍ؛ اختبار المصادقة الثنائية يفعّله بنفسه
  setSetting('rate_limit_per_10min', 2000);
});
test.after(() => { server.close(); db.close(); });

const H = { 'content-type': 'application/json', 'x-requested-with': 'talabak' };
let idn = 0; const key = () => 'test-key-' + String(++idn).padStart(8, '0') + 'abcdefgh';
async function call(method, url, body, { cookie, headers } = {}) {
  const res = await fetch(base + url, { method, headers: { ...H, ...(cookie ? { cookie } : {}), ...(headers || {}) }, body: body ? JSON.stringify(body) : undefined });
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('json') ? await res.json() : await res.text();
  return { status: res.status, data, res };
}
const sessions = {};
async function loginAs(u, { reauth = true } = {}) {
  if (reauth && sessions[u]) return sessions[u];
  const r = await call('POST', '/api/auth/login', { username: u, password: 'Passw0rd-test1' });
  assert.equal(r.status, 200);
  const ck = r.res.headers.get('set-cookie').split(';')[0];
  if (reauth) { assert.equal((await call('POST', '/api/auth/reauth', { password: 'Passw0rd-test1' }, { cookie: ck })).status, 200); sessions[u] = ck; }
  return ck;
}
const common = (o = {}) => ({ name: 'عميل تجريبي', phone_cc: '965', phone: '55512345', pref_channel: 'call', party_type: 'individual', ...o });
const submit = (body, k = key()) => call('POST', '/api/public/requests', body, { headers: { 'idempotency-key': k } });

const SAMPLES = {
  subscriptions: { kind: 'new', duration: '3m', from_area: 'حولي', to_area: 'العاصمة' },
  charter: { purpose: 'trip', service_type: 'once', passengers: '40', from_place: 'السالمية', destination: 'الجهراء', trip_date: '2027-01-10', trip_time: '09:00', bus_type: 'vip', direction: 'oneway' },
  ads: { brand: 'علامة تجريبية', ask: 'quote', activity: 'مطاعم', goal: 'awareness', start_date: '2027-02-01', duration: '٣ أشهر', bus_count: '5', materials: 'yes' },
  towing: { vehicle_type: 'سيارة صالون', location: 'قرب المحطة', destination: 'ورشة', state: 'immobile', when_date: '2026-12-01', when_time: '10:00', description: 'عطل' },
  workshop: { vehicle: 'تويوتا كامري', year: '2018', issue: 'صوت في المحرك', drivable: 'yes', visit_date: '2026-12-02' },
  other: { title: 'استفسار', description: 'أريد معلومات' },
};

test('طلب لكل خدمة يُحفظ برقم مرجعي مقروء وبطاقة استلام', async () => {
  let n = 0;
  for (const [service, fields] of Object.entries(SAMPLES)) {
    n++;
    const r = await submit({ ...common({ phone: '5551' + String(1000 + n) }), service, fields });
    assert.equal(r.status, 201, JSON.stringify(r.data));
    assert.match(r.data.receipt.ref, /^KPTC-EX26-\d{6}$/);
    assert.ok(r.data.receipt.confirmation.includes(r.data.receipt.ref));
    assert.ok(r.data.receipt.summary.length > 0);
    assert.equal(db.prepare('SELECT COUNT(*) n FROM requests WHERE ref=?').get(r.data.receipt.ref).n, 1);
  }
});

test('الأرقام العربية تُوحَّد عند الحفظ والهاتف يُفحص حسب الدولة', async () => {
  const r = await submit({ ...common({ phone: '٥٥٥٦٦٧٧٨', name: 'أحمد' }), service: 'charter', fields: { ...SAMPLES.charter, passengers: '٤٥', trip_date: '2027-01-11' } });
  assert.equal(r.status, 201);
  const row = db.prepare('SELECT phone, phone_e164, payload FROM requests WHERE ref=?').get(r.data.receipt.ref);
  assert.equal(row.phone, '55566778'); assert.equal(row.phone_e164, '96555566778'); assert.equal(JSON.parse(row.payload).passengers, 45);
  const bad = await submit({ ...common({ phone: '12345' }), service: 'other', fields: SAMPLES.other });
  assert.equal(bad.status, 422); assert.ok(bad.data.fields.phone);
  const sa = await submit({ ...common({ phone_cc: '966', phone: '0501234567' }), service: 'other', fields: SAMPLES.other });
  assert.equal(sa.status, 201);
  const wrong = await submit({ ...common({ phone_cc: '966', phone: '401234567' }), service: 'other', fields: SAMPLES.other });
  assert.equal(wrong.status, 422);
});

test('الحقول الإلزامية المشروطة (البريد/اسم الجهة) والبيانات الناقصة', async () => {
  let r = await submit({ ...common({ pref_channel: 'email' }), service: 'other', fields: SAMPLES.other });
  assert.equal(r.status, 422); assert.ok(r.data.fields.email);
  r = await submit({ ...common({ party_type: 'entity' }), service: 'other', fields: SAMPLES.other });
  assert.equal(r.status, 422); assert.ok(r.data.fields.org_name);
  r = await submit({ ...common(), service: 'charter', fields: { purpose: 'trip', service_type: 'once' } });
  assert.equal(r.status, 422 === r.status ? 201 : r.status, 'العميل غير ملزم بإدخال الموعد والعدد');
  const row = db.prepare('SELECT status, missing_count FROM requests WHERE ref=?').get(r.data.receipt.ref);
  assert.equal(row.status, 'needs_info'); assert.ok(row.missing_count >= 3); assert.equal(r.data.receipt.incomplete, true);
  // «غير محدد حاليًا»
  r = await submit({ ...common({ phone: '55500011' }), service: 'charter', fields: { purpose: 'trip', service_type: 'once', passengers: '__unknown__', trip_date: '__unknown__', destination: '__unknown__' } });
  assert.equal(r.status, 201);
  r = await submit({ ...common(), service: 'ads', fields: { brand: 'x' } });
  assert.equal(r.status, 422); assert.ok(r.data.fields['f.ask']);
});

test('الضغط المتكرر: نفس مفتاح الإرسال لا ينشئ إلا طلبًا واحدًا', async () => {
  const k = key(), body = { ...common({ phone: '55599001' }), service: 'other', fields: SAMPLES.other };
  const rs = await Promise.all(Array.from({ length: 8 }, () => submit(body, k)));
  const refs = new Set(rs.map(r => r.data.receipt.ref));
  assert.equal(refs.size, 1);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM requests WHERE idem_key=?').get(k).n, 1);
  assert.ok(rs.some(r => r.status === 201)); assert.ok(rs.every(r => [200, 201].includes(r.status)));
  assert.equal((await submit(body, 'short')).status, 400);
});

test('تسجيل طلبات متزامنة من أجهزة مختلفة: أرقام فريدة بلا تكرار', async () => {
  const rs = await Promise.all(Array.from({ length: 40 }, (_, i) => submit({ ...common({ phone: '5560' + String(1000 + i) }), service: 'other', fields: SAMPLES.other })));
  assert.ok(rs.every(r => r.status === 201));
  assert.equal(new Set(rs.map(r => r.data.receipt.ref)).size, 40);
});

test('الزائر لا يصل إلى أي بيانات أو واجهة إدارة', async () => {
  for (const [m, u] of [['GET', '/api/staff/requests'], ['GET', '/api/staff/requests/1'], ['GET', '/api/admin/users'], ['GET', '/api/admin/reports/summary'], ['GET', '/api/admin/export/requests.csv'], ['GET', '/api/staff/config']]) {
    assert.equal((await call(m, u)).status, 401, u);
  }
  assert.equal((await call('GET', '/api/public/requests/1')).status, 404);
  const cfgRes = await call('GET', '/api/public/config');
  assert.equal(cfgRes.status, 200);
  assert.ok(!JSON.stringify(cfgRes.data).includes('pass_hash'));
  // حماية CSRF: بدون الترويسة يُرفض
  const noHdr = await fetch(base + '/api/public/requests', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
  assert.equal(noHdr.status, 403);
});

test('تسجيل الدخول: كلمة مرور خاطئة تُرفض ثم يُقفل بعد محاولات متكررة', async () => {
  for (let i = 0; i < 6; i++) assert.equal((await call('POST', '/api/auth/login', { username: 'omar', password: 'wrong' + i })).status, 401);
  assert.equal((await call('POST', '/api/auth/login', { username: 'omar', password: 'Passw0rd-test1' })).status, 429);
});

test('صلاحيات الموظف والمدير', async () => {
  const sara = await loginAs('sara'), boss = await loginAs('boss');
  const mk = async (phone) => (await submit({ ...common({ phone }), service: 'workshop', fields: SAMPLES.workshop })).data.receipt.ref;
  const ref1 = await mk('55530001'), ref2 = await mk('55530002');
  const id = ref => db.prepare('SELECT id FROM requests WHERE ref=?').get(ref).id;
  // المدير يسند الطلب الأول لسارة والثاني لعمر
  const saraId = db.prepare("SELECT id FROM users WHERE username='sara'").get().id, omarId = db.prepare("SELECT id FROM users WHERE username='omar'").get().id;
  assert.equal((await call('PATCH', `/api/staff/requests/${id(ref1)}`, { assigned_to: saraId }, { cookie: boss })).status, 200);
  assert.equal((await call('PATCH', `/api/staff/requests/${id(ref2)}`, { assigned_to: omarId }, { cookie: boss })).status, 200);
  // سارة ترى طلبها لا طلب عمر
  assert.equal((await call('GET', `/api/staff/requests/${id(ref1)}`, null, { cookie: sara })).status, 200);
  assert.equal((await call('GET', `/api/staff/requests/${id(ref2)}`, null, { cookie: sara })).status, 403);
  assert.equal((await call('PATCH', `/api/staff/requests/${id(ref2)}`, { status: 'in_progress' }, { cookie: sara })).status, 403);
  const list = await call('GET', '/api/staff/requests?size=200', null, { cookie: sara });
  assert.ok(list.data.rows.every(r => r.assigned_to === null || r.assigned_to === saraId));
  // لا تصدير ولا حذف ولا إدارة للموظف
  for (const [m, u] of [['GET', '/api/admin/export/requests.csv'], ['GET', '/api/admin/users'], ['DELETE', `/api/admin/requests/${id(ref1)}`], ['PUT', '/api/admin/settings'], ['GET', '/api/admin/reports/summary'], ['POST', '/api/admin/backups']]) {
    assert.equal((await call(m, u, m === 'GET' ? null : {}, { cookie: sara })).status, 403, u);
  }
  // الموظف لا يستطيع إسناد الطلب لغيره ولا أرشفته
  assert.equal((await call('PATCH', `/api/staff/requests/${id(ref1)}`, { assigned_to: omarId }, { cookie: sara })).status, 403);
  assert.equal((await call('PATCH', `/api/staff/requests/${id(ref1)}`, { archived: true }, { cookie: sara })).status, 403);
  // الإغلاق يتطلب نتيجة؛ الإحالة تتطلب الجهة
  let r = await call('PATCH', `/api/staff/requests/${id(ref1)}`, { status: 'closed' }, { cookie: sara });
  assert.equal(r.status, 422);
  r = await call('PATCH', `/api/staff/requests/${id(ref1)}`, { status: 'referred' }, { cookie: sara });
  assert.equal(r.status, 422);
  r = await call('PATCH', `/api/staff/requests/${id(ref1)}`, { status: 'referred', referred_to: 'إدارة الورش', next_action: 'متابعة الفحص', follow_up_date: '2026-12-05' }, { cookie: sara });
  assert.equal(r.status, 200); assert.equal(r.data.status, 'referred'); assert.ok(r.data.referred_at);
  r = await call('PATCH', `/api/staff/requests/${id(ref1)}`, { status: 'completed', outcome: 'service_done' }, { cookie: sara });
  assert.equal(r.status, 422, 'نتيجة «تم التنفيذ» تتطلب توثيقًا');
  r = await call('PATCH', `/api/staff/requests/${id(ref1)}`, { status: 'completed', outcome: 'service_done', outcome_note: 'تأكيد الورشة بالبريد' }, { cookie: sara });
  assert.equal(r.status, 200); assert.equal(r.data.outcome, 'service_done');
  // سجل التواصل والتغييرات
  r = await call('POST', `/api/staff/requests/${id(ref1)}/contacts`, { kind: 'call', summary: 'تم الاتصال وتأكيد الموعد' }, { cookie: sara });
  assert.equal(r.status, 200); assert.equal(r.data.contacts_log[0].staff, 'سارة'); assert.ok(r.data.history.length >= 3);
  // الرسالة مجهزة فقط
  r = await call('GET', `/api/staff/requests/${id(ref1)}/message`, null, { cookie: sara });
  assert.equal(r.data.sent, false); assert.ok(r.data.text.includes(ref1)); assert.equal(r.data.whatsapp_url, null);
  // الموظف يسجل طلبًا نيابة عن الزائر
  r = await call('POST', '/api/staff/requests', { ...common({ phone: '55530009' }), service: 'towing', fields: SAMPLES.towing }, { cookie: sara, headers: { 'idempotency-key': key() } });
  assert.equal(r.status, 201);
  const row = db.prepare('SELECT source, created_by, assisted_by FROM requests WHERE ref=?').get(r.data.receipt.ref);
  assert.equal(row.source, 'staff'); assert.equal(row.created_by, saraId); assert.equal(row.assisted_by, 'سارة');
  // الحذف: المدير فقط وبعد الأرشفة
  assert.equal((await call('DELETE', `/api/admin/requests/${id(ref1)}`, null, { cookie: boss })).status, 409);
  assert.equal((await call('PATCH', `/api/staff/requests/${id(ref1)}`, { archived: true }, { cookie: boss })).status, 200);
  assert.equal((await call('DELETE', `/api/admin/requests/${id(ref1)}`, null, { cookie: boss })).status, 200);
});

test('اكتشاف المكرر دون دمج تلقائي، ومعالجته للمدير فقط', async () => {
  const body = { ...common({ phone: '55540001' }), service: 'ads', fields: SAMPLES.ads };
  const a = (await submit(body)).data.receipt.ref, b = (await submit(body)).data.receipt.ref;
  const ra = db.prepare('SELECT * FROM requests WHERE ref=?').get(a), rb = db.prepare('SELECT * FROM requests WHERE ref=?').get(b);
  assert.equal(ra.dup_of, null); assert.equal(rb.dup_of, ra.id); assert.equal(rb.is_dup, 0, 'لا دمج تلقائي');
  const boss = await loginAs('boss'), sara = await loginAs('sara');
  const g = await call('GET', '/api/admin/duplicates', null, { cookie: boss });
  assert.ok(g.data.groups.some(x => x.requests.length >= 2 && x.phone_e164 === '96555540001'));
  assert.equal((await call('PATCH', `/api/staff/requests/${rb.id}`, { is_dup: true }, { cookie: sara })).status, 403);
  const r = await call('PATCH', `/api/staff/requests/${rb.id}`, { is_dup: true }, { cookie: boss });
  assert.equal(r.status, 200); assert.equal(r.data.status, 'closed'); assert.equal(r.data.outcome, 'duplicate');
  // طلب آخر مشروع بخدمة أخرى لنفس الهاتف لا يُعد مكررًا
  const c = (await submit({ ...common({ phone: '55540001' }), service: 'other', fields: SAMPLES.other })).data.receipt.ref;
  assert.equal(db.prepare('SELECT dup_of FROM requests WHERE ref=?').get(c).dup_of, null);
});

test('التقارير تستبعد المكرر والتجريبي، والتصدير يطابق السجل', async () => {
  const boss = await loginAs('boss');
  const real = db.prepare('SELECT COUNT(*) n FROM requests WHERE is_test=0 AND is_dup=0').get().n;
  const sum = (await call('GET', '/api/admin/reports/summary', null, { cookie: boss })).data;
  assert.equal(sum.totals.requests, real);
  assert.equal(sum.by_service.reduce((a, x) => a + x.n, 0), real);
  assert.equal(sum.by_status.reduce((a, x) => a + x.n, 0), real);
  assert.equal(sum.by_source.reduce((a, x) => a + x.n, 0), real);
  assert.equal(sum.by_day.reduce((a, x) => a + x.n, 0), real);
  assert.ok(sum.totals.excluded_duplicates >= 1);
  const list = (await call('GET', '/api/admin/export/requests.csv?real=1', null, { cookie: boss }));
  const lst = (await call('GET', '/api/staff/requests?real=1&archived=all&size=200', null, { cookie: boss })).data;
  assert.equal(+list.res.headers.get('x-row-count'), lst.total);
  const rows = list.data.replace(/^﻿/, '').trim().split('\r\n').length - 1;
  assert.ok(rows >= lst.total, 'CSV يحوي كل الأسطر (قد يمتد الملخص لأسطر متعددة)');
  assert.ok(!list.data.includes('55540001') && !list.data.includes('عميل تجريبي'), 'التصدير الافتراضي بلا بيانات تواصل');
  const pii = await call('GET', '/api/admin/export/requests.csv?real=1&pii=1', null, { cookie: boss });
  assert.ok(pii.data.includes('+96555540001'));
  assert.ok(db.prepare("SELECT COUNT(*) n FROM audit WHERE action='export'").get().n >= 2, 'التصدير مسجَّل');
  const s = await call('GET', '/api/admin/export/summary.csv', null, { cookie: boss }); assert.equal(s.status, 200);
});

test('حماية CSV من حقن الصيغ', () => {
  const csv = U.toCsv(['a'], [['=HYPERLINK("x")'], ['+1'], ['عادي']]);
  assert.ok(csv.includes("'=HYPERLINK") && csv.includes("'+1"));
});

test('إنشاء المستخدمين بكلمة مؤقتة وتغييرها إلزاميًا', async () => {
  const boss = await loginAs('boss');
  const r = await call('POST', '/api/admin/users', { username: 'new.staff', display_name: 'موظف جديد', role: 'staff' }, { cookie: boss });
  assert.equal(r.status, 201); assert.ok(r.data.temp_password.length >= 12);
  const lg = await call('POST', '/api/auth/login', { username: 'new.staff', password: r.data.temp_password });
  assert.equal(lg.status, 200); assert.equal(lg.data.user.must_change, true);
  const ck = lg.res.headers.get('set-cookie').split(';')[0];
  assert.equal((await call('GET', '/api/staff/requests', null, { cookie: ck })).status, 403);
  assert.equal((await call('POST', '/api/auth/password', { current: r.data.temp_password, next: 'short' }, { cookie: ck })).status, 422);
  assert.equal((await call('POST', '/api/auth/password', { current: r.data.temp_password, next: 'NewSecret-2026x' }, { cookie: ck })).status, 200);
  assert.equal((await call('GET', '/api/staff/requests', null, { cookie: ck })).status, 200);
  // لا يمكن تعطيل آخر مدير
  const bossId = db.prepare("SELECT id FROM users WHERE username='boss'").get().id;
  assert.equal((await call('PATCH', `/api/admin/users/${bossId}`, { active: false }, { cookie: boss })).status, 409);
  assert.ok(!db.prepare('SELECT pass_hash FROM users WHERE username=?').get('new.staff').pass_hash.includes('NewSecret'));
});

test('إيقاف الاستقبال عند إقفال الفعالية، وعدم إظهار رقم طارئ غير مزوَّد', async () => {
  const boss = await loginAs('boss');
  const cfgRes = (await call('GET', '/api/public/config')).data;
  assert.equal(cfgRes.emergency_number, '');
  await call('PUT', '/api/admin/settings', { accepting: false }, { cookie: boss });
  assert.equal((await submit({ ...common(), service: 'other', fields: SAMPLES.other })).status, 403);
  await call('PUT', '/api/admin/settings', { accepting: true }, { cookie: boss });
  assert.equal((await submit({ ...common({ phone: '55588881' }), service: 'other', fields: SAMPLES.other })).status, 201);
  const bad = await call('PUT', '/api/admin/settings', { event_code: 'bad code!' }, { cookie: boss });
  assert.equal(bad.status, 422);
});

test('النسخ الاحتياطي والاستعادة: النسخة سليمة وتحوي نفس الطلبات', async () => {
  const boss = await loginAs('boss');
  const b = await call('POST', '/api/admin/backups', {}, { cookie: boss });
  assert.equal(b.status, 201);
  const file = path.join(process.env.BACKUP_DIR, b.data.file);
  const copy = new DatabaseSync(file, { readOnly: true });
  assert.equal(Object.values(copy.prepare('PRAGMA integrity_check').get())[0], 'ok');
  assert.equal(copy.prepare('SELECT COUNT(*) n FROM requests').get().n, db.prepare('SELECT COUNT(*) n FROM requests').get().n);
  copy.close();
  const b2 = runBackup('x'); assert.ok(b2.file);
  // محاكاة الاستعادة: نسخ الملف ثم فتحه
  const restored = path.join(tmp, 'restored.db'); fs.copyFileSync(file, restored);
  const r = new DatabaseSync(restored);
  assert.ok(r.prepare('SELECT COUNT(*) n FROM requests').get().n > 50); r.close();
});

test('مسارات الملفات الثابتة لا تسمح بالخروج من المجلد', async () => {
  const r = await fetch(base + '/..%2f..%2fserver%2fconfig.js'); assert.notEqual(r.status, 200);
  const r2 = await fetch(base + '/server/config.js'); assert.equal(r2.status, 404);
});

// ================= الإصدار الثاني: الإدارات، التحكم عن بعد، المباشر، المندوبون =================
test('الإدارات: تُسنَد تلقائيًا من الخدمة، وتُصنَّف التقارير بها، وتُعدَّل يدويًا', async () => {
  const boss = await loginAs('boss');
  const depts = (await call('GET', '/api/admin/departments', null, { cookie: boss })).data.departments;
  assert.ok(depts.length >= 5);
  const r = await submit({ ...common({ phone: '55570001' }), service: 'towing', fields: SAMPLES.towing });
  const row = db.prepare('SELECT id, dept_id FROM requests WHERE ref=?').get(r.data.receipt.ref);
  assert.equal(depts.find(d => d.id === row.dept_id).name, 'إدارة الأوناش');
  const other = depts.find(d => d.name === 'التسويق والعلاقات العامة');
  const up = await call('PATCH', `/api/staff/requests/${row.id}`, { dept_id: other.id }, { cookie: boss });
  assert.equal(up.data.dept_name, 'التسويق والعلاقات العامة');
  const piv = (await call('GET', '/api/admin/reports/pivot?by=department', null, { cookie: boss })).data;
  const real = db.prepare('SELECT COUNT(*) n FROM requests WHERE is_test=0 AND is_dup=0').get().n;
  assert.equal(piv.total.n, real); assert.equal(piv.rows.reduce((a, x) => a + x.n, 0), real);
  for (const by of ['service', 'status', 'source', 'assignee', 'day', 'tag', 'outcome']) assert.equal((await call('GET', '/api/admin/reports/pivot?by=' + by, null, { cookie: boss })).data.total.n, real, by);
  const sum = (await call('GET', `/api/admin/reports/summary?dept=${other.id}`, null, { cookie: boss })).data;
  assert.equal(sum.totals.requests, db.prepare('SELECT COUNT(*) n FROM requests WHERE is_test=0 AND is_dup=0 AND dept_id=?').get(other.id).n);
  const csv = await call('GET', '/api/admin/export/pivot.csv?by=department', null, { cookie: boss }); assert.equal(csv.status, 200);
  const lst = (await call('GET', `/api/staff/requests?dept=${other.id}&size=200`, null, { cookie: boss })).data;
  assert.ok(lst.rows.every(x => x.dept_id === other.id));
  const sara = await loginAs('sara');
  assert.equal((await call('POST', '/api/admin/departments', { name: 'س' }, { cookie: sara })).status, 403);
  assert.equal((await call('GET', '/api/admin/reports/pivot', null, { cookie: sara })).status, 403);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM requests WHERE dept_id IS NULL').get().n, 0, 'كل طلب مصنَّف إلى إدارة');
  const piv0 = (await call('GET', '/api/admin/reports/pivot?by=department', null, { cookie: boss })).data;
  assert.ok(piv0.rows.every(r => Object.values(r).every(v => v !== null)), 'لا قيم null في التقرير');
  const nd = await call('POST', '/api/admin/departments', { name: 'إدارة جديدة', color: '#112233' }, { cookie: boss }); assert.equal(nd.status, 201);
  assert.equal((await call('DELETE', `/api/admin/departments/${other.id}`, null, { cookie: boss })).status, 409, 'لا تُحذف إدارة مستخدمة');
  assert.equal((await call('DELETE', `/api/admin/departments/${nd.data.id}`, null, { cookie: boss })).status, 200);
});

test('موظف مرتبط بإدارة يرى غير المسند لإدارته فقط', async () => {
  const boss = await loginAs('boss');
  const depts = (await call('GET', '/api/admin/departments', null, { cookie: boss })).data.departments;
  const tow = depts.find(d => d.name === 'إدارة الأوناش'), ws = depts.find(d => d.name === 'إدارة الورش');
  const mk = db.prepare('INSERT INTO users(username,display_name,role,pass_hash,created_at,dept_id) VALUES(?,?,?,?,?,?)');
  mk.run('tow1', 'موظف أوناش', 'staff', U.hashPassword('Passw0rd-test1'), new Date().toISOString(), tow.id);
  const t1 = await loginAs('tow1');
  const a = (await submit({ ...common({ phone: '55571001' }), service: 'towing', fields: SAMPLES.towing })).data.receipt.ref;
  const b = (await submit({ ...common({ phone: '55571002' }), service: 'workshop', fields: SAMPLES.workshop })).data.receipt.ref;
  const ids = Object.fromEntries([a, b].map(x => [x, db.prepare('SELECT id FROM requests WHERE ref=?').get(x).id]));
  assert.equal((await call('GET', `/api/staff/requests/${ids[a]}`, null, { cookie: t1 })).status, 200);
  assert.equal((await call('GET', `/api/staff/requests/${ids[b]}`, null, { cookie: t1 })).status, 403);
  assert.ok(!(await call('GET', '/api/staff/requests?size=200', null, { cookie: t1 })).data.rows.some(r => r.dept_id === ws.id && !r.assigned_to));
});

test('المباشر: الطلب الجديد يظهر لحظيًا عبر /live دون تسريب لغير المخوّل', async () => {
  const boss = await loginAs('boss');
  const init = (await call('GET', '/api/staff/live', null, { cookie: boss })).data;
  assert.deepEqual(init.items, []);
  const r = await submit({ ...common({ phone: '55572001' }), service: 'subscriptions', fields: SAMPLES.subscriptions });
  const live = (await call('GET', `/api/staff/live?since=${init.latest}`, null, { cookie: boss })).data;
  assert.equal(live.items.length, 1); assert.equal(live.items[0].ref, r.data.receipt.ref); assert.ok(live.stats && live.kiosks);
  assert.equal((await call('GET', '/api/staff/live')).status, 401);
});

test('أجهزة الجناح: نبض، تسجيل تلقائي، وأوامر تحكم عن بعد (إيقاف/تعليم/مسح/تحديث)', async () => {
  const boss = await loginAs('boss'), sara = await loginAs('sara');
  const dev = 'dev-' + 'a1b2c3d4e5f6';
  const ping = (extra = {}) => call('POST', '/api/public/kiosk/ping', { device: dev, screen: 'welcome', ...extra });
  let p = await ping(); assert.equal(p.status, 200); assert.equal(p.data.paused, false);
  assert.equal((await call('POST', '/api/public/kiosk/ping', { device: 'x' })).status, 400);
  const list = (await call('GET', '/api/admin/kiosks', null, { cookie: boss })).data.kiosks;
  assert.ok(list.find(k => k.id === dev && k.online));
  assert.equal((await call('GET', '/api/admin/kiosks', null, { cookie: sara })).status, 403);
  assert.equal((await call('POST', `/api/admin/kiosks/${dev}`, { action: 'reset' }, { cookie: sara })).status, 403);
  await call('POST', `/api/admin/kiosks/${dev}`, { action: 'rename', name: 'لوحي المدخل' }, { cookie: boss });
  await call('POST', `/api/admin/kiosks/${dev}`, { action: 'reset' }, { cookie: boss });
  await call('POST', `/api/admin/kiosks/${dev}`, { action: 'banner', message: 'مرحبًا بكم' }, { cookie: boss });
  p = await ping(); assert.deepEqual(p.data.commands, ['reset']); assert.equal(p.data.banner, 'مرحبًا بكم'); assert.equal(p.data.name, 'لوحي المدخل');
  p = await ping(); assert.deepEqual(p.data.commands, [], 'الأمر يُنفَّذ مرة واحدة');
  await call('POST', `/api/admin/kiosks/${dev}`, { action: 'pause', message: 'صيانة' }, { cookie: boss });
  p = await ping(); assert.equal(p.data.paused, true); assert.equal(p.data.pause_msg, 'صيانة');
  await call('POST', `/api/admin/kiosks/${dev}`, { action: 'resume' }, { cookie: boss });
  assert.equal((await ping()).data.paused, false);
  // طلب من الجهاز يحمل وسم الجهاز ويُحتسب له
  const r = await call('POST', '/api/public/requests', { ...common({ phone: '55573001' }), service: 'other', fields: SAMPLES.other, source: 'kiosk', tag: dev }, { headers: { 'idempotency-key': key() } });
  assert.equal(r.status, 201);
  assert.equal((await call('GET', '/api/admin/kiosks', null, { cookie: boss })).data.kiosks.find(k => k.id === dev).requests, 1);
});

test('رابط المندوب الميداني يُسند الطلب له تلقائيًا ويُميَّز مصدره', async () => {
  const boss = await loginAs('boss');
  const omar = db.prepare("SELECT id, ref_code FROM users WHERE username='omar'").get();
  assert.ok(omar.ref_code, 'تُولَّد رموز المندوبين تلقائيًا');
  const r = await call('POST', '/api/public/requests', { ...common({ phone: '55574001' }), service: 'other', fields: SAMPLES.other, source: 'web', rep: omar.ref_code, tag: 'visit1' }, { headers: { 'idempotency-key': key() } });
  const row = db.prepare('SELECT source, assigned_to, tag FROM requests WHERE ref=?').get(r.data.receipt.ref);
  assert.equal(row.source, 'rep'); assert.equal(row.assigned_to, omar.id); assert.equal(row.tag, 'visit1');
  const bad = await call('POST', '/api/public/requests', { ...common({ phone: '55574002' }), service: 'other', fields: SAMPLES.other, rep: 'nonexistent' }, { headers: { 'idempotency-key': key() } });
  assert.equal(db.prepare('SELECT source, assigned_to FROM requests WHERE ref=?').get(bad.data.receipt.ref).assigned_to, null);
  // بلا ادّعاء مصدر «rep» من العميل
  const fake = await call('POST', '/api/public/requests', { ...common({ phone: '55574003' }), service: 'other', fields: SAMPLES.other, source: 'rep' }, { headers: { 'idempotency-key': key() } });
  assert.equal(db.prepare('SELECT source FROM requests WHERE ref=?').get(fake.data.receipt.ref).source, 'web');
  const rg = await call('POST', `/api/admin/users/${omar.id}/refcode`, {}, { cookie: boss }); assert.notEqual(rg.data.ref_code, omar.ref_code);
});

test('تنزيل النسخة الاحتياطية: للمدير فقط، بمسار آمن، ومسجَّل', async () => {
  const boss = await loginAs('boss'), sara = await loginAs('sara');
  const b = (await call('POST', '/api/admin/backups', {}, { cookie: boss })).data;
  const ok = await fetch(`${base}/api/admin/backups/${b.file}/download`, { headers: { cookie: boss } });
  assert.equal(ok.status, 200);
  const head = Buffer.from(await ok.arrayBuffer()).subarray(0, 15).toString();
  assert.equal(head, 'SQLite format 3');
  assert.equal((await fetch(`${base}/api/admin/backups/${b.file}/download`, { headers: { cookie: sara } })).status, 403);
  assert.equal((await fetch(`${base}/api/admin/backups/${b.file}/download`)).status, 401);
  assert.ok([400, 404].includes((await fetch(`${base}/api/admin/backups/..%2f..%2fetc%2fpasswd/download`, { headers: { cookie: boss } })).status));
  assert.equal((await fetch(`${base}/api/admin/backups/evil.db/download`, { headers: { cookie: boss } })).status, 400);
  assert.ok(db.prepare("SELECT COUNT(*) n FROM audit WHERE action='backup_download'").get().n >= 1);
});


// ================= الأمان المشدَّد =================
test('المصادقة الثنائية: إلزامية، إعداد، دخول برمز، منع إعادة استخدام الرمز، رموز الاسترداد', async () => {
  db.prepare('INSERT INTO users(username,display_name,role,pass_hash,created_at) VALUES(?,?,?,?,?)').run('tf1', 'موظف ٢FA', 'staff', U.hashPassword('Passw0rd-test1'), new Date().toISOString());
  setSetting('require_2fa', true);
  try {
    const lg = await call('POST', '/api/auth/login', { username: 'tf1', password: 'Passw0rd-test1' });
    assert.equal(lg.status, 200); assert.equal(lg.data.user.needs_2fa, true);
    const ck = lg.res.headers.get('set-cookie').split(';')[0];
    const blocked = await call('GET', '/api/staff/requests', null, { cookie: ck });
    assert.equal(blocked.status, 403); assert.equal(blocked.data.setup_2fa, true);
    const st = await call('POST', '/api/auth/totp/setup', {}, { cookie: ck });
    assert.match(st.data.secret, /^[A-Z2-7]{32}$/); assert.ok(st.data.uri.startsWith('otpauth://totp/'));
    assert.ok(!db.prepare('SELECT totp_secret FROM users WHERE username=?').get('tf1').totp_secret.includes(st.data.secret), 'السر مشفّر داخل القاعدة');
    assert.equal((await call('POST', '/api/auth/totp/enable', { code: '000000' }, { cookie: ck })).status, 422);
    const en = await call('POST', '/api/auth/totp/enable', { code: T.hotp(st.data.secret, T.stepNow()) }, { cookie: ck });
    assert.equal(en.status, 200); assert.equal(en.data.recovery.length, 8);
    assert.equal((await call('GET', '/api/staff/requests', null, { cookie: ck })).status, 200);
    assert.ok(!db.prepare('SELECT recovery FROM users WHERE username=?').get('tf1').recovery.includes(en.data.recovery[0]), 'رموز الاسترداد مجزّأة');
    // الدخول التالي يتطلب الرمز
    const nocode = await call('POST', '/api/auth/login', { username: 'tf1', password: 'Passw0rd-test1' });
    assert.equal(nocode.status, 401); assert.equal(nocode.data.need_code, true);
    assert.equal((await call('POST', '/api/auth/login', { username: 'tf1', password: 'Passw0rd-test1', code: '123456' })).status, 401);
    const nextStep = T.hotp(st.data.secret, T.stepNow() + 1);
    const ok = await call('POST', '/api/auth/login', { username: 'tf1', password: 'Passw0rd-test1', code: nextStep });
    assert.equal(ok.status, 200);
    assert.equal((await call('POST', '/api/auth/login', { username: 'tf1', password: 'Passw0rd-test1', code: nextStep })).status, 401, 'الرمز لا يُستخدم مرتين');
    // رمز استرداد: يعمل مرة واحدة (مستخدم آخر لتفادي حد المحاولات)
    db.prepare('INSERT INTO users(username,display_name,role,pass_hash,created_at) VALUES(?,?,?,?,?)').run('tf2', 'موظف ٢FA-ب', 'staff', U.hashPassword('Passw0rd-test1'), new Date().toISOString());
    const l2 = await call('POST', '/api/auth/login', { username: 'tf2', password: 'Passw0rd-test1' }); const c2 = l2.res.headers.get('set-cookie').split(';')[0];
    const s2 = await call('POST', '/api/auth/totp/setup', {}, { cookie: c2 });
    const e2 = await call('POST', '/api/auth/totp/enable', { code: T.hotp(s2.data.secret, T.stepNow()) }, { cookie: c2 });
    const rc = e2.data.recovery[0];
    assert.equal((await call('POST', '/api/auth/login', { username: 'tf2', password: 'Passw0rd-test1', code: rc })).status, 200);
    assert.equal((await call('POST', '/api/auth/login', { username: 'tf2', password: 'Passw0rd-test1', code: rc })).status, 401, 'رمز الاسترداد يُستهلك');
    // المدير (بلا TOTP في هذا الاختبار) يعيد تعيينها؛ نُوقف الإلزام مؤقتًا لأنه نفسه بلا عامل ثانٍ
    setSetting('require_2fa', false);
    const boss = await loginAs('boss');
    assert.equal((await call('POST', `/api/admin/users/${db.prepare("SELECT id FROM users WHERE username='tf2'").get().id}/reset-2fa`, {}, { cookie: boss })).status, 200);
    assert.equal(db.prepare("SELECT totp_enabled FROM users WHERE username='tf2'").get().totp_enabled, 0);
  } finally { setSetting('require_2fa', false); }
});

test('الإجراءات الحساسة تتطلب إعادة تأكيد كلمة المرور (وتنتهي بعد ٥ دقائق)', async () => {
  const b = await loginAs('boss2', { reauth: false });
  const need = async (m, u, body) => { const r = await call(m, u, body, { cookie: b }); assert.equal(r.status, 403, u); assert.equal(r.data.reauth, true, u); };
  await need('GET', '/api/admin/export/requests.csv?pii=1');
  await need('POST', '/api/admin/users', { username: 'x.y', display_name: 'اختبار', role: 'staff' });
  await need('PUT', '/api/admin/settings', { accepting: true });
  await need('POST', '/api/admin/retention', { delete: true, dryRun: false });
  await need('POST', '/api/admin/anonymize', { dryRun: false });
  const bk = (await call('POST', '/api/admin/backups', {}, { cookie: b })).data; // إنشاء نسخة لا يحتاج، التنزيل يحتاج
  assert.equal((await fetch(`${base}/api/admin/backups/${bk.file}/download`, { headers: { cookie: b } })).status, 403);
  // التصدير بلا بيانات تواصل وقراءة التقارير لا تحتاج reauth
  assert.equal((await call('GET', '/api/admin/export/requests.csv', null, { cookie: b })).status, 200);
  assert.equal((await call('POST', '/api/auth/reauth', { password: 'wrong-password-1' }, { cookie: b })).status, 401);
  assert.equal((await call('POST', '/api/auth/reauth', { password: 'Passw0rd-test1' }, { cookie: b })).status, 200);
  assert.equal((await call('GET', '/api/admin/export/requests.csv?pii=1', null, { cookie: b })).status, 200);
  // انتهاء الصلاحية
  db.prepare("UPDATE sessions SET reauth_until=? WHERE reauth_until IS NOT NULL").run(new Date(Date.now() - 1000).toISOString());
  await need('GET', '/api/admin/export/requests.csv?pii=1');
  sessions['boss'] = undefined; sessions['sara'] = undefined; sessions['omar'] = undefined; // الجلسات المخزَّنة فقدت reauth
});

test('النسخ الاحتياطي المشفَّر: لا يُقرأ بدون العبارة، ويكشف أي تعديل', () => {
  const plain = Buffer.from('SQLite format 3\0 بيانات عملاء سرية');
  const enc = encryptBuffer(plain, 'عبارة-قوية-123');
  assert.ok(!enc.includes('SQLite format 3') && !enc.includes(Buffer.from('بيانات عملاء')));
  assert.deepEqual(decryptBuffer(enc, 'عبارة-قوية-123'), plain);
  assert.throws(() => decryptBuffer(enc, 'خاطئة'), /العبارة خاطئة/);
  const bad = Buffer.from(enc); bad[bad.length - 3] ^= 1;
  assert.throws(() => decryptBuffer(bad, 'عبارة-قوية-123'), /تالف|خاطئة/);
  const r = runBackup('enc', 'test-pass-123456');
  assert.ok(r.file.endsWith('.db.enc') && r.encrypted);
  const raw = fs.readFileSync(path.join(process.env.BACKUP_DIR, r.file));
  assert.ok(!raw.subarray(0, 64).includes('SQLite format 3'));
  assert.equal(decryptBuffer(raw, 'test-pass-123456').subarray(0, 15).toString(), 'SQLite format 3');
  assert.equal(fs.statSync(path.join(process.env.BACKUP_DIR, r.file)).mode & 0o077, 0, 'صلاحيات الملف للمالك فقط');
});

test('سجل العمليات مقاوم للتلاعب: أي تعديل أو حذف يُكتشف', () => {
  assert.equal(verifyAudit().ok, true);
  const row = db.prepare("SELECT id, actor FROM audit WHERE hash IS NOT NULL ORDER BY id LIMIT 1 OFFSET 3").get();
  db.prepare('UPDATE audit SET actor=? WHERE id=?').run('مزوَّر', row.id);
  let v = verifyAudit(); assert.equal(v.ok, false); assert.equal(v.brokenAt, row.id);
  db.prepare('UPDATE audit SET actor=? WHERE id=?').run(row.actor, row.id); assert.equal(verifyAudit().ok, true);
  const del = db.prepare("SELECT * FROM audit WHERE hash IS NOT NULL ORDER BY id LIMIT 1 OFFSET 5").get();
  db.prepare('DELETE FROM audit WHERE id=?').run(del.id); assert.equal(verifyAudit().ok, false);
  db.prepare('INSERT INTO audit(id,request_id,user_id,actor,action,detail,created_at,hash,dhash) VALUES(?,?,?,?,?,?,?,?,?)').run(del.id, del.request_id, del.user_id, del.actor, del.action, del.detail, del.created_at, del.hash, del.dhash);
  assert.equal(verifyAudit().ok, true);
});

test('إخفاء الهوية بعد المعرض: تُمحى البيانات الشخصية وتبقى الإحصاءات وسلامة السجل', async () => {
  const boss = await loginAs('boss');
  const refs = [];
  for (let i = 0; i < 3; i++) refs.push((await submit({ ...common({ phone: '5558000' + i, name: 'اسم سري ' + i, notes: 'ملاحظة شخصية' }), service: 'other', fields: { title: 'عنوان خاص', description: 'وصف شخصي' } })).data.receipt.ref);
  const ids = refs.map(r => db.prepare('SELECT id FROM requests WHERE ref=?').get(r).id);
  await call('POST', `/api/staff/requests/${ids[0]}/contacts`, { kind: 'call', summary: 'تفاصيل شخصية في المكالمة' }, { cookie: boss });
  for (const id of ids.slice(0, 2)) assert.equal((await call('PATCH', `/api/staff/requests/${id}`, { status: 'closed', outcome: 'answered', name: 'اسم جديد ' + id }, { cookie: boss })).status, 200);
  db.prepare('UPDATE requests SET updated_at=? WHERE id IN (?,?)').run(new Date(Date.now() - 200 * 864e5).toISOString(), ids[0], ids[1]);
  const before = (await call('GET', '/api/admin/reports/summary', null, { cookie: boss })).data.totals.requests;
  const dry = await call('POST', '/api/admin/anonymize', { dryRun: true }, { cookie: boss });
  assert.equal(dry.data.count, 2); assert.equal(db.prepare('SELECT name FROM requests WHERE id=?').get(ids[0]).name.startsWith('اسم'), true, 'المعاينة لا تغيّر شيئًا');
  assert.equal((await call('POST', '/api/admin/anonymize', { dryRun: false }, { cookie: boss })).data.count, 2);
  const a = db.prepare('SELECT * FROM requests WHERE id=?').get(ids[0]);
  assert.equal(a.name, '(مُخفى)'); assert.equal(a.phone_e164, 'anon-' + ids[0]); assert.equal(a.notes, null); assert.equal(a.email, null); assert.equal(a.anonymized, 1);
  assert.ok(!a.payload.includes('عنوان خاص') && !a.payload.includes('وصف شخصي'));
  assert.equal(db.prepare('SELECT summary FROM contact_log WHERE request_id=?').get(ids[0]).summary, '(مُخفى)');
  assert.ok(!JSON.stringify(db.prepare('SELECT detail FROM audit WHERE request_id=?').all(ids[0])).includes('اسم جديد'), 'تفاصيل السجل الشخصية مُسحت');
  assert.equal(db.prepare('SELECT name FROM requests WHERE id=?').get(ids[2]).name.startsWith('اسم سري'), true, 'غير المنتهية لا تُمس');
  assert.equal((await call('GET', '/api/admin/reports/summary', null, { cookie: boss })).data.totals.requests, before, 'الأعداد ثابتة');
  assert.equal(verifyAudit().ok, true, 'السلسلة سليمة بعد مسح التفاصيل');
});

test('ترويسات الأمان والكوكي __Host- عند HTTPS، وجلسة بلا تجديد منزلق', async () => {
  const home = await fetch(base + '/');
  for (const h of ['content-security-policy', 'x-content-type-options', 'x-frame-options', 'cross-origin-opener-policy', 'cross-origin-resource-policy', 'referrer-policy']) assert.ok(home.headers.get(h), h);
  assert.match(home.headers.get('content-security-policy'), /script-src 'self'/); assert.ok(!/unsafe-inline.*script|script-src[^;]*unsafe/.test(home.headers.get('content-security-policy')));
  db.prepare('INSERT INTO users(username,display_name,role,pass_hash,created_at) VALUES(?,?,?,?,?)').run('cookie1', 'ك', 'staff', U.hashPassword('Passw0rd-test1'), new Date().toISOString());
  const lg = await call('POST', '/api/auth/login', { username: 'cookie1', password: 'Passw0rd-test1' }, { headers: { 'x-forwarded-proto': 'https' } });
  const sc = lg.res.headers.get('set-cookie'); assert.match(sc, /^__Host-tsid=/); assert.match(sc, /Secure/); assert.match(sc, /HttpOnly/); assert.match(sc, /SameSite=Strict/); assert.ok(!/Domain=/i.test(sc));
  assert.equal((await call('GET', '/api/staff/stats', null, { cookie: sc.split(';')[0] })).status, 200);
  assert.ok(new Date(db.prepare('SELECT expires_at FROM sessions ORDER BY created_at DESC LIMIT 1').get().expires_at) - Date.now() <= 12 * 3600e3 + 5000);
});

test('حقن XSS/SQL في الحقول يُخزَّن كنص ولا يُنفَّذ', async () => {
  const evil = `<img src=x onerror=alert(1)>'; DROP TABLE requests;--`;
  const r = await submit({ ...common({ phone: '55591111', name: evil, notes: evil }), service: 'other', fields: { title: evil, description: evil } });
  assert.equal(r.status, 201);
  const row = db.prepare('SELECT name, notes FROM requests WHERE ref=?').get(r.data.receipt.ref);
  assert.equal(row.name, evil); assert.ok(db.prepare('SELECT COUNT(*) n FROM requests').get().n > 10, 'الجدول سليم');
  const boss = await loginAs('boss');
  const q = await call('GET', `/api/staff/requests?q=${encodeURIComponent("' OR 1=1 --")}`, null, { cookie: boss }); assert.equal(q.status, 200); assert.equal(q.data.total, 0);
});

test('وضع Funnel: لوحة الموظفين والإدارة مخفية عن الإنترنت العام، والنموذج العام يعمل', async () => {
  const via = { 'tailscale-funnel-request': '?1' };
  for (const u of ['/staff', '/staff.js', '/admin.js', '/admin2.js', '/staff-boot.js', '/api/staff/stats', '/api/admin/users', '/api/auth/me']) {
    const r = await fetch(base + u, { headers: via }); assert.equal(r.status, 404, u);
  }
  assert.equal((await fetch(base + '/api/public/config', { headers: via })).status, 200);
  assert.equal((await fetch(base + '/', { headers: via })).status, 200);
  assert.equal((await fetch(base + '/theme.css', { headers: via })).status, 200);
  const r2 = await fetch(base + '/api/staff/stats'); assert.equal(r2.status, 401, 'من الشبكة الخاصة (بلا الترويسة) تعمل اللوحة');
  assert.equal((await fetch(base + '/staff')).status, 200);
});

test('تنبيه الجوال ونبض الحياة: بلا بيانات شخصية، ولا يكسر الحفظ عند فشله', async () => {
  const got = [];
  const mock = http.createServer((req, res) => { let b = ''; req.on('data', d => { b += d; }); req.on('end', () => { got.push({ url: req.url, headers: req.headers, body: b }); res.end('ok'); }); });
  await new Promise(r => mock.listen(0, '127.0.0.1', r));
  const mport = mock.address().port, wait = ms => new Promise(r => setTimeout(r, ms));
  process.env.NTFY_URL = `http://127.0.0.1:${mport}`; process.env.NTFY_TOPIC = 'abcdEFGH1234567890xyzQ';
  try {
    const k = key(), body = { ...common({ phone: '55599777', name: 'اسم حساس جدًا' }), service: 'towing', fields: SAMPLES.towing };
    assert.equal((await submit(body, k)).status, 201);
    assert.equal((await submit(body, k)).status, 200); // إعادة بنفس المفتاح: لا تنبيه ثانٍ
    const boss = await loginAs('boss');
    assert.equal((await call('POST', '/api/staff/requests', { ...common({ phone: '55599778' }), service: 'other', fields: SAMPLES.other, is_test: true }, { cookie: boss, headers: { 'idempotency-key': key() } })).status, 201); // تجريبي: لا تنبيه
    await wait(300);
    const hits = got.filter(g => g.url === '/abcdEFGH1234567890xyzQ');
    assert.equal(hits.length, 1, 'تنبيه واحد فقط');
    assert.match(hits[0].body, /KPTC-EX26-\d{6}/); assert.match(hits[0].body, /الأوناش/);
    assert.ok(!hits[0].body.includes('اسم حساس') && !hits[0].body.includes('55599777') && !JSON.stringify(hits[0].headers).includes('55599777'), 'لا بيانات شخصية');
    assert.match(hits[0].headers.title, /^=\?UTF-8\?B\?/);
    // نبض الحياة
    const N = require('../server/notify'); process.env.HEARTBEAT_URL = `http://127.0.0.1:${mport}/hb`;
    assert.equal(N.startHeartbeat(60), true); await wait(350); N.stopHeartbeat();
    assert.ok(got.filter(g => g.url === '/hb').length >= 3);
    // فشل التنبيه (منفذ مغلق) لا يمنع حفظ الطلب
    process.env.NTFY_URL = 'http://127.0.0.1:1';
    assert.equal((await submit({ ...common({ phone: '55599779' }), service: 'other', fields: SAMPLES.other })).status, 201);
  } finally { delete process.env.NTFY_URL; delete process.env.NTFY_TOPIC; delete process.env.HEARTBEAT_URL; mock.close(); }
});

test('i18n: القواميس تغطي كل النصوص العربية في واجهة الزائر', async () => {
  const { execFileSync } = require('node:child_process');
  execFileSync(process.execPath, [require('node:path').join(__dirname, '../scripts/i18n-keys.js'), '--check'], { stdio: 'pipe' });
});

// ================= محرّر الخيارات والحقول والخدمات =================
test('الخدمات: إخفاء/إضافة/إعادة تسمية خيار، وحماية الخيار المتحكِّم بحقل آخر', async () => {
  const boss = await loginAs('boss');
  const get = async () => (await call('GET', '/api/admin/services', null, { cookie: boss })).data.services;
  let services = await get();
  const sub = services.find(s => s.id === 'subscriptions'), dur = sub.fields.find(f => f.key === 'duration');
  dur.options = dur.options.filter(o => o.v !== '1m').map(o => (o.v === '6m' ? { ...o, active: false } : o.v === '12m' ? { ...o, l: 'سنة كاملة' } : o)).concat([{ l: 'أسبوعان' }]);
  let r = await call('PUT', '/api/admin/services', { services }, { cookie: boss }); assert.equal(r.status, 200, JSON.stringify(r.data));
  const saved = r.data.services.find(s => s.id === 'subscriptions').fields.find(f => f.key === 'duration');
  const added = saved.options.find(o => o.l === 'أسبوعان'); assert.match(added.v, /^x_/);
  assert.ok(!saved.options.some(o => o.v === '1m'));
  // الزائر لا يرى المخفي ولا المحذوف، ويرى الجديد والمعاد تسميته
  const pub = (await call('GET', '/api/public/config')).data.services.find(s => s.id === 'subscriptions').fields.find(f => f.key === 'duration');
  assert.ok(!pub.options.some(o => o.v === '6m' || o.v === '1m'));
  assert.ok(pub.options.some(o => o.v === added.v) && pub.options.some(o => o.l === 'سنة كاملة'));
  // الإرسال بالخيار الجديد ينجح، وبالمحذوف يفشل
  const ok = await submit({ ...common({ phone: '55540001' }), service: 'subscriptions', fields: { kind: 'new', duration: added.v } }); assert.equal(ok.status, 201, JSON.stringify(ok.data));
  const bad = await submit({ ...common({ phone: '55540002' }), service: 'subscriptions', fields: { kind: 'new', duration: '1m' } }); assert.equal(bad.status, 422);
  assert.ok(ok.data.receipt.summary.some(x => x.value.includes('أسبوعان')));
  // حذف خيار يتحكم بظهور حقل آخر مرفوض (يمكن إخفاؤه)
  services = await get();
  const ch = services.find(s => s.id === 'charter'), st = ch.fields.find(f => f.key === 'service_type');
  st.options = st.options.filter(o => o.v !== 'once');
  r = await call('PUT', '/api/admin/services', { services }, { cookie: boss }); assert.equal(r.status, 422); assert.ok(r.data.error.includes('يتحكم'));
  // حقل مطلوب لا يُترك بلا خيار ظاهر
  services = await get(); const st2 = services.find(s => s.id === 'charter').fields.find(f => f.key === 'service_type'); st2.options = st2.options.map(o => ({ ...o, active: false }));
  assert.equal((await call('PUT', '/api/admin/services', { services }, { cookie: boss })).status, 422);
});

test('الخدمات: حقول مخصصة وخدمة مخصصة وترتيب الحقول المشروطة', async () => {
  const boss = await loginAs('boss');
  let services = (await call('GET', '/api/admin/services', null, { cookie: boss })).data.services;
  const oth = services.find(s => s.id === 'other');
  oth.fields.push({ custom: true, label: 'مدينة الإقامة', type: 'select', required: true, options: [{ l: 'الكويت' }, { l: 'حولي' }] }, { custom: true, label: 'عدد الأفراد', type: 'number' });
  services.push({ custom: true, label: 'خدمة الاختبار', icon: '🧪', desc: 'وصف', dept_id: oth.dept_id, fields: [{ custom: true, label: 'ملاحظة سريعة', type: 'text' }] });
  let r = await call('PUT', '/api/admin/services', { services }, { cookie: boss }); assert.equal(r.status, 200, JSON.stringify(r.data));
  const o2 = r.data.services.find(s => s.id === 'other'), cf = o2.fields.find(f => f.label === 'مدينة الإقامة'), svc = r.data.services.find(s => s.custom);
  assert.match(cf.key, /^c_/); assert.match(svc.id, /^c_/);
  // الإرسال: الحقل المخصص المطلوب
  const miss = await submit({ ...common({ phone: '55540011' }), service: 'other', fields: { title: 't', description: 'd' } }); assert.equal(miss.status, 422);
  const good = await submit({ ...common({ phone: '55540012' }), service: 'other', fields: { title: 't', description: 'd', [cf.key]: cf.options[1].v } }); assert.equal(good.status, 201, JSON.stringify(good.data));
  assert.ok(good.data.receipt.summary.some(x => x.label === 'مدينة الإقامة' && x.value === 'حولي'));
  const s2 = await submit({ ...common({ phone: '55540013' }), service: svc.id, fields: { [svc.fields[0].key]: 'مرحبا' } }); assert.equal(s2.status, 201, JSON.stringify(s2.data));
  // حذف خدمة لها طلبات مرفوض، والتعطيل مقبول
  const without = r.data.services.filter(s => s.id !== svc.id);
  assert.equal((await call('PUT', '/api/admin/services', { services: without }, { cookie: boss })).status, 422);
  // ترتيب: وضع حقل مشروط قبل الحقل المتحكِّم مرفوض
  services = (await call('GET', '/api/admin/services', null, { cookie: boss })).data.services;
  const ch = services.find(s => s.id === 'charter'); const i = ch.fields.findIndex(f => f.key === 'trip_date'), j = ch.fields.findIndex(f => f.key === 'service_type');
  const [moved] = ch.fields.splice(i, 1); ch.fields.splice(j, 0, moved);
  assert.equal((await call('PUT', '/api/admin/services', { services }, { cookie: boss })).status, 422);
  // حذف الحقل المخصص يُبقي الطلبات القديمة سليمة
  services = (await call('GET', '/api/admin/services', null, { cookie: boss })).data.services;
  services.find(s => s.id === 'other').fields = services.find(s => s.id === 'other').fields.filter(f => !f.custom);
  assert.equal((await call('PUT', '/api/admin/services', { services }, { cookie: boss })).status, 200);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM requests WHERE ref=?').get(good.data.receipt.ref).n, 1);
});

// ================= الصلاحيات التفصيلية =================
test('الصلاحيات: قوالب ومنع التصعيد وتطبيقها على الخادم', async () => {
  const boss = await loginAs('boss');
  const mk = (u, perms, role = 'staff') => db.prepare('INSERT INTO users(username,display_name,role,pass_hash,created_at,perms) VALUES(?,?,?,?,?,?)').run(u, u, role, U.hashPassword('Passw0rd-test1'), new Date().toISOString(), perms ? JSON.stringify(perms) : null);
  mk('viewer1', ['requests.all', 'reports.view']); mk('editor1', ['requests.edit']); mk('lead1', ['users.manage', 'requests.all', 'requests.edit', 'reports.view']); mk('plain1', null);
  const viewer = await loginAs('viewer1'), editor = await loginAs('editor1'), lead = await loginAs('lead1'), plain = await loginAs('plain1');
  const ref = (await submit({ ...common({ phone: '55540021' }), service: 'workshop', fields: SAMPLES.workshop })).data.receipt.ref;
  const id = db.prepare('SELECT id FROM requests WHERE ref=?').get(ref).id;
  // me يعرض الصلاحيات الفعلية، والموظف الافتراضي كما كان (تعديل + تسجيل)
  assert.deepEqual((await call('GET', '/api/auth/me', null, { cookie: plain })).data.user.perms.sort(), ['requests.create', 'requests.edit', 'shifts.use']);
  assert.equal((await call('GET', '/api/auth/me', null, { cookie: boss })).data.user.perms.includes('users.manage'), true);
  // مشاهد: يرى كل الطلبات والتقارير ولا يعدّل ولا يصدّر ولا يدير
  assert.equal((await call('GET', `/api/staff/requests/${id}`, null, { cookie: viewer })).status, 200);
  assert.equal((await call('PATCH', `/api/staff/requests/${id}`, { next_action: 'x' }, { cookie: viewer })).status, 403);
  assert.equal((await call('GET', '/api/admin/reports/summary', null, { cookie: viewer })).status, 200);
  assert.equal((await call('GET', '/api/admin/export/summary.csv', null, { cookie: viewer })).status, 403);
  assert.equal((await call('GET', '/api/admin/users', null, { cookie: viewer })).status, 403);
  assert.equal((await call('GET', '/api/admin/settings', null, { cookie: viewer })).status, 403);
  // محرّر بلا «عرض الكل»: لا يرى طلبًا مسندًا لغيره؛ ولا يسجّل طلبًا (لا يملك requests.create)
  assert.equal((await call('POST', '/api/staff/requests', { ...common({ phone: '55540022' }), service: 'workshop', fields: SAMPLES.workshop }, { cookie: editor, headers: { 'idempotency-key': key() } })).status, 403);
  // مدير مستخدمين غير مدير النظام: لا ينشئ مديرًا ولا يمنح ما لا يملك ولا يعدّل مديرًا
  assert.equal((await call('POST', '/api/admin/users', { username: 'newadm', display_name: 'مدير جديد', role: 'admin' }, { cookie: lead })).status, 403);
  assert.equal((await call('POST', '/api/admin/users', { username: 'bad1', display_name: 'موظف', perms: ['services.manage'] }, { cookie: lead })).status, 403);
  const okc = await call('POST', '/api/admin/users', { username: 'good1', display_name: 'موظف جيد', perms: ['requests.edit', 'reports.view'] }, { cookie: lead }); assert.equal(okc.status, 201, JSON.stringify(okc.data));
  const bossId = db.prepare("SELECT id FROM users WHERE username='boss'").get().id, leadId = db.prepare("SELECT id FROM users WHERE username='lead1'").get().id;
  assert.equal((await call('PATCH', `/api/admin/users/${bossId}`, { display_name: 'تلاعب' }, { cookie: lead })).status, 403);
  assert.equal((await call('POST', `/api/admin/users/${bossId}/reset`, {}, { cookie: lead })).status, 403);
  assert.equal((await call('PATCH', `/api/admin/users/${leadId}`, { perms: ['users.manage', 'settings.manage'] }, { cookie: lead })).status, 409);
  // المدير يمنح ويسحب، والتغيير يسري فورًا
  const vid = db.prepare("SELECT id FROM users WHERE username='viewer1'").get().id;
  assert.equal((await call('PATCH', `/api/admin/users/${vid}`, { perms: ['requests.all', 'requests.edit', 'reports.view', 'export.data'] }, { cookie: boss })).status, 200);
  assert.equal((await call('GET', '/api/admin/export/summary.csv', null, { cookie: viewer })).status, 200);
  assert.equal((await call('PATCH', `/api/staff/requests/${id}`, { next_action: 'متابعة' }, { cookie: viewer })).status, 200);
  assert.equal((await call('GET', '/api/admin/export/requests.csv?pii=1', null, { cookie: viewer })).status, 403);
  const cat = await call('GET', '/api/admin/perms', null, { cookie: boss }); assert.ok(cat.data.catalog.length >= 15 && cat.data.presets.length >= 3);
});

test('صفحة نماذج خط المباركية تُفتح من /route/ و/route', async () => {
  for (const u of ['/route/', '/route', '/route/data.js']) { const r = await fetch(base + u); assert.equal(r.status, 200, u); }
});

test('حقول بيانات التواصل: إجباري/اختياري/مخفي من لوحة المدير ويطبّقها الخادم', async () => {
  const boss = await loginAs('boss');
  const get = async () => (await call('GET', '/api/admin/common-fields', null, { cookie: boss })).data.fields;
  let f = await get(); assert.equal(f.name.locked, true); assert.equal(f.phone.mode, 'required');
  // الاسم والهاتف لا يتغيران حتى لو أُرسل hidden
  f.name.mode = 'hidden'; f.phone.mode = 'optional'; f.email.mode = 'required'; f.notes.mode = 'hidden'; f.party_type.mode = 'hidden'; f.pref_channel.mode = 'optional'; f.pref_time.label = 'متى نتصل بك؟';
  let r = await call('PUT', '/api/admin/common-fields', { fields: f }, { cookie: boss }); assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.equal(r.data.fields.name.mode, 'required'); assert.equal(r.data.fields.phone.mode, 'required'); assert.equal(r.data.fields.email.mode, 'required');
  const pub = (await call('GET', '/api/public/config')).data; assert.equal(pub.common.notes.mode, 'hidden'); assert.equal(pub.common.pref_time.label, 'متى نتصل بك؟');
  const base = { name: 'عميل إعداد', phone_cc: '965', phone: '55560001', service: 'other', fields: { title: 't', description: 'd' } };
  // البريد صار إجباريًا
  assert.equal((await submit({ ...base })).status, 422);
  const ok = await submit({ ...base, email: 'a@b.co', notes: 'يجب تجاهلها' }); assert.equal(ok.status, 201, JSON.stringify(ok.data));
  const row = db.prepare('SELECT party_type, pref_channel, notes FROM requests WHERE ref=?').get(ok.data.receipt.ref);
  assert.equal(row.party_type, 'individual'); assert.equal(row.pref_channel, 'call'); assert.ok(!row.notes);
  // إخفاء البريد يزيل خيار «بريد إلكتروني» من وسائل التواصل
  f = await get(); f.email.mode = 'hidden'; f.pref_channel.mode = 'required'; f.party_type.mode = 'required'; f.notes.mode = 'optional';
  assert.equal((await call('PUT', '/api/admin/common-fields', { fields: f }, { cookie: boss })).status, 200);
  const pub2 = (await call('GET', '/api/public/config')).data; assert.ok(!pub2.channels.some(c => c.v === 'email'));
  assert.equal((await submit({ ...base, phone: '55560002', pref_channel: 'email', party_type: 'individual' })).status, 422);
  // الموظف العادي لا يستطيع التعديل
  const sara = await loginAs('sara'); assert.equal((await call('PUT', '/api/admin/common-fields', { fields: f }, { cookie: sara })).status, 403);
  // إعادة الإعداد الافتراضي
  f.email.mode = 'optional'; assert.equal((await call('PUT', '/api/admin/common-fields', { fields: f }, { cookie: boss })).status, 200);
});

// ================= الحضور والزوار ولوحة المؤشرات والإعلانات =================
test('الحضور: الزوار الآن بلا بيانات شخصية، والمتصلون من الموظفين للمدير فقط، وإنهاء الجلسة', async () => {
  const boss = await loginAs('boss'), sara = await loginAs('sara');
  const id = i => 'v' + String(i).padStart(14, 'a');
  assert.equal((await call('POST', '/api/public/ping', { id: 'bad id', screen: 'x' })).status, 200); // يُتجاهل بصمت
  for (let i = 0; i < 3; i++) assert.equal((await call('POST', '/api/public/ping', { id: id(i), screen: i === 2 ? 'form' : 'browse', lang: 'en' })).status, 200);
  await call('POST', '/api/public/ping', { id: id(0), screen: 'done' });
  let d = (await call('GET', '/api/admin/dashboard', null, { cookie: boss })).data;
  assert.equal(d.visitors.now, 3); assert.equal(d.visitors.browse, 1); assert.equal(d.visitors.form, 1); assert.equal(d.visitors.done, 1); assert.equal(d.visitors.langs.en, 3);
  assert.ok(d.visitors.today >= 3 && d.visitors.hours.length === 24);
  assert.ok(d.presence.online.some(x => x.username === 'boss')); assert.ok(typeof d.server.uptime === 'number'); assert.ok(d.requests && d.week.length === 7);
  // الموظف بلا صلاحية المركز مرفوض؛ ومعها يرى المؤشرات دون قائمة المتصلين
  assert.equal((await call('GET', '/api/admin/dashboard', null, { cookie: sara })).status, 403);
  db.prepare("UPDATE users SET perms=? WHERE username='sara'").run(JSON.stringify(['dashboard.view', 'announcements.manage']));
  d = (await call('GET', '/api/admin/dashboard', null, { cookie: sara })).data; assert.equal(d.presence, undefined); assert.ok(d.notices);
  // إعلان للزوار والموظفين
  const r = await call('PUT', '/api/admin/announcements', { visitors: { on: true, text: 'الحجز مغلق اليوم', level: 'warn' }, staff: { on: true, text: 'اجتماع الساعة ٥', level: 'info' } }, { cookie: sara }); assert.equal(r.status, 200);
  assert.equal((await call('GET', '/api/public/config')).data.notice.text, 'الحجز مغلق اليوم');
  assert.equal((await call('GET', '/api/staff/live', null, { cookie: boss })).data.notice.text, 'اجتماع الساعة 5');
  await call('PUT', '/api/admin/announcements', { visitors: { on: false, text: '' }, staff: { on: false } }, { cookie: boss }); assert.equal((await call('GET', '/api/public/config')).data.notice, null);
  // إنهاء جلسة (للمدير فقط وبعد إعادة التأكيد)
  db.prepare("INSERT OR IGNORE INTO users(username,display_name,role,pass_hash,created_at) VALUES('kick1','k1','staff',?,?)").run(U.hashPassword('Passw0rd-test1'), new Date().toISOString());
  const omarCk = await loginAs('kick1', { reauth: false }); const p = (await call('GET', '/api/admin/dashboard', null, { cookie: boss })).data.presence;
  const om = p.online.find(x => x.username === 'kick1'); assert.ok(om, 'kick1 online');
  assert.equal((await call('POST', `/api/admin/sessions/${om.sid}/kick`, {}, { cookie: sara })).status, 403);
  assert.equal((await call('POST', `/api/admin/sessions/${om.sid}/kick`, {}, { cookie: boss })).status, 200);
  assert.equal((await call('GET', '/api/auth/me', null, { cookie: omarCk })).data.user, null);
  db.prepare("UPDATE users SET perms=NULL WHERE username='sara'").run();
});

test('مفتاح تفعيل الصلاحيات: عند إطفائه يعمل الجميع بالصلاحية الافتراضية', async () => {
  const boss = await loginAs('boss');
  db.prepare("INSERT OR IGNORE INTO users(username,display_name,role,pass_hash,created_at,perms) VALUES('perm9','p9','staff',?,?,?)").run(U.hashPassword('Passw0rd-test1'), new Date().toISOString(), JSON.stringify(['reports.view', 'requests.all']));
  const ck = await loginAs('perm9'); assert.equal((await call('GET', '/api/admin/reports/summary', null, { cookie: ck })).status, 200);
  assert.equal((await call('PUT', '/api/admin/settings', { perms_enabled: false }, { cookie: boss })).status, 200);
  assert.equal((await call('GET', '/api/admin/reports/summary', null, { cookie: ck })).status, 403);
  assert.equal((await call('PUT', '/api/admin/settings', { perms_enabled: true }, { cookie: boss })).status, 200);
  assert.equal((await call('GET', '/api/admin/reports/summary', null, { cookie: ck })).status, 200);
});

// ---- البصمة (WebAuthn): مُصادِق برمجي يولّد مفتاح P-256 ويوقّع كما يفعل الجهاز ----
const nodeCrypto = require('crypto');
function cborEnc(v) {
  const head = (mt, n) => n < 24 ? Buffer.from([mt << 5 | n]) : n < 256 ? Buffer.from([mt << 5 | 24, n]) : (() => { const b = Buffer.alloc(3); b[0] = mt << 5 | 25; b.writeUInt16BE(n, 1); return b; })();
  if (typeof v === 'number') return v >= 0 ? head(0, v) : head(1, -1 - v);
  if (Buffer.isBuffer(v)) return Buffer.concat([head(2, v.length), v]);
  if (typeof v === 'string') { const b = Buffer.from(v); return Buffer.concat([head(3, b.length), b]); }
  if (v instanceof Map) return Buffer.concat([head(5, v.size), ...[...v].flatMap(([k, x]) => [cborEnc(k), cborEnc(x)])]);
  throw new Error('type');
}
function softAuthenticator(origin) {
  const { privateKey, publicKey } = nodeCrypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }); const jwk = publicKey.export({ format: 'jwk' });
  const credId = nodeCrypto.randomBytes(20), rpHash = nodeCrypto.createHash('sha256').update(new URL(origin).hostname).digest(); let count = 0;
  const flags = (at) => Buffer.from([0x01 | 0x04 | (at ? 0x40 : 0)]), cnt = () => { const b = Buffer.alloc(4); b.writeUInt32BE(++count); return b; };
  const cd = (type, challenge) => Buffer.from(JSON.stringify({ type, challenge, origin, crossOrigin: false }));
  return {
    create(opt) {
      const cose = cborEnc(new Map([[1, 2], [3, -7], [-1, 1], [-2, Buffer.from(jwk.x, 'base64url')], [-3, Buffer.from(jwk.y, 'base64url')]]));
      const len = Buffer.alloc(2); len.writeUInt16BE(credId.length);
      const authData = Buffer.concat([rpHash, flags(true), cnt(), Buffer.alloc(16), len, credId, cose]);
      return { id: credId.toString('base64url'), clientDataJSON: cd('webauthn.create', opt.challenge).toString('base64url'), attestationObject: cborEnc(new Map([['fmt', 'none'], ['attStmt', new Map()], ['authData', authData]])).toString('base64url'), transports: ['internal'], name: 'iPhone' };
    },
    get(opt, tamper) {
      const ad = Buffer.concat([rpHash, flags(false), cnt()]), c = cd('webauthn.get', opt.challenge);
      const sig = nodeCrypto.sign('sha256', Buffer.concat([ad, nodeCrypto.createHash('sha256').update(c).digest()]), { key: privateKey, dsaEncoding: 'der' });
      if (tamper) sig[sig.length - 1] ^= 1;
      return { id: credId.toString('base64url'), clientDataJSON: c.toString('base64url'), authenticatorData: ad.toString('base64url'), signature: sig.toString('base64url') };
    },
  };
}
test('البصمة: تسجيل الجهاز ثم تأكيد الإجراءات والدخول بها، ورفض التوقيع المزوّر', async () => {
  db.prepare("INSERT OR IGNORE INTO users(username,display_name,role,pass_hash,created_at) VALUES('bio1','بصمة','staff',?,?)").run(U.hashPassword('Passw0rd-test1'), new Date().toISOString());
  const origin = base, O = { headers: { origin } };
  let ck = await loginAs('bio1', { reauth: false });
  // التسجيل يتطلب تأكيد الهوية أولًا
  assert.equal((await call('POST', '/api/auth/passkey/register/options', {}, { cookie: ck, ...O })).status, 403);
  assert.equal((await call('POST', '/api/auth/reauth', { password: 'Passw0rd-test1' }, { cookie: ck })).status, 200);
  const dev = softAuthenticator(origin);
  const ro = (await call('POST', '/api/auth/passkey/register/options', {}, { cookie: ck, ...O })).data; assert.ok(ro.challenge && ro.rp.id === '127.0.0.1');
  const reg = await call('POST', '/api/auth/passkey/register', dev.create(ro), { cookie: ck, ...O }); assert.equal(reg.status, 200, JSON.stringify(reg.data)); assert.equal(reg.data.count, 1);
  // إعادة استخدام نفس التحدي مرفوضة
  assert.equal((await call('POST', '/api/auth/passkey/register', dev.create(ro), { cookie: ck, ...O })).status, 400);
  // انتهاء التأكيد ⇒ الخادم يطلب التأكيد ويخبر أن البصمة متاحة
  db.prepare("UPDATE sessions SET reauth_until=NULL WHERE user_id=(SELECT id FROM users WHERE username='bio1')").run();
  const need = await call('DELETE', '/api/auth/passkeys/zzz', null, { cookie: ck }); assert.equal(need.status, 403); assert.equal(need.data.passkey, true);
  // تأكيد بالبصمة: توقيع مزوّر مرفوض، والصحيح يفتح نافذة التأكيد
  let go = (await call('POST', '/api/auth/passkey/reauth/options', {}, { cookie: ck, ...O })).data;
  assert.equal((await call('POST', '/api/auth/passkey/reauth', dev.get(go, true), { cookie: ck, ...O })).status, 401);
  go = (await call('POST', '/api/auth/passkey/reauth/options', {}, { cookie: ck, ...O })).data;
  assert.equal((await call('POST', '/api/auth/passkey/reauth', dev.get(go), { cookie: ck, ...O })).status, 200);
  assert.equal((await call('DELETE', '/api/auth/passkeys/zzz', null, { cookie: ck })).status, 404); // تجاوز التأكيد
  // مصدر مختلف مرفوض
  assert.equal((await call('POST', '/api/auth/passkey/reauth/options', {}, { cookie: ck, headers: { origin: 'https://evil.example' } })).status, 403);
  // الدخول بالبصمة دون كلمة مرور
  const lo = (await call('POST', '/api/auth/passkey/login/options', {}, O)).data;
  const li = await call('POST', '/api/auth/passkey/login', dev.get(lo), O); assert.equal(li.status, 200, JSON.stringify(li.data)); assert.equal(li.data.user.username, 'bio1');
  const ck2 = li.res.headers.get('set-cookie').split(';')[0]; assert.equal((await call('GET', '/api/auth/me', null, { cookie: ck2 })).data.user.passkeys, 1);
  // المدير يطفئ الميزة ⇒ مرفوضة
  const boss = await loginAs('boss'); assert.equal((await call('PUT', '/api/admin/settings', { passkeys_enabled: false }, { cookie: boss })).status, 200);
  assert.equal((await call('POST', '/api/auth/passkey/login/options', {}, O)).status, 403);
  await call('PUT', '/api/admin/settings', { passkeys_enabled: true }, { cookie: boss });
  // المدير يزيل بصمات موظف فقد جهازه
  const uid = db.prepare("SELECT id FROM users WHERE username='bio1'").get().id;
  assert.equal((await call('DELETE', `/api/admin/users/${uid}/passkeys`, null, { cookie: boss })).data.removed, 1);
  const lo2 = (await call('POST', '/api/auth/passkey/login/options', {}, O)).data; assert.equal((await call('POST', '/api/auth/passkey/login', dev.get(lo2), O)).status, 401);
});

test('الفريق: مناوبة وتسليم، توزيع تلقائي للمناوب الأقل حملًا، أداء الفريق، والردود الجاهزة', async () => {
  const boss = await loginAs('boss');
  db.prepare("INSERT OR IGNORE INTO users(username,display_name,role,pass_hash,created_at) VALUES('duty1','مناوب ١','staff',?,?)").run(U.hashPassword('Passw0rd-test1'), new Date().toISOString());
  db.prepare("INSERT OR IGNORE INTO users(username,display_name,role,pass_hash,created_at,perms) VALUES('view1','مشاهد','staff',?,?,?)").run(U.hashPassword('Passw0rd-test1'), new Date().toISOString(), JSON.stringify(['requests.all']));
  const d1 = await loginAs('duty1', { reauth: false }), v1 = await loginAs('view1', { reauth: false });
  // المشاهد بلا صلاحية المناوبة
  assert.equal((await call('POST', '/api/staff/shift/start', {}, { cookie: v1 })).status, 403);
  // بدء مناوبة (مرتين = نفس المناوبة)
  const s1 = (await call('POST', '/api/staff/shift/start', { station: 'الكاونتر' }, { cookie: d1 })).data.current; assert.equal(s1.station, 'الكاونتر');
  assert.equal((await call('POST', '/api/staff/shift/start', {}, { cookie: d1 })).data.current.id, s1.id);
  let sh = (await call('GET', '/api/staff/shift', null, { cookie: d1 })).data; assert.ok(sh.on_duty.some(x => x.name === 'مناوب ١'));
  // التوزيع التلقائي: طلب جديد من الزائر يذهب للمناوب
  assert.equal((await call('PUT', '/api/admin/settings', { auto_assign: true }, { cookie: boss })).status, 200);
  const r = await submit({ service: 'other', ...common({ phone: '55588001' }), fields: SAMPLES.other }); assert.equal(r.status, 201);
  const uid = db.prepare("SELECT id FROM users WHERE username='duty1'").get().id;
  assert.equal(db.prepare('SELECT assigned_to FROM requests WHERE ref=?').get(r.data.receipt.ref).assigned_to, uid);
  await call('PUT', '/api/admin/settings', { auto_assign: false }, { cookie: boss });
  // أداء الفريق للمشرف فقط
  assert.equal((await call('GET', '/api/admin/team', null, { cookie: d1 })).status, 403);
  const t = (await call('GET', '/api/admin/team', null, { cookie: boss })).data; const me = t.people.find(p => p.uid === uid); assert.ok(me.on_duty && me.open >= 1);
  // إنهاء المناوبة مع ملاحظة تسليم تظهر للزملاء
  assert.equal((await call('POST', '/api/staff/shift/end', { note: 'الطابعة تحتاج ورقًا' }, { cookie: d1 })).status, 200);
  assert.equal((await call('POST', '/api/staff/shift/end', {}, { cookie: d1 })).status, 409);
  sh = (await call('GET', '/api/staff/shift', null, { cookie: d1 })).data; assert.equal(sh.current, null); assert.equal(sh.handover[0].note, 'الطابعة تحتاج ورقًا');
  const rep = (await call('GET', '/api/admin/shifts', null, { cookie: boss })).data; assert.ok(rep.people.some(p => p.uid === uid));
  // الردود الجاهزة: إدارة للمشرف، واستخدام للموظف مع تعبئة المتغيرات
  assert.equal((await call('POST', '/api/admin/templates', { title: 'x', body: 'y' }, { cookie: d1 })).status, 403);
  const tid = (await call('POST', '/api/admin/templates', { title: 'تجربة', body: 'أهلًا {name} — {ref}' }, { cookie: boss })).data.id; assert.ok(tid);
  const list = (await call('GET', '/api/staff/templates', null, { cookie: d1 })).data.items; assert.ok(list.length >= 5);
  const rid = db.prepare('SELECT id FROM requests WHERE ref=?').get(r.data.receipt.ref).id;
  const m = (await call('GET', `/api/staff/requests/${rid}/message?t=${tid}`, null, { cookie: d1 })).data; assert.equal(m.text, `أهلًا عميل تجريبي — ${r.data.receipt.ref}`);
  assert.equal((await call('DELETE', `/api/admin/templates/${tid}`, null, { cookie: boss })).status, 200);
});

test('الإعلانات المنبثقة: إدارة كاملة، جدولة وجمهور وترجمات، إحصاءات، ومنع الروابط الخطرة', async () => {
  const boss = await loginAs('boss'); db.prepare("INSERT OR IGNORE INTO users(username,display_name,role,pass_hash,created_at) VALUES('pop1','p1','staff',?,?)").run(U.hashPassword('Passw0rd-test1'), new Date().toISOString()); const plain = await loginAs('pop1', { reauth: false });
  assert.equal((await call('GET', '/api/admin/popups', null, { cookie: plain })).status, 403);
  assert.equal((await call('POST', '/api/admin/popups', { title: 'x', cta_text: 'اضغط', cta_url: 'javascript:alert(1)' }, { cookie: boss })).status, 422);
  assert.equal((await call('POST', '/api/admin/popups', { title: '' }, { cookie: boss })).status, 422);
  const mk = async b => (await call('POST', '/api/admin/popups', b, { cookie: boss })).data.id;
  const v = await mk({ title: 'مرحبًا بالزوار', body: 'نص', theme: 'bus', audience: 'visitors', cta_text: 'ابدأ', cta_url: '#/new', tr: { en: { title: 'Welcome', body: 'Body' }, xx: { title: 'bad' } } });
  const st = await mk({ title: 'للموظفين فقط', audience: 'staff', theme: 'gold' });
  const future = await mk({ title: 'مجدول', audience: 'all', starts_at: new Date(Date.now() + 36e5).toISOString() });
  const past = await mk({ title: 'منتهٍ', audience: 'all', ends_at: new Date(Date.now() - 1e3).toISOString(), starts_at: new Date(Date.now() - 36e5).toISOString() });
  const off = await mk({ title: 'متوقف', audience: 'all', active: false });
  // الزائر يرى المفعّل الحالي فقط، بترجمته، بلا حقول إدارية
  await call('PUT', '/api/admin/settings', { accepting: true }, { cookie: boss });
  const pub = (await call('GET', '/api/public/config')).data.popups; const titles = pub.map(p => p.title);
  assert.ok(titles.includes('مرحبًا بالزوار')); for (const t of ['للموظفين فقط', 'مجدول', 'منتهٍ', 'متوقف']) assert.ok(!titles.includes(t), t);
  const mine = pub.find(p => p.id === v); assert.equal(mine.tr.en.title, 'Welcome'); assert.equal(mine.tr.xx, undefined); assert.equal(mine.views, undefined);
  // الموظف يرى إعلانات الموظفين فقط
  const staffList = (await call('GET', '/api/staff/popups', null, { cookie: plain })).data.items.map(p => p.title); assert.ok(staffList.includes('للموظفين فقط') && !staffList.includes('مرحبًا بالزوار'));
  // إحصاءات الظهور والنقر (عامة وبلا بيانات)
  assert.equal((await call('POST', `/api/public/popup/${v}/view`, {})).status, 200); assert.equal((await call('POST', `/api/public/popup/${v}/click`, {})).status, 200);
  assert.equal((await call('POST', `/api/public/popup/${v}/hack`, {})).status, 400); assert.equal((await call('POST', `/api/public/popup/${off}/view`, {})).status, 404);
  const row = (await call('GET', '/api/admin/popups', null, { cookie: boss })).data.items.find(p => p.id === v); assert.equal(row.views, 1); assert.equal(row.clicks, 1);
  // إيقاف فوري ينعكس على الزوار، ثم تعديل وحذف ونسخ
  await call('POST', `/api/admin/popups/${v}/toggle`, { active: false }, { cookie: boss }); assert.ok(!(await call('GET', '/api/public/config')).data.popups.some(p => p.id === v));
  assert.equal((await call('PUT', `/api/admin/popups/${v}`, { title: 'معدّل', active: true }, { cookie: boss })).status, 200);
  const dup = (await call('POST', `/api/admin/popups/${v}/duplicate`, {}, { cookie: boss })).data.id; assert.ok(dup && dup !== v);
  for (const id of [v, st, future, past, off, dup]) assert.equal((await call('DELETE', `/api/admin/popups/${id}`, null, { cookie: boss })).status, 200);
});

test('الأيقونات: للإدارات والخدمات الجديدة، مع رفض الوسوم والنصوص', async () => {
  const boss = await loginAs('boss');
  const mk = async b => (await call('POST', '/api/admin/departments', b, { cookie: boss }));
  const r1 = await mk({ name: 'إدارة الأيقونات', icon: '🧪' }); assert.equal(r1.status, 201);
  const r2 = await mk({ name: 'إدارة سيئة', icon: '<img src=x>' }); assert.equal(r2.status, 201);
  const list = (await call('GET', '/api/admin/departments', null, { cookie: boss })).data.departments;
  assert.equal(list.find(d => d.name === 'إدارة الأيقونات').icon, '🧪'); assert.equal(list.find(d => d.name === 'إدارة سيئة').icon, null);
  assert.equal((await call('PATCH', `/api/admin/departments/${r1.data.id}`, { icon: '🚀🚀🚀' }, { cookie: boss })).status, 200);
  assert.equal((await call('GET', '/api/admin/departments', null, { cookie: boss })).data.departments.find(d => d.id === r1.data.id).icon, '🚀🚀');
  assert.ok('icon' in (await call('GET', '/api/staff/config', null, { cookie: boss })).data.departments[0]);
  // خدمة جديدة بأيقونة مختارة، وأخرى بأيقونة نصية تُستبدل بالافتراضية
  const cur = (await call('GET', '/api/admin/services', null, { cookie: boss })).data.services;
  const put = await call('PUT', '/api/admin/services', { services: [...cur, { custom: true, label: 'خدمة بأيقونة', icon: '🏆', dept_id: r1.data.id, fields: [] }, { custom: true, label: 'خدمة بنص', icon: 'abc<b>', dept_id: r1.data.id, fields: [] }] }, { cookie: boss });
  assert.equal(put.status, 200, JSON.stringify(put.data));
  const pub = (await call('GET', '/api/public/config')).data.services; assert.equal(pub.find(s => s.label === 'خدمة بأيقونة').icon, '🏆'); assert.equal(pub.find(s => s.label === 'خدمة بنص').icon, '📋');
  await call('PUT', '/api/admin/services', { services: cur }, { cookie: boss });
});

test('الترجمة التلقائية للإعلانات: مزوّد احتياطي، فشل جزئي، حماية الصلاحية', async () => {
  const TRN = require('../server/translate'); const boss = await loginAs('boss');
  db.prepare("INSERT OR IGNORE INTO users(username,display_name,role,pass_hash,created_at) VALUES('trn1','t1','staff',?,?)").run(U.hashPassword('Passw0rd-test1'), new Date().toISOString());
  const plain = await loginAs('trn1', { reauth: false });
  assert.equal((await call('POST', '/api/admin/popups/translate', { title: 'x', langs: ['en'] }, { cookie: plain })).status, 403);
  // المزوّد الأول يفشل دائمًا، والثاني يعمل إلا للغة السنهالية
  const calls = []; TRN.setProviders([async () => { throw new Error('blocked'); }, async (t, l) => { calls.push(l); if (l === 'si') throw new Error('x'); return `[${l}] ${t}`; }]);
  const r = await call('POST', '/api/admin/popups/translate', { title: 'مرحبًا', body: 'نص الإعلان', cta_text: '', langs: ['en', 'ta', 'si', 'xx'] }, { cookie: boss });
  assert.equal(r.status, 200); assert.equal(r.data.tr.en.title, '[en] مرحبًا'); assert.equal(r.data.tr.ta.body, '[ta] نص الإعلان'); assert.equal(r.data.tr.en.cta_text, ''); assert.deepEqual(r.data.failed, ['si']); assert.ok(!r.data.tr.xx);
  assert.equal((await call('POST', '/api/admin/popups/translate', { title: '', langs: ['en'] }, { cookie: boss })).status, 422);
  // تخزين مؤقت: نفس الطلب لا يعيد الاتصال بالمزوّد
  const n = calls.length; await call('POST', '/api/admin/popups/translate', { title: 'مرحبًا', body: 'نص الإعلان', langs: ['en'] }, { cookie: boss }); assert.equal(calls.length, n);
  // فشل كل المزوّدين: لا خطأ 500، بل قائمة فاشلة
  TRN.setProviders([async () => { throw new Error('off'); }]); const f = await call('POST', '/api/admin/popups/translate', { title: 'جديد', langs: ['en'] }, { cookie: boss }); assert.equal(f.status, 200); assert.deepEqual(f.data.failed, ['en']); assert.deepEqual(f.data.tr, {});
});

test('الملء التلقائي للترجمات في الخلفية: يكمّل الناقص فقط ويحفظ اليدوي', async () => {
  const POP = require('../server/popups'); const boss = await loginAs('boss');
  const id = (await call('POST', '/api/admin/popups', { title: 'باص ال VIP', body: 'نص', audience: 'visitors', tr: { en: { title: 'VIP Bus', body: 'manual' } } }, { cookie: boss })).data.id;
  const n = await POP.autoFill(async (f, langs) => ({ tr: Object.fromEntries(langs.map(l => [l, { title: `(${l}) ${f.title}`, body: `(${l}) ${f.body}`, cta_text: '' }])), failed: [] }));
  assert.ok(n >= 6); const row = (await call('GET', '/api/admin/popups', null, { cookie: boss })).data.items.find(p => p.id === id);
  assert.equal(row.tr.en.body, 'manual'); assert.equal(row.tr.ta.title, '(ta) باص ال VIP'); assert.equal(Object.keys(row.tr).length, 7);
  await call('DELETE', `/api/admin/popups/${id}`, null, { cookie: boss });
});
