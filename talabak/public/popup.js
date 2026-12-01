/* الإعلانات المنبثقة: بطاقة سينمائية بحركة دخول متدرجة وستة تصاميم. تُستخدم في صفحة الزوار ولوحة الموظفين والمعاينة في لوحة الإدارة. */
(function () {
  'use strict';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const day = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const S = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* */ } } };
  const L = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* */ } } };
  const DEF_ICON = { aurora: '✨', festival: '🎉', bus: '🚌', gold: '⭐', alert: '⚠️', night: '🌙' };
  const key = p => `kp_${p.id}_${p.v || 0}`;
  function due(p) {
    switch (p.freq) {
      case 'always': return true;
      case 'daily': return L.get(key(p) + '_d') !== day();
      case 'once': return !L.get(key(p) + '_o');
      default: return !S.get(key(p) + '_s');
    }
  }
  function markSeen(p) { if (p.freq === 'daily') L.set(key(p) + '_d', day()); else if (p.freq === 'once') L.set(key(p) + '_o', '1'); else if (p.freq !== 'always') S.set(key(p) + '_s', '1'); }
  // النص بلغة الزائر إن وُجدت ترجمة، وإلا العربية
  // النص بلغة الزائر: ترجمته إن وُجدت، وإلا الإنجليزية (لغة مفهومة لأغلب الزوار)، وإلا العربية
  function pick(p, lang) {
    const has = t => t && (t.title || t.body);
    const t = p.tr && lang && lang !== 'ar' ? (has(p.tr[lang]) ? p.tr[lang] : has(p.tr.en) ? p.tr.en : null) : null;
    if (t) return { title: t.title || p.title, body: t.body || p.body, cta: t.cta_text || p.cta_text, ar: !t.title, lang: has(p.tr[lang]) ? lang : 'en' };
    return { title: p.title, body: p.body, cta: p.cta_text, ar: true, lang: 'ar' };
  }
  const lbl = (v, d) => typeof v === 'function' ? v() : (v || d);

  function art(theme) {
    const n = (c, f) => Array.from({ length: c }, (_, i) => f(i)).join('');
    const r = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
    if (theme === 'festival') return '<div class="kp-conf">' + n(26, i => `<i style="--x:${r(2, 98)}%;--d:${r(0, 3)}s;--t:${r(3.2, 6)}s;--c:${['#ffcb05', '#ff5a8a', '#4fe3c1', '#7c8cff', '#fff'][i % 5]};--r:${r(-40, 40)}deg;--w:${r(6, 11)}px"></i>`) + '</div><div class="kp-glow"></div>';
    if (theme === 'bus') return `<div class="kp-sky"><i></i><i></i><i></i></div><div class="kp-city"></div><div class="kp-road"><span class="kp-car" aria-hidden="true"><img class="kb-b" src="/brand/bus-city-body.webp" alt="" draggable="false"><img class="kb-w kb-w1" src="/brand/bus-wheel.webp" alt="" draggable="false"><img class="kb-w kb-w2" src="/brand/bus-wheel.webp" alt="" draggable="false"></span></div>`;
    if (theme === 'night') return '<div class="kp-stars">' + n(34, () => `<i style="--x:${r(1, 99)}%;--y:${r(2, 96)}%;--s:${r(1.5, 3.4)}px;--d:${r(0, 3)}s"></i>`) + '</div><div class="kp-moon"></div>';
    if (theme === 'gold') return '<div class="kp-shine"></div><div class="kp-spark">' + n(14, () => `<i style="--x:${r(4, 96)}%;--y:${r(6, 92)}%;--s:${r(8, 18)}px;--d:${r(0, 2.4)}s"></i>`) + '</div>';
    if (theme === 'alert') return '<div class="kp-hazard"></div><div class="kp-pulse"><i></i><i></i><i></i></div>';
    return '<div class="kp-blob b1"></div><div class="kp-blob b2"></div><div class="kp-blob b3"></div><div class="kp-grid"></div>';
  }
  const words = t => esc(t).split(/(\s+)/).map((w, i, a) => /^\s+$/.test(w) ? w : `<span class="kp-w" style="--i:${a.slice(0, i).filter(x => !/^\s+$/.test(x)).length}">${w}</span>`).join('');

  // محتوى البطاقة (مشترك بين العرض المنبثق والمعاينة المضمّنة في صفحة الإدارة)
  function cardHtml(p, tx, dir, o, theme, hid, multi) {
      const cta = p.cta_url && tx.cta ? `<a class="kp-cta" href="${esc(p.cta_url)}" ${/^https:/.test(p.cta_url) ? 'target="_blank" rel="noopener noreferrer"' : ''}><span>${esc(tx.cta)}</span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${dir === 'rtl' ? 'M19 12H5m6-6-6 6 6 6' : 'M5 12h14m-6-6 6 6-6 6'}"/></svg></a>` : '';
      return `<article class="kp-card"><div class="kp-art" aria-hidden="true">${art(theme)}</div>
        <div class="kp-medal" aria-hidden="true"><span>${esc(p.icon || DEF_ICON[theme] || '✨')}</span></div>
        <button type="button" class="kp-x" aria-label="${esc(lbl(o.closeLabel, 'إغلاق'))}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
        <div class="kp-body"><h2 id="${hid}" class="kp-t">${words(tx.title)}</h2>${tx.body ? `<p class="kp-p">${esc(tx.body).replace(/\n/g, '<br>')}</p>` : ''}<div class="kp-act">${cta}<button type="button" class="kp-later">${esc(lbl(o.laterLabel || o.closeLabel, 'إغلاق'))}</button></div>
        ${multi ? `<div class="kp-dots" aria-hidden="true">${Array.from({ length: o.total }, (_, i) => `<i class="${i === o.index ? 'on' : ''}"></i>`).join('')}</div>` : ''}</div></article>`;
  }
  // معاينة مضمّنة ثابتة (بلا طبقة تعتيم ولا حركة دخول) تُحدَّث أثناء الكتابة
  function inline(host, p, o) {
    o = o || {}; const lang = o.lang ? o.lang() : 'ar', tx = pick(p, lang), dir = tx.ar ? 'rtl' : (window.I18N ? I18N.dir() : 'ltr'), theme = p.theme || 'aurora';
    host.innerHTML = `<div class="kpop kp-${theme} kp-inline" dir="${dir}"><div class="kp-wrap">${cardHtml(p, tx, dir, { closeLabel: o.closeLabel || 'إغلاق', laterLabel: o.laterLabel }, theme, 'kpi', false)}</div></div>`;
  }
  let open = null;
  function show(p, o) {
    return new Promise(res => {
      o = o || {}; const lang = o.lang ? o.lang() : 'ar', tx = pick(p, lang), dir = tx.ar ? 'rtl' : (window.I18N ? I18N.dir() : 'ltr');
      const prevFocus = document.activeElement, theme = p.theme || 'aurora', multi = o.total > 1;
      const el = document.createElement('div'); el.className = `kpop kp-${theme}${o.preview ? ' kp-prev' : ''}`; el.dir = dir; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); const hid = 'kpt' + p.id;
      el.setAttribute('aria-labelledby', hid);
      el.setAttribute('aria-labelledby', hid);
      el.innerHTML = `<div class="kp-bg"></div><div class="kp-wrap">${cardHtml(p, tx, dir, o, theme, hid, multi)}</div>`;
      if (open) open.remove(); open = el; document.body.appendChild(el); document.documentElement.classList.add('kp-lock');
      const card = el.querySelector('.kp-card'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
      // ميلان خفيف مع المؤشر (حاسب فقط)
      let raf = 0; const tilt = e => { if (reduced() || e.pointerType === 'touch') return; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; card.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg'); card.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg'); card.style.setProperty('--px', (x * 14).toFixed(1) + 'px'); card.style.setProperty('--py', (y * 10).toFixed(1) + 'px'); }); };
      el.addEventListener('pointermove', tilt);
      if (!o.preview && o.onEvent) o.onEvent(p.id, 'view'); markSeen(p);
      let closed = false;
      const close = (why) => { if (closed) return; closed = true; el.classList.remove('in'); el.classList.add('out'); document.removeEventListener('keydown', onKey, true); setTimeout(() => { el.remove(); if (open === el) open = null; if (!document.querySelector('.kpop')) document.documentElement.classList.remove('kp-lock'); try { prevFocus && prevFocus.focus && prevFocus.focus(); } catch { /* */ } res(why); }, reduced() ? 20 : 420); };
      const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close('esc'); } else if (e.key === 'Tab') { const f = [...el.querySelectorAll('a[href],button')].filter(x => !x.disabled); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } };
      document.addEventListener('keydown', onKey, true);
      const wire = () => {
        el.querySelector('.kp-x').onclick = () => close('x'); el.querySelector('.kp-later').onclick = () => close('later'); el.querySelector('.kp-bg').onclick = () => close('bg'); el.querySelector('.kp-wrap').onclick = e => { if (e.target.classList.contains('kp-wrap')) close('bg'); };
        const a = el.querySelector('.kp-cta'); if (a) a.addEventListener('click', () => { if (!o.preview && o.onEvent) o.onEvent(p.id, 'click'); if (!/^https:/.test(p.cta_url)) close('cta'); });
      };
      wire();
      const paintLang = l2 => {
        const t2 = pick(p, l2), d2 = t2.ar ? 'rtl' : I18N.dir();
        el.dir = d2; const wrap = el.querySelector('.kp-wrap'); wrap.innerHTML = cardHtml(p, t2, d2, o, theme, hid, multi); wire();
        el.querySelector('.kp-card').classList.add('relang');
      };
      // الترجمة التلقائية قد تُملأ في الخلفية بعد ثوانٍ: نعيد السؤال بضع مرات ما دام الإعلان مفتوحًا بلغة بلا ترجمة
      const poll = async (n) => { const l = o.lang ? o.lang() : 'ar'; if (closed || !o.refresh || l === 'ar' || pick(p, l).lang === l || n > 6) return; try { const tr = await o.refresh(p.id); if (tr) { p.tr = tr; if (!closed && pick(p, l).lang === l) return paintLang(l); } } catch { /* */ } setTimeout(() => poll(n + 1), 4000); };
      if (!o.preview) poll(0);
      // تغيير اللغة والإعلان مفتوح: يُعاد رسم النص فورًا بلغة الزائر الجديدة (بلا إعادة حركة الدخول)
      if (!o.preview && window.I18N) I18N.onChange(() => {
        if (closed || !el.isConnected) return; const l2 = o.lang ? o.lang() : 'ar'; paintLang(l2); poll(0);
      });
      setTimeout(() => { const f = el.querySelector('.kp-cta') || el.querySelector('.kp-later'); if (f) f.focus({ preventScroll: true }); }, 650);
    });
  }
  // يعرض الإعلانات المستحقة تباعًا (حتى ٣)، بتأخير بسيط حتى يستقر أول ما يراه الزائر
  async function run(list, o) {
    o = o || {}; const q = (list || []).filter(due).slice(0, 3); if (!q.length || document.querySelector('.kpop')) return;
    await new Promise(r => setTimeout(r, o.delay == null ? 900 : o.delay));
    for (let i = 0; i < q.length; i++) { await show(q[i], { ...o, total: q.length, index: i }); await new Promise(r => setTimeout(r, 280)); }
  }
  window.KPopup = { run, show, inline, preview: (p, o) => show(p, { ...(o || {}), preview: true }), THEMES: ['aurora', 'festival', 'bus', 'gold', 'alert', 'night'], DEF_ICON };
})();
