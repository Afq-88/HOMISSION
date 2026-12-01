'use strict';
// مفاتيح المرور (WebAuthn): بصمة الوجه أو الإصبع أو قفل الجهاز بدل كتابة كلمة المرور ورمز التحقق في كل تأكيد.
// التحقق كامل على الخادم بلا مكتبات خارجية: CBOR + ES256/RS256 عبر node:crypto. لا نخزّن أي بيانات حيوية؛ البصمة لا تغادر جهاز الموظف.
const crypto = require('crypto');
const { db } = require('./db');

db.exec(`CREATE TABLE IF NOT EXISTS passkeys (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  jwk TEXT NOT NULL,
  alg INTEGER NOT NULL,
  sign_count INTEGER NOT NULL DEFAULT 0,
  transports TEXT,
  created_at TEXT NOT NULL,
  last_used TEXT
)`);

const b64u = buf => Buffer.from(buf).toString('base64url');
const unb64u = s => { if (typeof s !== 'string' || !/^[A-Za-z0-9_-]{1,4096}$/.test(s)) throw new Error('ترميز غير صالح'); return Buffer.from(s, 'base64url'); };
const sha = b => crypto.createHash('sha256').update(b).digest();

// ---- CBOR (الحد الأدنى اللازم لـ WebAuthn) ----
function cbor(buf) {
  let i = 0;
  const len = ai => { if (ai < 24) return ai; if (ai === 24) return buf[i++]; if (ai === 25) { const v = buf.readUInt16BE(i); i += 2; return v; } if (ai === 26) { const v = buf.readUInt32BE(i); i += 4; return v; } throw new Error('CBOR غير مدعوم'); };
  function item(depth) {
    if (depth > 12 || i >= buf.length) throw new Error('CBOR تالف');
    const b = buf[i++], mt = b >> 5, ai = b & 31;
    if (mt === 7) { if (ai === 20) return false; if (ai === 21) return true; if (ai === 22 || ai === 23) return null; throw new Error('CBOR غير مدعوم'); }
    const n = len(ai);
    switch (mt) {
      case 0: return n;
      case 1: return -1 - n;
      case 2: { if (i + n > buf.length) throw new Error('CBOR تالف'); const v = buf.subarray(i, i + n); i += n; return v; }
      case 3: { if (i + n > buf.length) throw new Error('CBOR تالف'); const v = buf.toString('utf8', i, i + n); i += n; return v; }
      case 4: { const a = []; for (let k = 0; k < n; k++) a.push(item(depth + 1)); return a; }
      case 5: { const m = new Map(); for (let k = 0; k < n; k++) { const key = item(depth + 1); m.set(key, item(depth + 1)); } return m; }
      default: throw new Error('CBOR غير مدعوم');
    }
  }
  const v = item(0); return { value: v, end: i };
}

function parseAuthData(ad) {
  if (ad.length < 37) throw new Error('بيانات المصادقة قصيرة');
  const out = { rpIdHash: ad.subarray(0, 32), flags: ad[32], up: !!(ad[32] & 1), uv: !!(ad[32] & 4), at: !!(ad[32] & 64), signCount: ad.readUInt32BE(33) };
  if (out.at) {
    let p = 37 + 16; const idLen = ad.readUInt16BE(p); p += 2;
    out.credId = ad.subarray(p, p + idLen); p += idLen;
    const { value, end } = cbor(ad.subarray(p)); out.cose = value; out.coseEnd = p + end;
  }
  return out;
}
function coseToJwk(m) {
  if (!(m instanceof Map)) throw new Error('مفتاح غير صالح');
  const kty = m.get(1), alg = m.get(3);
  if (kty === 2 && alg === -7 && m.get(-1) === 1) return { alg: -7, jwk: { kty: 'EC', crv: 'P-256', x: b64u(m.get(-2)), y: b64u(m.get(-3)) } };
  if (kty === 3 && alg === -257) return { alg: -257, jwk: { kty: 'RSA', n: b64u(m.get(-1)), e: b64u(m.get(-2)) } };
  throw new Error('نوع المفتاح غير مدعوم');
}
function verifySig(alg, jwkObj, data, sig) {
  const key = crypto.createPublicKey({ key: jwkObj, format: 'jwk' });
  if (alg === -7) return crypto.verify('sha256', data, { key, dsaEncoding: 'der' }, sig);
  if (alg === -257) return crypto.verify('sha256', data, { key, padding: crypto.constants.RSA_PKCS1_PADDING }, sig);
  return false;
}

