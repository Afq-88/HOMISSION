(function () {
  'use strict';
  const main = document.getElementById('main'), foot = document.getElementById('foot');
  const kiosk = location.pathname.replace(/\/+$/, '') === '/kiosk';
  const qs = new URLSearchParams(location.search);
  const allowed = ['qr_booth', 'kiosk', 'promo', 'web'];
  const source = kiosk ? 'kiosk' : (allowed.includes(qs.get('s')) ? qs.get('s') : 'web');
  if (kiosk) document.body.classList.add('kiosk');
  const clean = (v, n) => /^[A-Za-z0-9_-]+$/.test(v || '') ? v.slice(0, n) : '';
  const tag = clean(qs.get('b'), 30), rep = clean(qs.get('rep'), 20);

  const T = (x, p) => (window.I18N ? I18N.t(x, p) : x), esc = s => KForm.esc(s);
  let cfg = null, formApi = null;
  function fail(msg) { main.innerHTML = `<div class="vwrap narrow" style="padding-top:130px"><div class="card"><div class="notice bad" role="alert">${esc(T(msg))}</div><div class="actions"><button class="btn btn-primary" id="retry">${esc(T('إعادة المحاولة'))}</button></div></div></div>`; document.getElementById('retry').onclick = load; }
  function chrome() { // النصوص الثابتة خارج النموذج
    document.getElementById('appname').textContent = T('طلبك معنا');
    document.title = T('طلبك معنا') + ' — ' + T('شركة النقل العام الكويتية');
    const ev = document.getElementById('evname'); ev.textContent = T('شركة النقل العام الكويتية');
    if (cfg) foot.innerHTML = `<div class="foot-logo"><img src="/brand/logo.png" width="150" height="64" alt="KPTC"></div><p>🔒 ${esc(T(cfg.privacy_text))}</p><p>${esc(T('هذا النموذج لتسجيل الاهتمام بالخدمة ومتابعته؛ تسجيل الطلب لا يُعد تأكيدًا للحجز أو تفعيلًا للخدمة، وتخضع الأسعار والتوافر للتأكيد من الجهة المختصة.'))}</p>`;
    document.getElementById('langcur').textContent = I18N.info().name;
    const menu = document.getElementById('langmenu');
    menu.innerHTML = I18N.LANGS.map(l => `<li role="none"><button type="button" role="menuitemradio" aria-checked="${l.code === I18N.lang()}" data-lang="${l.code}" lang="${l.code}" dir="${l.dir}"><span>${esc(l.name)}</span>${l.code === I18N.lang() ? '<i>✓</i>' : ''}</button></li>`).join('');
  }
  function setupLang() {
    const btn = document.getElementById('langbtn'), menu = document.getElementById('langmenu');
    const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.onclick = e => { e.stopPropagation(); const open = menu.hidden; menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); if (open) { const c = menu.querySelector('[aria-checked="true"]'); if (c) c.focus(); } };
    menu.onclick = e => { const b = e.target.closest('[data-lang]'); if (!b) return; close(); I18N.set(b.dataset.lang, { persist: !kiosk }); btn.focus(); };
    document.addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { close(); btn.focus(); } });
    I18N.onChange(() => { chrome(); remountMap(); const th = document.querySelector('#mubarakiya .rt-head'); if (th) th.outerHTML = teaserHtml(); if (formApi) formApi.refresh(); else if (cfg && !cfg.event.accepting) closedCard(); });
  }
  function closedCard() { main.innerHTML = `<div class="vwrap narrow" style="padding-top:130px"><div class="card"><h1>${esc(T('استقبال الطلبات متوقف'))}</h1><p>${esc(T(cfg.event.closed_message))}</p></div></div>`; }
  // ---------- قسم «خط المباركية المجاني» (خريطة نبض المدينة): يُحمَّل عند الاقتراب منه فقط ----------
  const RS = ['/route/data.js', '/route/service.js', '/route/mub-core.js', '/route/mub-ui.js', '/route/pulse.js'];
  const AV = (document.currentScript && /[?&]v=([\w]+)/.exec(document.currentScript.src) || [])[1] || '1', vq = u => u + '?v=' + AV;
  const loadCss = href => new Promise(res => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = vq(href); l.onload = () => res(true); l.onerror = () => res(false); document.head.appendChild(l); });
  const loadJs = src => new Promise(res => { const s = document.createElement('script'); s.src = vq(src); s.onload = () => res(true); s.onerror = () => res(false); document.head.appendChild(s); });
  function teaserHtml() { return `<div class="rt-head"><span class="rt-eyebrow"><i aria-hidden="true">🚌</i>${esc(T('خدمة مجانية للزوار'))}</span><h2>${esc(T('كيف تصل إلى المهرجان؟'))}</h2><p>${esc(T('اركب خط المباركية المجاني من مجمع الوزارات، وتابع الطريق على الخريطة.'))}</p></div>`; }
  // الخريطة تُبنى بنصوصها عند التركيب، فنعيد بناءها بلغة الزائر الجديدة (على عنصر جديد كي لا تتراكم المراقبات)
  function remountMap() {
    const old = document.getElementById('rt-map'); if (!old || !window.MUB || !old.querySelector('.p-card')) return;
    const n = document.createElement('div'); n.className = old.className; n.id = 'rt-map'; old.replaceWith(n); MUB.mount(n, 'pulse');
  }
  function setupRoute() {
    if (!cfg || cfg.route_enabled === false || document.getElementById('mubarakiya')) return;
    const sec = document.createElement('section'); sec.id = 'mubarakiya'; sec.className = 'rt-sec'; sec.setAttribute('aria-labelledby', 'rt-h'); sec.innerHTML = teaserHtml() + '<div class="rt-map" id="rt-map"><div class="rt-load" aria-hidden="true"></div></div>';
    sec.querySelector('h2').id = 'rt-h'; main.appendChild(sec);
    const root = document.getElementById('form-root');
    // يظهر في الرئيسية وشاشة الاستلام، ويُخفى أثناء تعبئة الخطوات ٢–٤
    const sync = () => { sec.hidden = !!(root && root.querySelector('.svc-head')); }; sync(); new MutationObserver(sync).observe(root, { childList: true, subtree: true });
    let started = false; const start = async () => { if (started) return; started = true; await loadCss('/route/mub.css'); for (const s of RS) if (!(await loadJs(s))) { sec.hidden = true; sec.remove(); return; } window.MUB && MUB.mount(document.getElementById('rt-map'), 'pulse'); };
    if (!('IntersectionObserver' in window)) return start(); const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: '700px 0px' }); io.observe(sec);
  }
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('[data-promo]'); if (!a) return; e.preventDefault(); const t = document.getElementById('mubarakiya'); if (t) { t.hidden = false; t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); } });
  async function load() {
    try { const r = await fetch('/api/public/config', { cache: 'no-store' }); if (!r.ok) throw 0; cfg = await r.json(); }
    catch { return fail('تعذّر الاتصال بالخادم. تحقق من الإنترنت ثم أعد المحاولة. (لم يُسجَّل أي طلب)'); }
    chrome();
    if (!cfg.event.accepting) return closedCard();
    main.innerHTML = '<div id="form-root"></div>';
    formApi = KForm.mount(document.getElementById('form-root'), { config: cfg, mode: kiosk ? 'kiosk' : 'public', source, tag, rep, promo: !kiosk && cfg.route_enabled !== false, url: '/api/public/requests' });
    setupRoute(); banner(cfg.notice); presence(); popups();
  }
  // الإعلانات المنبثقة: لا تظهر على الجهاز اللوحي المشترك، وتُحسب مرات الظهور والنقر دون أي بيانات شخصية
  function popups() {
    if (kiosk || !window.KPopup || !cfg.popups || !cfg.popups.length) return;
    const ev = (id, t) => { try { fetch(`/api/public/popup/${id}/${t}`, { method: 'POST', headers: { 'X-Requested-With': 'talabak' }, keepalive: true }).catch(() => {}); } catch { /* */ } };
    KPopup.run(cfg.popups, { lang: () => I18N.lang(), closeLabel: () => T('إغلاق'), onEvent: ev, refresh: async id => { const r = await fetch('/api/public/config', { cache: 'no-store' }); const c = await r.json(); const x = (c.popups || []).find(q => q.id === id); return x && x.tr; } });
  }
  function banner(n) { window.KNotice && KNotice.set(n, { host: 'vnote', closeLabel: T('إغلاق'), on: v => document.body.classList.toggle('has-note', v) }); }
  // عدّاد الزوار المباشر: رمز عشوائي مؤقت في الجلسة فقط، بلا أي بيانات شخصية
  function presence() {
    if (kiosk) return; let id = ''; try { id = sessionStorage.getItem('tk_vid') || ''; } catch { /* */ }
    if (!/^[A-Za-z0-9]{12,32}$/.test(id)) { id = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join(''); try { sessionStorage.setItem('tk_vid', id); } catch { /* */ } }
    const scr = () => document.getElementById('receipt') ? 'done' : (document.querySelector('[data-tile]') ? 'browse' : 'form');
    const ping = () => { if (document.hidden) return; fetch('/api/public/ping', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'talabak' }, body: JSON.stringify({ id, screen: scr(), lang: (document.documentElement.lang || 'ar').slice(0, 3) }), keepalive: true }).then(r => r.ok ? null : null).catch(() => {}); };
    ping(); setInterval(ping, 20000); document.addEventListener('visibilitychange', () => { if (!document.hidden) ping(); });
  }
  // الكيوسك يبدأ بالعربية دائمًا (جهاز مشترك: لا نحفظ تفضيلات زائر)، والزائر العادي يُستعاد اختياره السابق أو لغة متصفحه
  setupLang();
  I18N.set(I18N.detect(!kiosk), { persist: false }).then(load);
})();
