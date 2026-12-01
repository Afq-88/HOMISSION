'use strict';
// ترجمة نصوص الإعلانات تلقائيًا بلا مفتاح: Google (نقطة الترجمة المفتوحة) ثم MyMemory احتياطًا.
// يُرسل نص الإعلان فقط (عنوان/نص/زر) — لا بيانات زوار ولا موظفين. النتائج تُحفظ مؤقتًا لتخفيف الطلبات.
const CODE = { fil: 'tl' }, MAX = 700, cache = new Map();
const code = l => CODE[l] || l;
async function google(text, lang) {
  const u = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=${code(lang)}&dt=t&q=${encodeURIComponent(text)}`;
  const r = await fetch(u, { signal: AbortSignal.timeout(8000), headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) throw new Error('google ' + r.status);
  const j = await r.json(); const out = Array.isArray(j[0]) ? j[0].map(x => x && x[0]).filter(Boolean).join('') : '';
  if (!out) throw new Error('google empty'); return out;
}
async function mymemory(text, lang) {
  const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=ar|${code(lang)}`, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('mymemory ' + r.status); const j = await r.json(); const out = j && j.responseData && j.responseData.translatedText;
  if (!out || j.responseStatus && +j.responseStatus !== 200 || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(out)) throw new Error('mymemory bad'); return out;
}
let providers = [google, mymemory];
const setProviders = p => { providers = p; cache.clear(); };
async function one(text, lang) {
  text = String(text || '').trim().slice(0, MAX); if (!text) return '';
  const k = lang + '|' + text; if (cache.has(k)) return cache.get(k);
  let last; for (const p of providers) { try { const out = String(await p(text, lang)).trim(); if (out) { if (cache.size > 800) cache.clear(); cache.set(k, out); return out; } } catch (e) { last = e; } }
  throw last || new Error('no provider');
}
// يترجم الحقول الثلاثة للغات المطلوبة؛ لغة تفشل لا تُسقط البقية
async function popup(fields, langs) {
  const tr = {}, failed = [];
  await Promise.all(langs.map(async l => { try { const [title, body, cta_text] = await Promise.all([one(fields.title, l), one(fields.body, l), one(fields.cta_text, l)]); tr[l] = { title, body, cta_text }; } catch { failed.push(l); } }));
  return { tr, failed };
}
module.exports = { popup, one, setProviders };