// ---- التحديات: لمرة واحدة، صالحة دقيقتين، مربوطة بالغرض (والمستخدم/الجلسة إن وُجدا) ----
const challenges = new Map();
function newChallenge(kind, bind) {
  const now = Date.now(); for (const [k, v] of challenges) if (v.exp < now) challenges.delete(k);
  if (challenges.size > 5000) throw new Error('ضغط كبير، حاول بعد قليل');
  const c = b64u(crypto.randomBytes(32)); challenges.set(c, { kind, bind: bind || null, exp: now + 120e3 }); return c;
}
function takeChallenge(c, kind, bind) {
  const v = challenges.get(c); challenges.delete(c);
  return !!v && v.exp >= Date.now() && v.kind === kind && (v.bind || null) === (bind || null);
}

// المصدر وهوية الموقع (rpId) من الطلب نفسه: يعمل على localhost وعلى نطاق ts.net أو أي نطاق رسمي لاحقًا
function rpOf(req) {
  const origin = String(req.headers.origin || ''); let u; try { u = new URL(origin); } catch { throw new Error('مصدر الطلب مفقود'); }
  if (u.host !== req.headers.host) throw new Error('مصدر الطلب غير مطابق');
  return { origin: u.origin, rpId: u.hostname };
}
function checkClientData(b64, type, kind, bind, rp) {
  const raw = unb64u(b64); let cd; try { cd = JSON.parse(raw.toString('utf8')); } catch { throw new Error('بيانات العميل تالفة'); }
  if (cd.type !== type) throw new Error('نوع العملية غير صحيح');
  if (cd.origin !== rp.origin) throw new Error('المصدر غير مطابق');
  if (!takeChallenge(cd.challenge, kind, bind)) throw new Error('انتهت صلاحية الطلب، أعد المحاولة');
  return raw;
}
const handleOf = uid => b64u(sha(Buffer.from('talabak-user:' + uid)).subarray(0, 16));

const listFor = uid => db.prepare('SELECT id, name, created_at, last_used, transports FROM passkeys WHERE user_id=? ORDER BY created_at').all(uid);
const countFor = uid => db.prepare('SELECT COUNT(*) n FROM passkeys WHERE user_id=?').get(uid).n;

