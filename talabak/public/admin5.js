/* صفحة الإعلانات المنبثقة: إنشاء وتعديل وجدولة ومعاينة حيّة وإحصاءات، للزوار أو الموظفين أو الجميع. */
(function () {
  'use strict';
  const ST = window.ST, esc = ST.esc, app = ST.app, R = ST.routes;
  const AR = '٠١٢٣٤٥٦٧٨٩', nar = n => String(n).replace(/\d/g, d => AR[d]);
  ST.ROUTE_PERM['admin/popups'] = 'announcements.manage';
  const THEMES = { aurora: ['شفق', 'linear-gradient(135deg,#2a2c90,#5b3fb6)'], festival: ['احتفال', 'linear-gradient(135deg,#ff5a8a,#7c3fd6)'], bus: ['الحافلة', 'linear-gradient(#2c2f9a,#ff9a5a)'], gold: ['ذهبي', 'linear-gradient(135deg,#ffe27a,#e0a100)'], alert: ['تنبيه', 'linear-gradient(135deg,#e03a2e,#a8160f)'], night: ['ليل', 'linear-gradient(#080b2e,#1b1f6b)'] };
  const AUD = { visitors: ['الزوار', '🌐'], staff: ['الموظفون', '🧑‍💼'], all: ['الجميع', '👥'] };
  const FREQ = { session: ['مرة لكل جلسة', 'يظهر عند أول دخول ثم لا يتكرر حتى يغلق الزائر المتصفح'], daily: ['مرة كل يوم', 'مرة واحدة يوميًا لكل جهاز'], once: ['مرة واحدة فقط', 'لا يراه الشخص نفسه مجددًا أبدًا (إلا إن عدّلتَ الإعلان)'], always: ['عند كل دخول', 'يظهر في كل مرة تُفتح الصفحة'] };
  const LANGN = { en: 'English', ur: 'اردو', hi: 'हिन्दी', bn: 'বাংলা', fil: 'Filipino', si: 'සිංහල', ta: 'தமிழ்' };
  const ICONS = ['🎉', '🚌', '⭐', '📣', '⚠️', '🎁', '🕓', '🔥', '✨', '🌙', '🏆', '📍'];
  const fmt = iso => { if (!iso) return ''; try { return new Date(iso).toLocaleString('ar-KW-u-nu-arab', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kuwait' }); } catch { return ''; } };
  const toLocal = iso => { if (!iso) return ''; const d = new Date(new Date(iso).getTime() + 3 * 3600e3); return d.toISOString().slice(0, 16); }; // بتوقيت الكويت
  const fromLocal = v => v ? new Date(v + ':00+03:00').toISOString() : null;
  function status(p) { const n = Date.now(); if (!p.active) return ['off', 'متوقف']; if (p.starts_at && Date.parse(p.starts_at) > n) return ['soon', 'مجدول']; if (p.ends_at && Date.parse(p.ends_at) <= n) return ['end', 'منتهٍ']; return ['live', 'يُعرض الآن']; }

  R['admin/popups'] = async function () {
    const { items } = await ST.api('GET', '/api/admin/popups');
    const live = items.filter(p => status(p)[0] === 'live').length, views = items.reduce((a, p) => a + p.views, 0), clicks = items.reduce((a, p) => a + p.clicks, 0);
    const card = p => { const [sk, sl] = status(p), th = THEMES[p.theme] || THEMES.aurora;
      return `<article class="pp ${sk}" data-id="${p.id}"><div class="pp-art" style="background:${th[1]}"><span class="pp-ic">${esc(p.icon || KPopup.DEF_ICON[p.theme] || '✨')}</span><span class="pp-st st-${sk}">${sl}</span></div>
        <div class="pp-b"><h3>${esc(p.title)}</h3><p>${esc(p.body || '—')}</p>
        <div class="pp-m"><span>${AUD[p.audience][1]} ${AUD[p.audience][0]}</span><span>🔁 ${FREQ[p.freq][0]}</span>${p.starts_at ? `<span>🟢 ${fmt(p.starts_at)}</span>` : ''}${p.ends_at ? `<span>🔴 ${fmt(p.ends_at)}</span>` : ''}${Object.keys(p.tr).length ? `<span>🌍 ${nar(Object.keys(p.tr).length)} لغات</span>` : ''}</div>
        <div class="pp-n"><b>${nar(p.views)}</b> ظهور <i>·</i> <b>${nar(p.clicks)}</b> نقرة ${p.views ? `<small>(${nar(Math.round(p.clicks / p.views * 100))}٪)</small>` : ''}</div></div>
        <div class="pp-a"><label class="sw" title="تشغيل / إيقاف"><input type="checkbox" data-tg ${p.active ? 'checked' : ''}><span>مفعّل</span></label><button class="btn btn-ghost btn-sm" data-pv>معاينة</button><button class="btn btn-primary btn-sm" data-ed>تعديل</button><button class="btn btn-ghost btn-sm" data-dup>نسخ</button><button class="btn btn-ghost btn-sm danger" data-del>حذف</button></div></article>`; };
    app.innerHTML = `<div class="row-actions" style="justify-content:space-between"><h1 style="margin:0">الإعلانات المنبثقة</h1><button class="btn btn-primary" id="pnew">＋ إعلان جديد</button></div>
      <p class="lead">إعلانات تظهر كبطاقة سينمائية عند دخول الزائر أو الموظف إلى الصفحة. تتحكم بالجمهور والتصميم والمدة ومرات الظهور، وتضيف ترجمات لكل لغة، وتعاينها قبل النشر.</p>
      <div class="tm-kpis"><div><b>${nar(items.length)}</b><span>إعلانات</span></div><div><b>${nar(live)}</b><span>يُعرض الآن</span></div><div><b>${nar(views)}</b><span>إجمالي الظهور</span></div><div><b>${nar(clicks)}</b><span>نقرات الزر</span></div></div>
      ${items.length ? `<div class="pp-grid">${items.map(card).join('')}</div>` : `<div class="tm-empty pp-empty"><b>لا إعلانات بعد</b><br>أنشئ أول إعلان ليظهر للزوار عند دخولهم. جرّب تصميم «الحافلة» أو «احتفال» للانطباع الأول.<br><br><button class="btn btn-primary" id="pnew2">＋ إعلان جديد</button></div>`}`;
    const byId = id => items.find(p => p.id === +id);
    document.getElementById('pnew').onclick = () => edit(null); const n2 = document.getElementById('pnew2'); if (n2) n2.onclick = () => edit(null);
    app.addEventListener('click', onClick); ST.cleanup = () => app.removeEventListener('click', onClick);
    app.addEventListener('change', onChange); const prevCleanup = ST.cleanup; ST.cleanup = () => { prevCleanup(); app.removeEventListener('change', onChange); };
    async function onChange(e) { const t = e.target.closest('[data-tg]'); if (!t) return; const id = t.closest('[data-id]').dataset.id; try { await ST.api('POST', `/api/admin/popups/${id}/toggle`, { active: t.checked }); ST.toast(t.checked ? 'فُعّل الإعلان' : 'أُوقف الإعلان'); ST.route(); } catch (err) { t.checked = !t.checked; ST.toast(err.message, true); } }
    async function onClick(e) {
      const c = e.target.closest('[data-id]'); if (!c) return; const p = byId(c.dataset.id); if (!p) return;
      if (e.target.closest('[data-pv]')) KPopup.preview(p, { lang: () => 'ar', closeLabel: 'إغلاق', laterLabel: 'إغلاق المعاينة' });
      else if (e.target.closest('[data-ed]')) edit(p);
      else if (e.target.closest('[data-dup]')) { try { await ST.api('POST', `/api/admin/popups/${p.id}/duplicate`, {}); ST.toast('نُسخ الإعلان (متوقف)'); ST.route(); } catch (err) { ST.toast(err.message, true); } }
      else if (e.target.closest('[data-del]')) { if (!(await ST.confirm(`حذف «${p.title}» نهائيًا؟`, 'حذف', true))) return; try { await ST.api('DELETE', `/api/admin/popups/${p.id}`); ST.toast('حُذف'); ST.route(); } catch (err) { ST.toast(err.message, true); } }
    }
  };

  function edit(p) {
    const d = p ? JSON.parse(JSON.stringify(p)) : { title: '', body: '', audience: 'visitors', theme: 'aurora', icon: '', cta_text: '', cta_url: '', freq: 'session', starts_at: null, ends_at: null, active: true, sort: 0, tr: {} };
    let tab = 'ar';
    const m = ST.modal(`<h2>${p ? 'تعديل الإعلان' : 'إعلان جديد'}</h2><form id="pf" class="pf" novalidate>
      <div class="pf-sec"><h4>المحتوى</h4>
        <div class="field"><label>العنوان <span class="req">*</span></label><input name="title" maxlength="90" value="${esc(d.title)}" placeholder="مثال: مهرجان فخر الصناعات الوطنية يبدأ اليوم 🎉" required></div>
        <div class="field"><label>النص <span class="opt">اختياري</span></label><textarea name="body" maxlength="700" rows="3" placeholder="جملتان قصيرتان تكفيان">${esc(d.body)}</textarea></div>
        <div class="field"><label>الأيقونة</label><div class="pf-ic"><input name="icon" maxlength="4" value="${esc(d.icon || '')}" placeholder="🎉"><div>${ICONS.map(i => `<button type="button" class="chip" data-ic="${i}">${i}</button>`).join('')}</div></div></div></div>
      <div class="pf-sec"><h4>التصميم</h4><div class="pf-th">${Object.entries(THEMES).map(([k, [n, bg]]) => `<label><input type="radio" name="theme" value="${k}" ${d.theme === k ? 'checked' : ''}><span style="background:${bg}"><b>${n}</b></span></label>`).join('')}</div></div>
      <div class="pf-sec"><h4>الجمهور والتكرار</h4>
        <div class="field"><label>لمن يظهر؟</label><div class="seg pf-aud">${Object.entries(AUD).map(([k, [n, ic]]) => `<label><input type="radio" name="audience" value="${k}" ${d.audience === k ? 'checked' : ''}><span>${ic} ${n}</span></label>`).join('')}</div></div>
        <div class="field"><label>كم مرة؟</label><select name="freq">${Object.entries(FREQ).map(([k, [n]]) => `<option value="${k}" ${d.freq === k ? 'selected' : ''}>${n}</option>`).join('')}</select><small class="muted" id="fhint">${FREQ[d.freq][1]}</small></div>
        <div class="pf-two"><div class="field"><label>يبدأ <span class="opt">اتركه فارغًا ليبدأ الآن</span></label><input type="datetime-local" name="starts_at" value="${toLocal(d.starts_at)}"></div><div class="field"><label>ينتهي <span class="opt">اختياري</span></label><input type="datetime-local" name="ends_at" value="${toLocal(d.ends_at)}"></div></div></div>
      <div class="pf-sec"><h4>زر الإجراء <span class="opt">اختياري</span></h4><div class="pf-two"><div class="field"><label>نص الزر</label><input name="cta_text" maxlength="40" value="${esc(d.cta_text || '')}" placeholder="اعرف أكثر"></div><div class="field"><label>الرابط</label><input name="cta_url" dir="ltr" maxlength="300" value="${esc(d.cta_url || '')}" placeholder="https://…  أو  #/new"></div></div></div>
      <div class="pf-sec"><h4>الترجمات <span class="opt">للزوار — بلا ترجمة يظهر النص العربي</span></h4>
        <div class="pf-tabs" role="tablist"><button type="button" class="on" data-tab="ar">العربية</button>${Object.entries(LANGN).map(([k, n]) => `<button type="button" data-tab="${k}">${n}${d.tr[k] && (d.tr[k].title || d.tr[k].body) ? ' ✓' : ''}</button>`).join('')}</div>
        <div id="trbox" class="pf-tr" hidden><div class="field"><label>العنوان</label><input data-tr="title" maxlength="90"></div><div class="field"><label>النص</label><textarea data-tr="body" rows="3" maxlength="700"></textarea></div><div class="field"><label>نص الزر</label><input data-tr="cta_text" maxlength="40"></div></div></div>
      <label class="sw pf-act"><input type="checkbox" name="active" ${d.active ? 'checked' : ''}> <span>مفعّل (يظهر للجمهور)</span></label>
      <div id="perr"></div>
      <div class="actions"><button class="btn btn-primary" type="submit">${p ? 'حفظ التعديلات' : 'نشر الإعلان'}</button><button type="button" class="btn btn-ghost" id="ppv">معاينة</button><button type="button" class="btn btn-ghost" data-close>إلغاء</button></div></form>`, { wide: true });
    const f = m.el.querySelector('#pf'), box = m.el.querySelector('#trbox');
    const syncTr = () => { if (tab === 'ar') return; d.tr[tab] = Object.fromEntries([...box.querySelectorAll('[data-tr]')].map(i => [i.dataset.tr, i.value])); };
    const collect = () => { syncTr(); const tr = {}; Object.entries(d.tr).forEach(([k, v]) => { if (v && (v.title || v.body || v.cta_text)) tr[k] = v; }); return { title: f.title.value, body: f.body.value, icon: f.icon.value, theme: f.theme.value, audience: f.audience.value, freq: f.freq.value, starts_at: fromLocal(f.starts_at.value), ends_at: fromLocal(f.ends_at.value), cta_text: f.cta_text.value, cta_url: f.cta_url.value.trim(), active: f.active.checked, sort: d.sort || 0, tr }; };
    m.el.querySelector('.pf-ic').addEventListener('click', e => { const b = e.target.closest('[data-ic]'); if (b) f.icon.value = b.dataset.ic; });
    f.freq.onchange = () => { m.el.querySelector('#fhint').textContent = FREQ[f.freq.value][1]; };
    m.el.querySelector('.pf-tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; syncTr(); tab = b.dataset.tab; m.el.querySelectorAll('.pf-tabs button').forEach(x => x.classList.toggle('on', x === b)); box.hidden = tab === 'ar'; if (tab !== 'ar') { const t = d.tr[tab] || {}; box.querySelectorAll('[data-tr]').forEach(i => { i.value = t[i.dataset.tr] || ''; i.dir = tab === 'ur' ? 'rtl' : 'ltr'; }); } });
    m.el.querySelector('#ppv').onclick = () => { const c = collect(); const lang = tab === 'ar' ? 'ar' : tab; KPopup.preview({ id: 0, v: 0, ...c }, { lang: () => lang, closeLabel: 'إغلاق', laterLabel: 'إغلاق المعاينة' }); };
    f.onsubmit = async e => { e.preventDefault(); const body = collect(); const btn = f.querySelector('[type=submit]'); btn.disabled = true; try { if (p) await ST.api('PUT', `/api/admin/popups/${p.id}`, body); else await ST.api('POST', '/api/admin/popups', body); m.close(); ST.toast(p ? 'تم الحفظ' : 'نُشر الإعلان 🎉'); ST.route(); } catch (err) { m.el.querySelector('#perr').innerHTML = `<div class="notice bad" role="alert">${esc(err.message)}</div>`; btn.disabled = false; } };
    f.title.focus();
  }
})();
