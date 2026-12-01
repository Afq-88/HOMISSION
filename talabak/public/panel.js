/* إطار لوحة التحكم: شريط جانبي، بحث سريع (Ctrl+K)، مفضلة، اختصارات، صفحة «أماني»، وتأكيد الإجراءات بالبصمة. */
(function () {
  'use strict';
  const ST = window.ST, esc = ST.esc, app = ST.app, KP = window.KP;
  const $ = id => document.getElementById(id);
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } } };
  const AR = '٠١٢٣٤٥٦٧٨٩', nar = n => String(n).replace(/\d/g, d => AR[d]);

  // ---------- الأيقونات (خطوط بسيطة بعرض 24) ----------
  const P = {
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01', plus: 'M12 5v14M5 12h14',
    kiosk: 'M4 4h16v11H4zM9 20h6M12 15v5', qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2', link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    rep: 'M12 21s-7-6.3-7-12a7 7 0 0 1 14 0c0 5.7-7 12-7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', dup: 'M8 8h12v12H8zM4 16V4h12',
    svc: 'M4 5h7v7H4zM13 5h7v7h-7zM4 14h7v6H4zM13 14h7v6h-7z', dept: 'M3 21h18M5 21V8l7-4 7 4v13M9 21v-5h6v5', gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8', disk: 'M5 3h11l3 3v15H5zM8 3v6h8V3M8 21v-7h8v7', log: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', key: 'M2.5 18.5V21.5h3l7.2-7.2M15.5 3a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zM16.5 7.5h.01', star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    bell: 'M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 21h4', bolt: 'M13 2L4 14h7l-1 8 9-12h-7z', moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z', out: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', cal: 'M4 5h16v16H4zM4 10h16M9 3v4M15 3v4M8 14h3M8 17h6', trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4', chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12zM8.5 12h.01M12 12h.01M15.5 12h.01',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5', more: 'M5 12h.01M12 12h.01M19 12h.01', pw: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z',
  };
  const ico = (k, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[k] || P.list}"/></svg>`;
  ST.ico = ico;

  // ---------- خريطة التنقل ----------
  const MENU = [
    { g: '', items: [['#/admin', 'compass', 'مركز التحكم', 'dashboard.view', 'لوحة المؤشرات والزوار الآن'], ['#/', 'list', 'الطلبات', null, 'استقبال الطلبات ومتابعتها'], ['#/new', 'plus', 'تسجيل طلب', 'requests.create', 'سجّل طلبًا نيابة عن الزائر']] },
    { g: 'الجناح والميدان', items: [['#/admin/kiosks', 'kiosk', 'أجهزة الجناح', 'kiosks.manage', 'حالة الأجهزة والتحكم بها'], ['#/admin/poster', 'qr', 'ملصق QR', 'kiosks.manage', 'ملصق A4 للطباعة'], ['#/admin/links', 'link', 'الروابط', 'kiosks.manage', 'روابط التسجيل والأكواد'], ['#/admin/reps', 'rep', 'المندوبون', 'kiosks.manage', 'روابط شخصية للمندوبين']] },
    { g: 'الفريق', items: [['#/team/shift', 'clock', 'مناوبتي', 'shifts.use', 'الحضور في الجناح وملاحظة التسليم'], ['#/admin/shifts', 'cal', 'جدول المناوبات', 'shifts.manage', 'من حضر ومتى وكم ساعة'], ['#/admin/team', 'trophy', 'أداء الفريق', 'team.view', 'المنجز والتواصل وسرعة الرد'], ['#/admin/templates', 'chat', 'الردود الجاهزة', 'templates.manage', 'نصوص رسائل موحّدة للعملاء']] },
    { g: 'التحليل', items: [['#/admin/reports', 'chart', 'التقارير', 'reports.view', 'مؤشرات وجداول وتصدير'], ['#/admin/duplicates', 'dup', 'المكررات', 'duplicates.manage', 'الطلبات المتشابهة']] },
    { g: 'المحتوى والإعدادات', items: [['#/admin/services', 'svc', 'الخدمات والحقول', 'services.manage', 'الخدمات وخياراتها وحقول التواصل'], ['#/admin/departments', 'dept', 'الإدارات', 'departments.manage', 'تصنيف الطلبات'], ['#/admin/popups', 'bell', 'الإعلانات المنبثقة', 'announcements.manage', 'بطاقات ترحيب للزوار والموظفين'], ['#/admin/settings', 'gear', 'الإعدادات', 'settings.manage', 'الفعالية والرسائل والاحتفاظ']] },
    { g: 'الأمان والنظام', items: [['#/admin/users', 'users', 'المستخدمون والصلاحيات', 'users.manage', 'الحسابات والصلاحيات'], ['#/admin/backups', 'disk', 'النسخ الاحتياطي', 'backups.manage', 'نسخ مشفّرة واستعادة'], ['#/admin/audit', 'log', 'سجل التدقيق', 'audit.view', 'من فعل ماذا ومتى'], ['#/me/security', 'shield', 'أماني والبصمة', null, 'البصمة وكلمة المرور والتحقق']] },
  ];
  const ALL = MENU.flatMap(g => g.items.map(i => ({ h: i[0], ic: i[1], t: i[2], perm: i[3], d: i[4], g: g.g || 'الرئيسية' })));
  const allowed = () => ALL.filter(i => !i.perm || ST.can(i.perm));
  const curHash = () => { const h = location.hash || '#/'; return h.startsWith('#/r/') ? '#/' : h; };
  const isOn = h => { const c = curHash(); return h === '#/' ? c === '#/' || c === '#' : h === '#/admin' ? c === '#/admin' : c === h || c.startsWith(h + '/'); };
  ST.ROUTE_PERM['admin'] = 'dashboard.view';
  ST.ALL_TOOLS = ALL;
  const favs = () => store.get('tm_favs', []);
  ST.toggleFav = h => { const f = favs(); const i = f.indexOf(h); if (i >= 0) f.splice(i, 1); else f.push(h); store.set('tm_favs', f.slice(0, 8)); paintSide(); return i < 0; };
  ST.isFav = h => favs().includes(h);

  let unread = 0;
  ST.paintUnread = n => { unread = n; const b = document.querySelector('.s-nav a[href="#/"] .s-badge, .bbar a[href="#/"] .s-badge'); document.querySelectorAll('[data-unread]').forEach(x => { x.textContent = n ? nar(n > 99 ? '99+' : n) : ''; x.hidden = !n; }); return b; };

  function paintSide() {
    const ok = allowed(), okSet = new Set(ok.map(i => i.h));
    const a = i => `<a href="${i.h}" class="${isOn(i.h) ? 'on' : ''}" ${isOn(i.h) ? 'aria-current="page"' : ''} title="${esc(i.t)}">${ico(i.ic)}<span class="s-lbl">${esc(i.t)}</span>${i.h === '#/' ? `<b class="s-badge" data-unread ${unread ? '' : 'hidden'}>${unread ? nar(unread) : ''}</b>` : ''}</a>`;
    const fav = favs().filter(h => okSet.has(h)).map(h => ok.find(i => i.h === h));
    let html = fav.length ? `<div class="s-grp fav"><h4><span class="s-lbl">المفضلة</span></h4>${fav.map(a).join('')}</div>` : '';
    html += MENU.map(g => { const it = g.items.map(i => ok.find(x => x.h === i[0])).filter(Boolean); return it.length ? `<div class="s-grp">${g.g ? `<h4><span class="s-lbl">${esc(g.g)}</span></h4>` : ''}${it.map(a).join('')}</div>` : ''; }).join('');
    $('navin').innerHTML = html;
    // شريط الجوال السفلي: أهم ٤ وجهات + القائمة
    const pick = ['#/admin', '#/', '#/new'].filter(h => okSet.has(h)).map(h => ok.find(i => i.h === h));
    $('bbar').innerHTML = pick.map(i => `<a href="${i.h}" class="${isOn(i.h) ? 'on' : ''}">${ico(i.ic, 22)}<span>${esc(i.t === 'مركز التحكم' ? 'الرئيسية' : i.t)}</span>${i.h === '#/' ? `<b class="s-badge" data-unread ${unread ? '' : 'hidden'}>${unread ? nar(unread) : ''}</b>` : ''}</a>`).join('')
      + `<button type="button" data-cmdk>${ico('search', 22)}<span>بحث</span></button><button type="button" data-menu>${ico('more', 22)}<span>المزيد</span></button>`;
  }
  function paintCrumb() {
    const c = curHash(), it = ALL.find(i => isOn(i.h)), el = $('tcrumb');
    if ((location.hash || '').startsWith('#/r/')) { el.innerHTML = `<a href="#/">الطلبات</a><i>‹</i><b>تفاصيل طلب</b>`; return; }
    if (!it) { el.innerHTML = '<b>لوحة التحكم</b>'; return; }
    const home = ST.can('dashboard.view') && c !== '#/admin' ? '<a href="#/admin">مركز التحكم</a><i>‹</i>' : '';
    el.innerHTML = `${home}${it.g && it.g !== 'الرئيسية' ? `<span class="t-g">${esc(it.g)}</span><i>‹</i>` : ''}<b>${esc(it.t)}</b>`;
  }
  ST.crumb = () => {}; // استُبدل بمسار الشريط العلوي

  ST.shell = function () {
    const me = ST.me;
    $('who').textContent = me.display_name; $('whorole').textContent = ST.isAdmin() ? 'مدير النظام' : 'موظف';
    $('meav').textContent = (me.display_name || '?').trim().charAt(0); $('meav').classList.toggle('adm', ST.isAdmin());
    $('logout').hidden = false; $('nav').hidden = false; $('bbar').hidden = false;
    paintSide(); paintCrumb(); paintEvent(); closeDrawer(); if (ST.paintShiftPill) ST.paintShiftPill();
  };

  // ---------- حالة الدخول/الخروج ----------
  const navEl = $('nav');
  new MutationObserver(() => { const out = navEl.hidden; document.body.classList.toggle('out', out); if (out) { $('bbar').hidden = true; closeDrawer(); } }).observe(navEl, { attributes: true, attributeFilter: ['hidden'] });

  // ---------- طيّ الشريط الجانبي والدرج على الجوال ----------
  const setFold = (v, anim) => { if (anim) { document.body.classList.add('fold-anim'); setTimeout(() => document.body.classList.remove('fold-anim'), 400); } document.body.classList.toggle('folded', v); $('sidefold').setAttribute('aria-label', v ? 'توسيع القائمة' : 'طي القائمة'); $('sidefold').title = v ? 'توسيع القائمة' : 'طي القائمة'; store.set('tm_fold', v); };
  setFold(!!store.get('tm_fold', false));
  $('sidefold').onclick = () => setFold(!document.body.classList.contains('folded'), true);
  function openDrawer() { document.body.classList.add('drawer'); $('scrim').hidden = false; $('burger').setAttribute('aria-expanded', 'true'); const f = $('navin').querySelector('a.on') || $('navin').querySelector('a'); if (f) setTimeout(() => f.focus(), 120); }
  function closeDrawer() { if (!document.body.classList.contains('drawer')) return; document.body.classList.remove('drawer'); $('scrim').hidden = true; $('burger').setAttribute('aria-expanded', 'false'); }
  $('burger').onclick = openDrawer; $('scrim').onclick = closeDrawer;
  $('bbar').addEventListener('click', e => { if (e.target.closest('[data-menu]')) openDrawer(); if (e.target.closest('[data-cmdk]')) palette(); });
  window.addEventListener('hashchange', () => { if (ST.me) { paintSide(); paintCrumb(); } closeDrawer(); });

  // ---------- الساعة وتقدّم الفعالية ----------
  function tick() { try { $('tclock').textContent = new Date().toLocaleTimeString('ar-KW-u-nu-arab', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kuwait' }); } catch { /* */ } }
  tick(); setInterval(tick, 20e3);
  function paintEvent() {
    const ev = ST.cfg && ST.cfg.event, el = $('sevent'); if (!ev || !ev.start || !ev.end) { el.hidden = true; return; }
    const d0 = new Date(ev.start + 'T00:00:00+03:00'), d1 = new Date(ev.end + 'T23:59:59+03:00'), now = Date.now(), total = Math.max(1, Math.round((d1 - d0) / 864e5));
    const day = Math.min(total, Math.max(0, Math.ceil((now - d0) / 864e5))), pct = Math.min(1, Math.max(0, (now - d0) / (d1 - d0)));
    const txt = now < d0 ? `يبدأ بعد ${nar(Math.ceil((d0 - now) / 864e5))} يوم` : now > d1 ? 'انتهت الفعالية' : `اليوم ${nar(day)} من ${nar(total)}`;
    const C = 2 * Math.PI * 17;
    el.hidden = false; el.title = (ev.name || 'الفعالية') + ' — ' + txt;
    el.innerHTML = `<svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true"><circle cx="22" cy="22" r="17" class="r0"/><circle cx="22" cy="22" r="17" class="r1" stroke-dasharray="${(C * pct).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 22 22)"/><text x="22" y="26.5" text-anchor="middle">${nar(Math.round(pct * 100))}٪</text></svg><span class="s-lbl"><b>${esc(ev.name || 'الفعالية')}</b><small>${txt}</small></span>`;
  }

  // ---------- الإعلان أعلى المحتوى ----------
  ST.notice = n => KNotice.set(n, { host: 'staffnote', mode: 'flow', after: $('tbar') });

  // ---------- البحث السريع (Ctrl+K) ----------
  function actions() {
    const A = [];
    if (ST.can('requests.create')) A.push({ t: 'تسجيل طلب جديد', d: 'افتح نموذج التسجيل', ic: 'plus', go: () => { location.hash = '#/new'; } });
    if (ST.can('backups.manage')) A.push({ t: 'نسخة احتياطية الآن', d: 'نسخة مشفّرة فورية', ic: 'disk', go: async () => { try { await ST.api('POST', '/api/admin/backups'); ST.toast('تمت النسخة الاحتياطية'); } catch (e) { ST.toast(e.message, true); } } });
    if (ST.can('settings.manage')) A.push({ t: 'إيقاف/تشغيل استقبال الطلبات', d: 'من مركز التحكم', ic: 'bolt', go: () => { location.hash = '#/admin'; } });
    A.push({ t: 'تفعيل البصمة على هذا الجهاز', d: KP.label, ic: 'key', go: () => { location.hash = '#/me/security'; } });
    A.push({ t: 'تغيير كلمة المرور', d: 'حسابي', ic: 'pw', go: () => ST.changePassword() });
    A.push({ t: 'اختصارات لوحة المفاتيح', d: 'اضغط ؟ في أي وقت', ic: 'more', go: shortcuts });
    A.push({ t: 'تسجيل الخروج', d: '', ic: 'out', go: () => $('logout').click() });
    return A;
  }
  function palette(seed) {
    if (!ST.me || document.querySelector('.cmdk')) return;
    const bg = document.createElement('div'); bg.className = 'cmdk'; bg.innerHTML = `<div class="ck" role="dialog" aria-modal="true" aria-label="بحث سريع"><div class="ck-in">${ico('search', 22)}<input id="ckq" type="search" placeholder="اكتب اسم أداة، أو رقم طلب، أو هاتف…" autocomplete="off" aria-controls="ckl" aria-activedescendant=""><kbd>Esc</kbd></div><ul id="ckl" role="listbox"></ul><div class="ck-ft"><span><kbd>↑</kbd><kbd>↓</kbd> تنقّل</span><span><kbd>Enter</kbd> فتح</span><span><kbd>☆</kbd> تثبيت في المفضلة</span></div></div>`;
    document.body.appendChild(bg); const q = bg.querySelector('#ckq'), ul = bg.querySelector('#ckl'); let items = [], sel = 0;
    const close = () => { bg.remove(); document.removeEventListener('keydown', key, true); };
    const norm = s => String(s || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[٠-٩]/g, d => AR.indexOf(d));
    function render() {
      const v = norm(q.value.trim()), tools = allowed(), f = favs();
      const tl = tools.filter(i => !v || norm(i.t + ' ' + i.d + ' ' + i.g).includes(v)).sort((a, b) => (f.includes(b.h) - f.includes(a.h)));
      const ac = actions().filter(a => !v || norm(a.t + ' ' + a.d).includes(v));
      items = []; const numeric = /^[\d\s+\-]+$/.test(v);
      const find = v ? { kind: 'find', t: `ابحث في الطلبات عن «${q.value.trim()}»`, d: 'رقم الطلب أو الاسم أو الهاتف', ic: 'search', go: () => { ST.setFilter && ST.setFilter({ q: q.value.trim() }); if (location.hash === '#/' || !location.hash) ST.route(); else location.hash = '#/'; } } : null;
      if (find && (numeric || !(tl.length + ac.length))) items.push(find);
      tl.forEach(i => items.push({ kind: 'tool', h: i.h, t: i.t, d: i.g + ' · ' + i.d, ic: i.ic, go: () => { location.hash = i.h; } }));
      ac.forEach(a => items.push({ kind: 'act', ...a }));
      if (find && !items.includes(find)) items.push(find);
      sel = Math.min(sel, Math.max(0, items.length - 1));
      ul.innerHTML = items.map((it, i) => `<li id="ck${i}" role="option" aria-selected="${i === sel}" class="${i === sel ? 'sel' : ''}" data-i="${i}"><span class="ck-ic k-${it.kind}">${ico(it.ic)}</span><span class="ck-t"><b>${esc(it.t)}</b>${it.d ? `<small>${esc(it.d)}</small>` : ''}</span>${it.kind === 'tool' ? `<button type="button" class="ck-star ${ST.isFav(it.h) ? 'on' : ''}" data-star="${esc(it.h)}" aria-label="${ST.isFav(it.h) ? 'إزالة من المفضلة' : 'تثبيت في المفضلة'}">${ST.isFav(it.h) ? '★' : '☆'}</button>` : `<i class="ck-k">${it.kind === 'act' ? 'إجراء' : ''}</i>`}</li>`).join('') || '<li class="ck-empty">لا نتائج</li>';
      q.setAttribute('aria-activedescendant', items.length ? 'ck' + sel : '');
      const s = ul.querySelector('.sel'); if (s) s.scrollIntoView({ block: 'nearest' });
    }
    const run = i => { const it = items[i]; if (!it) return; close(); it.go(); };
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, items.length); render(); } else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + items.length) % Math.max(1, items.length); render(); } else if (e.key === 'Enter' && document.activeElement === q) { e.preventDefault(); run(sel); }
    }
    document.addEventListener('keydown', key, true);
    q.oninput = () => { sel = 0; render(); };
    ul.onclick = e => { const st = e.target.closest('[data-star]'); if (st) { const on = ST.toggleFav(st.dataset.star); ST.toast(on ? 'ثُبّتت في المفضلة' : 'أُزيلت من المفضلة'); render(); q.focus(); return; } const li = e.target.closest('[data-i]'); if (li) run(+li.dataset.i); };
    bg.onclick = e => { if (e.target === bg) close(); };
    if (seed) q.value = seed; render(); q.focus();
  }
  ST.palette = palette;
  $('cmdk').onclick = () => palette(); $('cmdk2').onclick = () => palette();
  function shortcuts() {
    ST.modal(`<h2>اختصارات لوحة المفاتيح</h2><ul class="kbd-list"><li><span><kbd>Ctrl</kbd> + <kbd>K</kbd> أو <kbd>/</kbd></span><b>البحث السريع والتنقل</b></li><li><span><kbd>N</kbd></span><b>تسجيل طلب جديد</b></li><li><span><kbd>G</kbd> ثم <kbd>H</kbd></span><b>مركز التحكم</b></li><li><span><kbd>G</kbd> ثم <kbd>R</kbd></span><b>قائمة الطلبات</b></li><li><span><kbd>[</kbd></span><b>طيّ الشريط الجانبي أو توسيعه</b></li><li><span><kbd>؟</kbd></span><b>هذه القائمة</b></li></ul><div class="actions"><button class="btn btn-primary" data-close>حسنًا</button></div>`);
  }
  let gMode = 0;
  document.addEventListener('keydown', e => {
    if (!ST.me || document.body.classList.contains('out')) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K' || e.key === 'ك')) { e.preventDefault(); palette(); return; }
    const t = e.target, typing = t && (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable);
    if (typing || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal-bg, .cmdk')) return;
    const k = e.key.toLowerCase();
    if (gMode && Date.now() - gMode < 1200) { gMode = 0; if (k === 'h' || k === 'ا') { if (ST.can('dashboard.view')) location.hash = '#/admin'; } else if (k === 'r' || k === 'ق') location.hash = '#/'; return; }
    if (k === '/') { e.preventDefault(); palette(); } else if (k === '?' || k === '؟') shortcuts(); else if (k === 'g' || k === 'ل') gMode = Date.now(); else if ((k === 'n' || k === 'ى') && ST.can('requests.create')) location.hash = '#/new'; else if (k === '[' || k === ']') setFold(!document.body.classList.contains('folded'));
  });

  // ---------- تأكيد الهوية: البصمة أولًا، وكلمة المرور بديل ----------
  const pwReauth = ST.reauth;
  ST.reauth = (totp, data) => new Promise(async (resolve, reject) => {
    const can = data && data.passkey && await KP.available();
    if (!can) return pwReauth(totp).then(resolve, reject);
    const m = ST.modal(`<div class="bio-box" data-st="idle"><div class="bio-art">${KP.art()}<svg class="bio-ok" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></div>
      <h2>التأكيد ${esc(KP.by)}</h2><p class="lead">هذا إجراء حساس. أكّد أنك أنت ببصمتك — لا حاجة لكلمة المرور أو رمز التحقق. يبقى التأكيد صالحًا ٥ دقائق.</p>
      <div id="berr"></div><div class="actions"><button type="button" class="btn btn-primary bio-go">${ico('key', 18)} تأكيد الآن</button><button type="button" class="btn btn-ghost" data-close>إلغاء</button></div>
      <button type="button" class="linkish" data-pw>استخدم كلمة المرور بدلًا من ذلك</button></div>`);
    let done = false; const bg = m.el.parentNode, box = m.el.querySelector('.bio-box');
    bg.addEventListener('click', e => { if (!done && (e.target === bg || e.target.closest('[data-close]'))) { done = true; reject(new Error('أُلغي تأكيد الهوية')); } });
    m.el.querySelector('[data-pw]').onclick = () => { done = true; m.close(); pwReauth(totp).then(resolve, reject); };
    const go = m.el.querySelector('.bio-go');
    go.onclick = async () => {
      go.disabled = true; box.dataset.st = 'scan'; m.el.querySelector('#berr').innerHTML = '';
      try {
        const o = await ST.api('POST', '/api/auth/passkey/reauth/options', {}); const a = await KP.get(o);
        await ST.api('POST', '/api/auth/passkey/reauth', a); box.dataset.st = 'ok'; done = true;
        setTimeout(() => { m.close(); resolve(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 650);
      } catch (e) { box.dataset.st = 'idle'; go.disabled = false; m.el.querySelector('#berr').innerHTML = `<div class="notice bad" role="alert">${esc(e.name ? KP.why(e) : e.message)}</div>`; }
    };
    go.focus();
  });

  // ---------- الدخول بالبصمة ----------
  ST.loginExtras = async function () {
    const f = $('lf'); if (!f || !KP.basic()) return;
    const card = f.closest('.login'); card.classList.add('has-art');
    const wrap = document.createElement('div'); wrap.className = 'pk-login';
    wrap.innerHTML = `<div class="or"><span>أو</span></div><button type="button" class="btn pk-btn">${KP.art()}<span>الدخول ${esc(KP.by)}</span></button>`;
    f.after(wrap);
    wrap.querySelector('.pk-btn').onclick = async ev => {
      const b = ev.currentTarget; b.disabled = true; b.classList.add('scan');
      try { const o = await ST.api('POST', '/api/auth/passkey/login/options', {}); const a = await KP.get(o); const r = await ST.api('POST', '/api/auth/passkey/login', a); ST.me = r.user; ST.start(); }
      catch (e) { $('lerr').innerHTML = `<div class="notice bad" role="alert">${esc(e.name ? KP.why(e) : e.message)}</div>`; b.disabled = false; b.classList.remove('scan'); }
    };
  };

  // ---------- صفحة «أماني والبصمة» ----------
  ST.routes['me/security'] = async function () {
    const [list, me] = await Promise.all([ST.api('GET', '/api/auth/passkeys'), ST.api('GET', '/api/auth/me')]); ST.me = me.user;
    const ok = await KP.available(), fmt = iso => iso ? new Date(iso).toLocaleDateString('ar-KW-u-nu-arab', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kuwait' }) : '—';
    const n = list.items.length, score = (ST.me.totp ? 1 : 0) + (n ? 1 : 0) + 1;
    app.innerHTML = `<div class="sec">
      <section class="sec-hero"><div class="sec-shield" data-score="${score}">${ico('shield', 64)}<b>${nar(score)}/٣</b></div><div><h1>أمان حسابك</h1><p>فعّل البصمة لتؤكد الإجراءات الحساسة بلمسة أو نظرة بدل كتابة كلمة المرور ورمز التحقق في كل مرة. بصمتك لا تغادر جهازك أبدًا؛ يصل الخادم توقيعًا رقميًا فقط.</p></div></section>
      <section class="card sec-card"><div class="sec-h"><span class="sec-ic bio-c">${KP.art()}</span><div><h2>البصمة (${esc(KP.label)})</h2><p class="muted">${!list.enabled ? 'معطّلة حاليًا من مدير النظام.' : ok ? 'جهازك يدعم البصمة.' : KP.basic() ? 'هذا الجهاز لا يملك بصمة مفعّلة، يمكنك استخدام جوالك.' : 'تعمل البصمة فقط على الرابط الآمن https للموقع.'}</p></div>
        ${list.enabled && ok ? '<button type="button" class="btn btn-primary" id="pkadd">أضف هذا الجهاز</button>' : ''}</div>
        <div class="pk-list">${list.items.map(p => `<div class="pk"><span class="pk-ic">${ico('key', 20)}</span><div><b>${esc(p.name)}</b><small>أُضيف ${fmt(p.created_at)} · آخر استخدام ${p.last_used ? fmt(p.last_used) : 'لم يُستخدم بعد'}</small></div><button type="button" class="btn btn-ghost btn-sm" data-ren="${esc(p.id)}" data-n="${esc(p.name)}">تسمية</button><button type="button" class="btn btn-ghost btn-sm danger" data-del="${esc(p.id)}">إزالة</button></div>`).join('') || '<p class="muted pk-empty">لا توجد أجهزة مسجّلة بعد.</p>'}</div></section>
      <div class="sec-cols"><section class="card sec-card"><div class="sec-h"><span class="sec-ic">${ico('pw', 26)}</span><div><h2>كلمة المرور</h2><p class="muted">تبقى طريقة الدخول الأساسية وبديلًا للبصمة.</p></div><button type="button" class="btn btn-ghost" id="chpw2">تغيير</button></div></section>
      <section class="card sec-card"><div class="sec-h"><span class="sec-ic">${ico('bell', 26)}</span><div><h2>التحقق الثنائي</h2><p class="muted">${ST.me.totp ? 'مفعّل ✓ — يُطلب عند الدخول بكلمة المرور.' : 'غير مفعّل.'}</p></div><span class="badge ${ST.me.totp ? 's-ready' : 's-needs_info'}">${ST.me.totp ? 'مفعّل' : 'غير مفعّل'}</span></div></section></div>
      <p class="muted sec-note">الدخول بالبصمة يعادل كلمة المرور + رمز التحقق معًا، لأنه يتطلب جهازك وبصمتك في آن واحد. إن فقدت جهازك أزِله من هنا، أو اطلب من مدير النظام إزالة بصماتك.</p></div>`;
    const add = $('pkadd'); if (add) add.onclick = async () => {
      add.disabled = true;
      try { const o = await ST.api('POST', '/api/auth/passkey/register/options', {}); const c = await KP.create(o); c.name = KP.deviceName; await ST.api('POST', '/api/auth/passkey/register', c); ST.toast(`تم — صار بإمكانك التأكيد ${KP.by}`); store.set('tm_bio_nudge', 'done'); document.querySelectorAll('.bio-nudge').forEach(x => x.remove()); ST.route(); }
      catch (e) { add.disabled = false; if (e.message !== 'أُلغي تأكيد الهوية') ST.toast(e.name ? KP.why(e) : e.message, true); }
    };
    $('chpw2').onclick = () => ST.changePassword();
    app.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (!(await ST.confirm('إزالة هذا الجهاز؟ لن يعود بإمكانه التأكيد بالبصمة.', 'إزالة', true))) return; try { await ST.api('DELETE', '/api/auth/passkeys/' + encodeURIComponent(b.dataset.del)); ST.toast('أُزيل الجهاز'); ST.route(); } catch (e) { ST.toast(e.message, true); } });
    app.querySelectorAll('[data-ren]').forEach(b => b.onclick = () => { const m = ST.modal(`<h2>تسمية الجهاز</h2><form><div class="field"><input name="n" maxlength="40" value="${esc(b.dataset.n)}" required></div><div class="actions"><button class="btn btn-primary">حفظ</button><button type="button" class="btn btn-ghost" data-close>إلغاء</button></div></form>`); const f = m.el.querySelector('form'); f.n.select(); f.onsubmit = async e => { e.preventDefault(); try { await ST.api('PATCH', '/api/auth/passkeys/' + encodeURIComponent(b.dataset.ren), { name: f.n.value }); m.close(); ST.route(); } catch (err) { ST.toast(err.message, true); } }; });
  };

  // ---------- اقتراح تفعيل البصمة مرة واحدة على كل جهاز ----------
  ST.bioNudge = async function () {
    if (!ST.me || ST.me.passkeys || !ST.me.passkeys_on || store.get('tm_bio_nudge', '') || location.hash === '#/me/security') return;
    if (!(await KP.available())) return;
    const el = document.createElement('div'); el.className = 'bio-nudge'; el.setAttribute('role', 'status');
    el.innerHTML = `<span class="bn-art">${KP.art()}</span><div><b>أكّد ${esc(KP.by)} بدل الرموز</b><small>أكّد الإجراءات الحساسة ببصمتك بدل كلمة المرور ورمز التحقق.</small></div><a class="btn btn-primary btn-sm" href="#/me/security">فعّلها الآن</a><button type="button" class="s-ib" aria-label="لاحقًا">✕</button>`;
    el.querySelector('a').onclick = () => { store.set('tm_bio_nudge', 'seen'); el.remove(); };
    el.querySelector('button').onclick = () => { store.set('tm_bio_nudge', 'later'); el.remove(); };
    document.body.appendChild(el);
  };

  // ---------- رأس موحّد لكل صفحة: أيقونة المجموعة + العنوان + الوصف + الإجراءات ----------
  const GC = { 'الرئيسية': '#35378f', 'الفريق': '#d9480f', 'الجناح والميدان': '#0e8f6e', 'التحليل': '#b7791f', 'المحتوى والإعدادات': '#7a49d6', 'الأمان والنظام': '#c0392b' };
  function decorate() {
    if (!ST.me || document.body.classList.contains('out') || (location.hash || '').startsWith('#/r/')) return;
    const h1 = app.querySelector('h1'); if (!h1 || h1.closest('.pgh, .cc, .sec, .login, .receipt, .modal')) return;
    const h = (location.hash || '#/').startsWith('#/r/') ? null : ALL.find(i => isOn(i.h));
    let top = h1; while (top.parentElement && top.parentElement !== app) top = top.parentElement;
    if (top.parentElement !== app) return;
    let lead = h1.nextElementSibling && h1.nextElementSibling.matches('p.lead') ? h1.nextElementSibling : null;
    if (!lead && top !== h1 && top.nextElementSibling && top.nextElementSibling.matches('p.lead')) lead = top.nextElementSibling;
    const acts = top === h1 ? [] : [...top.querySelectorAll(':scope > button, :scope > a.btn, :scope > .badge, :scope > .tm-day, :scope > .row-actions')].filter(x => !x.contains(h1));
    const head = document.createElement('header'); head.className = 'pgh'; head.style.setProperty('--gc', GC[h ? h.g : 'الرئيسية'] || '#35378f');
    head.innerHTML = `<span class="pgh-ic" aria-hidden="true">${ico(h ? h.ic : 'list', 26)}</span><div class="pgh-t">${h && h.g !== 'الرئيسية' ? `<small>${esc(h.g)}</small>` : ''}</div><div class="pgh-a"></div>`;
    h1.removeAttribute('style'); head.querySelector('.pgh-t').appendChild(h1); if (lead) head.querySelector('.pgh-t').appendChild(lead);
    acts.forEach(a => head.querySelector('.pgh-a').appendChild(a));
    if (!head.querySelector('.pgh-a').children.length) head.querySelector('.pgh-a').remove();
    app.insertBefore(head, app.firstChild);
    if (top !== h1 && !top.textContent.trim() && !top.querySelector('img,svg,input,select,textarea,canvas')) top.remove();
  }
  let decT = 0; new MutationObserver(() => { clearTimeout(decT); decT = setTimeout(decorate, 0); }).observe(app, { childList: true });
  ST.decorate = decorate;
})();