function registerOptions(req, user) {
  const rp = rpOf(req), ex = db.prepare('SELECT id, transports FROM passkeys WHERE user_id=?').all(user.id);
  if (ex.length >= 10) throw new Error('الحد الأقصى ١٠ أجهزة لكل مستخدم');
  return { challenge: newChallenge('reg', 'u' + user.id), rp: { name: 'طلبك معنا — KPTC', id: rp.rpId }, user: { id: handleOf(user.id), name: user.username, displayName: user.display_name },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], timeout: 90000, attestation: 'none',
    authenticatorSelection: { residentKey: 'preferred', requireResidentKey: false, userVerification: 'required' },
    excludeCredentials: ex.map(x => ({ type: 'public-key', id: x.id, transports: JSON.parse(x.transports || '[]') })) };
}
function register(req, user, body) {
  const rp = rpOf(req);
  checkClientData(body.clientDataJSON, 'webauthn.create', 'reg', 'u' + user.id, rp);
  const att = cbor(unb64u(body.attestationObject)).value; if (!(att instanceof Map)) throw new Error('بيانات التسجيل تالفة');
  const ad = parseAuthData(att.get('authData'));
  if (!ad.rpIdHash.equals(sha(rp.rpId))) throw new Error('الموقع غير مطابق');
  if (!ad.up || !ad.uv) throw new Error('يلزم التحقق بالبصمة أو قفل الجهاز');
  if (!ad.at || !ad.credId || !ad.credId.length) throw new Error('لا يوجد مفتاح في الرد');
  const id = b64u(ad.credId); if (id !== body.id) throw new Error('معرّف المفتاح غير مطابق');
  const { alg, jwk } = coseToJwk(ad.cose); crypto.createPublicKey({ key: jwk, format: 'jwk' }); // يتأكد أنه مفتاح صالح
  if (db.prepare('SELECT 1 FROM passkeys WHERE id=?').get(id)) throw new Error('هذا الجهاز مسجّل مسبقًا');
  const tr = Array.isArray(body.transports) ? body.transports.filter(t => /^[a-z-]{2,20}$/.test(t)).slice(0, 6) : [];
  const name = String(body.name || 'جهازي').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 40) || 'جهازي';
  db.prepare('INSERT INTO passkeys(id,user_id,name,jwk,alg,sign_count,transports,created_at) VALUES(?,?,?,?,?,?,?,?)').run(id, user.id, name, JSON.stringify(jwk), alg, ad.signCount, JSON.stringify(tr), new Date().toISOString());
  return { id, name };
}
// خيارات التأكيد: للمستخدم الحالي (تأكيد إجراء) أو لأي مستخدم (الدخول بمفتاح مخزّن على الجهاز)
function getOptions(req, user, kind) {
  const rp = rpOf(req), bind = kind === 'reauth' ? 's' + user.sth : null;
  const allow = user ? db.prepare('SELECT id, transports FROM passkeys WHERE user_id=?').all(user.id) : [];
  if (user && !allow.length) throw new Error('لا توجد بصمة مسجّلة لهذا الحساب');
  return { challenge: newChallenge(kind, bind), rpId: rp.rpId, timeout: 60000, userVerification: 'required', allowCredentials: allow.map(x => ({ type: 'public-key', id: x.id, transports: JSON.parse(x.transports || '[]') })) };
}
function verifyAssertion(req, body, kind, user) {
  const rp = rpOf(req), bind = kind === 'reauth' ? 's' + user.sth : null;
  const pk = db.prepare('SELECT * FROM passkeys WHERE id=?').get(String(body.id || ''));
  const cdRaw = checkClientData(body.clientDataJSON, 'webauthn.get', kind, bind, rp); // يُستهلك التحدي حتى لو فشل ما بعده
  if (!pk || (user && pk.user_id !== user.id)) throw new Error('هذه البصمة غير مسجّلة لهذا الحساب');
  const adRaw = unb64u(body.authenticatorData), ad = parseAuthData(adRaw);
  if (!ad.rpIdHash.equals(sha(rp.rpId))) throw new Error('الموقع غير مطابق');
  if (!ad.up || !ad.uv) throw new Error('يلزم التحقق بالبصمة أو قفل الجهاز');
  if (body.userHandle && body.userHandle !== handleOf(pk.user_id)) throw new Error('المستخدم غير مطابق');
  if (!verifySig(pk.alg, JSON.parse(pk.jwk), Buffer.concat([adRaw, sha(cdRaw)]), unb64u(body.signature))) throw new Error('التوقيع غير صحيح');
  if (ad.signCount && pk.sign_count && ad.signCount <= pk.sign_count) throw new Error('رُفض المفتاح: يبدو أنه منسوخ');
  db.prepare('UPDATE passkeys SET sign_count=?, last_used=? WHERE id=?').run(ad.signCount, new Date().toISOString(), pk.id);
  return pk;
}
const remove = (uid, id) => db.prepare('DELETE FROM passkeys WHERE user_id=? AND id=?').run(uid, id).changes;
const removeAll = uid => db.prepare('DELETE FROM passkeys WHERE user_id=?').run(uid).changes;
const rename = (uid, id, name) => db.prepare('UPDATE passkeys SET name=? WHERE user_id=? AND id=?').run(String(name || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 40) || 'جهازي', uid, id).changes;

module.exports = { registerOptions, register, getOptions, verifyAssertion, listFor, countFor, remove, removeAll, rename, cbor, handleOf, _challenges: challenges };
