/* صفحة الإعلانات المنبثقة: قائمة نظيفة بفلاتر، ومحرّر جانبي بمعاينة مباشرة. */
(function () {
  'use strict';
  const ST = window.ST, esc = ST.esc, app = ST.app, R = ST.routes;
  const AR = '٠١٢٣٤٥٦٧٨٩', nar = n => String(n).replace(/\d/g, d => AR[d]);
  ST.ROUTE_PERM['admin/popups'] = 'announcements.manage';
  const THEMES = { aurora: ['شفق', 'linear-gradient(135deg,#2a2c90,#5b3fb6)'], festival: ['احتفال', 'linear-gradient(135deg,#ff5a8a,#7c3fd6)'], bus: ['الحافلة', 'linear-gradient(#2c2f9a,#ff9a5a)'], gold: ['ذهبي', 'linear-gradient(135deg,#ffe27a,#e0a100)'], alert: ['تنبيه', 'linear-gradient(135deg,#e03a2e,#a8160f)'], night: ['ليل', 'linear-gradient(#080b2e,#1b1f6b)'] };
  const AUD = { visitors: ['الزوار', 'يظهر في صفحة التسجيل'], staff: ['الموظفون', 'يظهر في لوحة التحكم'], all: ['الجميع', 'للزوار وللموظفين'] };
  const FREQ = { session: ['مرة لكل جلسة', 'عند أول دخول ثم لا يتكرر حتى يُغلق المتصفح'], daily: ['مرة كل يوم', 'مرة واحدة يوميًا لكل جهاز'], once: ['مرة واحدة فقط', 'لا يراه الشخص نفسه مجددًا'], always: ['عند كل دخول', 'يظهر في كل مرة تُفتح الصفحة'] };
  const LANGN = { en: 'English', ur: 'اردو', hi: 'हिन्दी', bn: 'বাংলা', fil: 'Filipino', si: 'සිංහල', ta: 'தமிழ்' };
  const fmt = iso => { if (!iso) return ''; try { return new Date(iso).toLocaleString('ar-KW-u-nu-arab', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kuwait' }); } catch { return ''; } };
  const toLocal = iso => { if (!iso) return ''; return new Date(new Date(iso).getTime() + 3 * 3600e3).toISOString().slice(0, 16); };
  const fromLocal = v => v ? new Date(v + ':00+03:00').toISOString() : null;
  function status(p) { const n = Date.now(); if (!p.active) return ['off', 'متوقف']; if (p.starts_at && Date.parse(p.starts_at) > n) return ['soon', 'مجدول']; if (p.ends_at && Date.parse(p.ends_at) <= n) return ['end', 'منتهٍ']; return ['live', 'يُعرض الآن']; }
  let filter = 'all';

  R['admin/popups'] = async function () {
    const { items } = await ST.api('GET', '/api/admin/popups');
    const cnt = k => items.filter(p => status(p)[0] === k).length, views = items.reduce((a, p) => a + p.views, 0), clicks = items.reduce((a, p) => a + p.clicks, 0);
    const TABS = [['all', 'الكل', items.length], ['live', 'يُعرض الآن', cnt('live')], ['soon', 'مجدول', cnt('soon')], ['off', 'متوقف', cnt('off') + cnt('end')]];
    const shown = () => items.filter(p => filter === 'all' || (filter === 'off' ? ['off', 'end'].includes(status(p)[0]) : status(p)[0] === filter));
    const card = p => { const [sk, sl] = status(p), th = THEMES[p.theme] || THEMES.aurora;
      return `<article class="ap ${sk}" data-id="${p.id}">
        <div class="ap-top"><span class="ap-ic" style="background:${th[1]}"><i>${esc(p.icon || KPopup.DEF_ICON[p.theme] || '✨')}</i></span><div class="ap-t"><h3>${esc(p.title)}</h3><span class="ap-st st-${sk}">${sl}</span></div>
          <label class="ap-sw" title="تشغيل / إيقاف"><input type="checkbox" data-tg ${p.active ? 'checked' : ''} aria-label="تفعيل الإعلان"><span></span></label></div>
        ${p.body ? `<p class="ap-p">${esc(p.body)}</p>` : ''}
        <ul class="ap-m"><li>${esc(AUD[p.audience][0])}</li><li>${esc(FREQ[p.freq][0])}</li>${p.starts_at ? `<li>من ${fmt(p.starts_at)}</li>` : ''}${p.ends_at ? `<li>حتى ${fmt(p.ends_at)}</li>` : ''}${Object.keys(p.tr).length ? `<li>${nar(Object.keys(p.tr).length)} ترجمات</li>` : ''}</ul>
        <div class="ap-f"><span class="ap-n"><b>${nar(p.views)}</b> ظهور · <b>${nar(p.clicks)}</b> نقرة${p.views ? ` · ${nar(Math.round(p.clicks / p.views * 100))}٪` : ''}</span>
          <span class="ap-a"><button class="btn btn-ghost btn-sm" data-pv>معاينة</button><button class="btn btn-primary btn-sm" data-ed>تعديل</button><button class="ap-more" data-more aria-label="المزيد" title="المزيد">⋯</button></span></div></article>`; };
    const paint = () => {
      const list = shown(); document.getElementById('apl').innerHTML = list.length ? list.map(card).join('') : `<div class="ap-empty"><div class="ap-eic">🔔</div><b>${items.length ? 'لا إعلانات في هذا القسم' : 'لا توجد إعلانات بعد'}</b><p>${items.length ? 'جرّب قسمًا آخر من الأعلى.' : 'أنشئ أول إعلان ليظهر للزوار عند دخولهم، وجرّب تصميم «الحافلة» أو «احتفال» للانطباع الأول.'}</p>${items.length ? '' : '<button class="btn btn-primary" id="pnew2">＋ إعلان جديد</button>'}</div>`;
      app.querySelectorAll('.ap-tabs button').forEach(b => b.classList.toggle('on', b.dataset.f === filter)); const n2 = document.getElementById('pnew2'); if (n2) n2.onclick = () => edit(null);
    };
    app.innerHTML = `<div class="ap-head"><div class="ap-hint"><p class="lead">بطاقات ترحيب تظهر عند دخول الزائر أو الموظف: تحدّد الجمهور والتصميم والمدة ومرات الظهور، وتعاينها قبل النشر.</p></div><button class="btn btn-primary" id="pnew">＋ إعلان جديد</button></div>
      <div class="ap-stats"><div><b>${nar(items.length)}</b><span>إعلانات</span></div><div><b>${nar(cnt('live'))}</b><span>يُعرض الآن</span></div><div><b>${nar(views)}</b><span>مرات الظهور</span></div><div><b>${nar(clicks)}</b><span>نقرات الزر</span></div></div>
      <div class="ap-tabs" role="tablist">${TABS.map(([k, l, n]) => `<button role="tab" data-f="${k}">${l}<em>${nar(n)}</em></button>`).join('')}</div><div class="ap-grid" id="apl"></div>`;
    paint(); document.getElementById('pnew').onclick = () => edit(null);
    app.querySelector('.ap-tabs').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { filter = b.dataset.f; paint(); } };
    const byId = id => items.find(p => p.id === +id);
    const onChange = async e => { const t = e.target.closest('[data-tg]'); if (!t) return; const id = t.closest('[data-id]').dataset.id; try { await ST.api('POST', `/api/admin/popups/${id}/toggle`, { active: t.checked }); ST.toast(t.checked ? 'فُعّل الإعلان' : 'أُوقف الإعلان'); ST.route(); } catch (err) { t.checked = !t.checked; ST.toast(err.message, true); } };
    const onClick = async e => {
      const c = e.target.closest('[data-id]'); if (!c) return; const p = byId(c.dataset.id); if (!p) return;
      if (e.target.closest('[data-pv]')) KPopup.preview(p, { lang: () => 'ar', closeLabel: 'إغلاق', laterLabel: 'إغلاق المعاينة' });
      else if (e.target.closest('[data-ed]')) edit(p);
      else if (e.target.closest('[data-more]')) more(e.target.closest('[data-more]'), p);
    };
    function more(btn, p) {
      document.querySelectorAll('.ap-menu').forEach(x => x.remove()); const m = document.createElement('div'); m.className = 'ap-menu'; m.innerHTML = '<button data-a="dup">نسخ الإعلان</button><button data-a="del" class="danger">حذف</button>'; document.body.appendChild(m);
      const r = btn.getBoundingClientRect(); m.style.top = Math.min(r.bottom + 4, innerHeight - 110) + 'px'; m.style.left = Math.max(8, Math.min(r.left, innerWidth - 168)) + 'px';
      const off = ev => { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('pointerdown', off, true); } }; setTimeout(() => document.addEventListener('pointerdown', off, true), 0);
      m.onclick = async ev => { const a = ev.target.dataset.a; m.remove(); document.removeEventListener('pointerdown', off, true);
        if (a === 'dup') { try { await ST.api('POST', `/api/admin/popups/${p.id}/duplicate`, {}); ST.toast('نُسخ الإعلان (متوقف)'); ST.route(); } catch (err) { ST.toast(err.message, true); } }
        else if (a === 'del') { if (!(await ST.confirm(`حذف «${p.title}» نهائيًا؟`, 'حذف', true))) return; try { await ST.api('DELETE', `/api/admin/popups/${p.id}`); ST.toast('حُذف'); ST.route(); } catch (err) { ST.toast(err.message, true); } } };
    }
    app.addEventListener('click', onClick); app.addEventListener('change', onChange);
    ST.cleanup = () => { app.removeEventListener('click', onClick); app.removeEventListener('change', onChange); document.querySelectorAll('.ap-menu').forEach(x => x.remove()); };
  };

  // ---------- المحرّر الجانبي ----------
  function edit(p) {
    const d = p ? JSON.parse(JSON.stringify(p)) : { title: '', body: '', audience: 'visitors', theme: 'aurora', icon: '', cta_text: '', cta_url: '', freq: 'session', starts_at: null, ends_at: null, active: true, sort: 0, tr: {} };
    let tab = 'ar';
    document.querySelectorAll('.sheet-bg').forEach(x => x.remove());
    const bg = document.createElement('div'); bg.className = 'sheet-bg';
    bg.innerHTML = `<aside class="sheet" role="dialog" aria-modal="true" aria-label="${p ? 'تعديل الإعلان' : 'إعلان جديد'}">
      <header class="sh-h"><h2>${p ? 'تعديل الإعلان' : 'إعلان جديد'}</h2><button type="button" class="sh-x" data-x aria-label="إغلاق"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>
      <div class="sh-b"><form id="pf" class="pe" novalidate>
        <section class="pe-s"><h3><i>١</i>المحتوى</h3>
          <div class="pe-f"><label for="pe-title">العنوان <span class="req">*</span></label><input id="pe-title" name="title" maxlength="90" value="${esc(d.title)}" placeholder="مثال: مهرجان فخر الصناعات الوطنية يبدأ اليوم" required></div>
          <div class="pe-f"><label for="pe-body">النص <span class="opt">اختياري</span></label><textarea id="pe-body" name="body" maxlength="700" rows="3" placeholder="جملتان قصيرتان تكفيان">${esc(d.body)}</textarea></div>
          <div class="pe-f"><label>الأيقونة <span class="opt">فارغة = أيقونة التصميم</span></label>${ST.iconField({ name: 'icon', value: d.icon || '' })}</div></section>
        <section class="pe-s"><h3><i>٢</i>التصميم</h3><div class="pe-th" role="radiogroup" aria-label="التصميم">${Object.entries(THEMES).map(([k, [n, bgc]]) => `<label><input type="radio" name="theme" value="${k}" ${d.theme === k ? 'checked' : ''}><span><u style="background:${bgc}"></u><b>${n}</b></span></label>`).join('')}</div></section>
        <section class="pe-s"><h3><i>٣</i>الجمهور والتكرار</h3>
          <div class="pe-f"><label>لمن يظهر؟</label><div class="pe-seg" role="radiogroup">${Object.entries(AUD).map(([k, [n, h]]) => `<label><input type="radio" name="audience" value="${k}" ${d.audience === k ? 'checked' : ''}><span><b>${n}</b><small>${h}</small></span></label>`).join('')}</div></div>
          <div class="pe-f"><label>كم مرة يظهر؟</label><div class="pe-seg pe-seg2" role="radiogroup">${Object.entries(FREQ).map(([k, [n, h]]) => `<label><input type="radio" name="freq" value="${k}" ${d.freq === k ? 'checked' : ''}><span><b>${n}</b><small>${h}</small></span></label>`).join('')}</div></div></section>
        <section class="pe-s"><h3><i>٤</i>الجدولة</h3>
          <div class="pe-2"><div class="pe-f"><label for="pe-s">يبدأ <span class="opt">فارغ = الآن</span></label><input id="pe-s" type="datetime-local" name="starts_at" value="${toLocal(d.starts_at)}"></div><div class="pe-f"><label for="pe-e">ينتهي <span class="opt">اختياري</span></label><input id="pe-e" type="datetime-local" name="ends_at" value="${toLocal(d.ends_at)}"></div></div>
          <div class="pe-chips" aria-label="مدد سريعة"><span>ينتهي بعد:</span>${[['ساعة', 1], ['٦ ساعات', 6], ['يوم', 24], ['أسبوع', 168]].map(([l, h]) => `<button type="button" data-end="${h}">${l}</button>`).join('')}<button type="button" data-end="0" class="muted">بلا انتهاء</button></div></section>
        <section class="pe-s"><h3><i>٥</i>زر الإجراء <span class="opt">اختياري</span></h3><div class="pe-2"><div class="pe-f"><label for="pe-ct">نص الزر</label><input id="pe-ct" name="cta_text" maxlength="40" value="${esc(d.cta_text || '')}" placeholder="اعرف أكثر"></div><div class="pe-f"><label for="pe-cu">الرابط</label><input id="pe-cu" name="cta_url" dir="ltr" maxlength="300" value="${esc(d.cta_url || '')}" placeholder="https://…  أو  #/new"></div></div></section>
        <section class="pe-s"><h3><i>٦</i>الترجمات <span class="opt">بلا ترجمة يظهر النص العربي</span></h3>
          <div class="pe-tabs" role="tablist"><button type="button" class="on" data-tab="ar">العربية</button>${Object.entries(LANGN).map(([k, n]) => `<button type="button" data-tab="${k}">${n}<em></em></button>`).join('')}</div>
          <p class="pe-tip">إن لم تُكتب ترجمة للغة ما، يرى زائرها <b>الإنجليزية</b> إن وُجدت، وإلا العربية. اكتب الإنجليزية أولًا لتغطية أغلب اللغات.</p><div class="pe-auto"><button type="button" class="btn btn-primary btn-sm" id="atr">ترجمة تلقائية للغات الناقصة</button><label class="pe-chk"><input type="checkbox" id="atr-save" ${p ? '' : 'checked'}> <span>ترجم تلقائيًا عند الحفظ</span></label></div><small class="pe-autoh" id="atr-s"></small><div id="trbox" hidden><div class="pe-gt"><a class="btn btn-ghost btn-sm" id="gtl" target="_blank" rel="noopener noreferrer">ترجمة النص العربي بـ Google ↗</a><small>يفتح نافذة جديدة بنصك؛ انسخ الناتج هنا.</small></div><div class="pe-f"><label>العنوان</label><input data-tr="title" maxlength="90"></div><div class="pe-f"><label>النص</label><textarea data-tr="body" rows="3" maxlength="700"></textarea></div><div class="pe-f"><label>نص الزر</label><input data-tr="cta_text" maxlength="40"></div></div></section>
        <div id="perr"></div></form>
        <aside class="sh-pv" aria-label="معاينة مباشرة"><div class="pv-h"><b>معاينة مباشرة</b><button type="button" class="btn btn-ghost btn-sm" id="ppv">بحركتها الكاملة</button></div><div class="pv-box" id="pvbox"></div><p class="pv-n">تتغير المعاينة أثناء الكتابة. اضغط «بحركتها الكاملة» لترى الانطباع الأول كما يراه الزائر.</p></aside></div>
      <footer class="sh-f"><label class="pe-act"><input type="checkbox" form="pf" name="active" ${d.active ? 'checked' : ''}><span class="pe-tg"></span><span>مفعّل (يظهر للجمهور)</span></label><span class="grow"></span><button type="button" class="btn btn-ghost" data-x>إلغاء</button><button type="button" class="btn btn-ghost sh-pvm" id="ppv2">معاينة</button><button type="submit" form="pf" class="btn btn-primary" id="psave">${p ? 'حفظ التعديلات' : 'نشر الإعلان'}</button></footer></aside>`;
    document.body.appendChild(bg); document.documentElement.classList.add('sheet-open');
    requestAnimationFrame(() => bg.classList.add('in'));
    const f = bg.querySelector('#pf'), box = bg.querySelector('#trbox'), pvbox = bg.querySelector('#pvbox');
    const close = () => { bg.classList.remove('in'); document.removeEventListener('keydown', key, true); setTimeout(() => { bg.remove(); document.documentElement.classList.remove('sheet-open'); }, 280); };
    const key = e => { if (e.key === 'Escape' && !document.querySelector('.kpop:not(.kp-inline), .ipk-pop')) { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', key, true);
    const syncTr = () => { if (tab === 'ar') return; d.tr[tab] = Object.fromEntries([...box.querySelectorAll('[data-tr]')].map(i => [i.dataset.tr, i.value])); };
    const collect = () => { syncTr(); const tr = {}; Object.entries(d.tr).forEach(([k, v]) => { if (v && (v.title || v.body || v.cta_text)) tr[k] = v; }); return { title: f.title.value, body: f.body.value, icon: f.icon.value, theme: f.theme.value, audience: f.audience.value, freq: f.freq.value, starts_at: fromLocal(f.starts_at.value), ends_at: fromLocal(f.ends_at.value), cta_text: f.cta_text.value, cta_url: f.cta_url.value.trim(), active: f.active.checked, sort: d.sort || 0, tr }; };
    const marks = () => bg.querySelectorAll('.pe-tabs button[data-tab]').forEach(b => { const t = d.tr[b.dataset.tab]; b.classList.toggle('has', !!(t && (t.title || t.body))); });
    let pt = 0; const preview = () => { clearTimeout(pt); pt = setTimeout(() => { const c = collect(); marks(); KPopup.inline(pvbox, { id: 0, v: 0, ...c, title: c.title || 'عنوان الإعلان' }, { lang: () => tab }); }, 120); };
    f.addEventListener('input', preview); f.addEventListener('change', preview); preview();
    bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-x]')) close(); });
    f.querySelectorAll('[data-end]').forEach(b => b.onclick = () => { const h = +b.dataset.end; if (!h) f.ends_at.value = ''; else { const base = f.starts_at.value ? new Date(f.starts_at.value + ':00+03:00').getTime() : Date.now(); f.ends_at.value = toLocal(new Date(base + h * 3600e3).toISOString()); } preview(); });
    bg.querySelector('.pe-tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; syncTr(); tab = b.dataset.tab; bg.querySelectorAll('.pe-tabs button').forEach(x => x.classList.toggle('on', x === b)); box.hidden = tab === 'ar'; if (tab !== 'ar') { const t = d.tr[tab] || {}; box.querySelectorAll('[data-tr]').forEach(i => { i.value = t[i.dataset.tr] || ''; i.dir = tab === 'ur' ? 'rtl' : 'ltr'; }); } preview(); });
    const gt = () => { const a = bg.querySelector('#gtl'); if (!a) return; const txt = [f.title.value, f.body.value, f.cta_text.value].filter(Boolean).join('\n\n'); a.href = `https://translate.google.com/?sl=ar&tl=${tab === 'fil' ? 'tl' : tab}&op=translate&text=${encodeURIComponent(txt)}`; };
    bg.querySelector('.pe-tabs').addEventListener('click', gt); f.addEventListener('input', gt); gt();
    // ترجمة تلقائية: تملأ اللغات الفارغة فقط (لا تمسّ ما كتبته يدويًا)، وتُراجَع قبل الحفظ
    const LANGS = ['en', 'ur', 'hi', 'bn', 'fil', 'si', 'ta'];
    const autoTr = async (quiet) => {
      const c = collect(); if (!c.title.trim()) { if (!quiet) ST.toast('اكتب العنوان أولًا', true); return { ok: 0, failed: [] }; }
      const missing = LANGS.filter(l => !(d.tr[l] && (d.tr[l].title || d.tr[l].body))); if (!missing.length) { if (!quiet) ST.toast('كل اللغات مترجمة'); return { ok: 0, failed: [] }; }
      const st = bg.querySelector('#atr-s'), btn = bg.querySelector('#atr'); btn.disabled = true; st.textContent = 'جارٍ الترجمة إلى ' + missing.length + ' لغات…'; st.className = 'pe-autoh run';
      try { const r = await ST.api('POST', '/api/admin/popups/translate', { title: c.title, body: c.body, cta_text: c.cta_text, langs: missing }); Object.entries(r.tr).forEach(([l, v]) => { if (!(d.tr[l] && (d.tr[l].title || d.tr[l].body))) d.tr[l] = v; });
        if (tab !== 'ar') { const t = d.tr[tab] || {}; box.querySelectorAll('[data-tr]').forEach(i => { i.value = t[i.dataset.tr] || ''; }); }
        const n = Object.keys(r.tr).length; st.textContent = n ? `تُرجمت ${n} لغات${r.failed.length ? ' — تعذّر: ' + r.failed.map(l => LANGN[l]).join('، ') : ''}. راجعها من التبويبات قبل النشر.` : 'تعذّرت الترجمة التلقائية (تحقق من اتصال السيرفر بالإنترنت)، يمكنك كتابتها يدويًا.'; st.className = 'pe-autoh ' + (n ? 'ok' : 'bad'); marks(); preview(); btn.disabled = false; return { ok: n, failed: r.failed };
      } catch (e) { st.textContent = 'تعذّرت الترجمة: ' + e.message; st.className = 'pe-autoh bad'; btn.disabled = false; return { ok: 0, failed: missing }; }
    };
    bg.querySelector('#atr').onclick = () => autoTr(false);
    const full = () => { const c = collect(); KPopup.preview({ id: 0, v: 0, ...c, title: c.title || 'عنوان الإعلان' }, { lang: () => tab, closeLabel: 'إغلاق', laterLabel: 'إغلاق المعاينة' }); };
    bg.querySelector('#ppv').onclick = full; bg.querySelector('#ppv2').onclick = full;
    f.onsubmit = async e => { e.preventDefault(); if (bg.querySelector('#atr-save').checked && f.title.value.trim()) { const btn0 = bg.querySelector('#psave'); btn0.disabled = true; btn0.textContent = 'جارٍ الترجمة…'; await autoTr(true); btn0.textContent = p ? 'حفظ التعديلات' : 'نشر الإعلان'; } const body = collect(); const btn = bg.querySelector('#psave'); btn.disabled = true; try { if (p) await ST.api('PUT', `/api/admin/popups/${p.id}`, body); else await ST.api('POST', '/api/admin/popups', body); close(); ST.toast(p ? 'تم الحفظ' : 'نُشر الإعلان'); ST.route(); } catch (err) { bg.querySelector('#perr').innerHTML = `<div class="notice bad" role="alert">${esc(err.message)}</div>`; bg.querySelector('.sh-b').scrollTo({ top: 99999, behavior: 'smooth' }); btn.disabled = false; } };
    setTimeout(() => f.title.focus({ preventScroll: true }), 320);
  }
})();
