/* مركز التحكم: مؤشرات حيّة، الزوار الآن، المتصلون (للمدير فقط)، إجراءات سريعة، الإعلانات، دليل الأدوات، وحالة النظام. */
(function () {
  'use strict';
  const ST = window.ST, esc = ST.esc, app = ST.app, R = ST.routes;
  const AR = '٠١٢٣٤٥٦٧٨٩', nar = n => String(n).replace(/\d/g, d => AR[d]);
  const fmtT = iso => { try { return new Date(iso).toLocaleTimeString('ar-KW-u-nu-arab', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kuwait' }); } catch { return ''; } };
  const ago = iso => { if (!iso) return '—'; const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000)); if (s < 20) return 'الآن'; if (s < 90) return 'منذ لحظات'; const m = Math.round(s / 60); if (m < 60) return 'منذ ' + nar(m) + ' دقيقة'; const h = Math.round(m / 60); if (h < 24) return 'منذ ' + nar(h) + ' ساعة'; return 'منذ ' + nar(Math.round(h / 24)) + ' يوم'; };
  const dur = sec => { const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60); return d ? `${nar(d)} يوم ${nar(h)} س` : h ? `${nar(h)} س ${nar(m)} د` : `${nar(m)} دقيقة`; };
  const PAGES = { '': 'قائمة الطلبات', '#/': 'قائمة الطلبات', '#/new': 'تسجيل طلب', '#/admin': 'مركز التحكم', '#/admin/reports': 'التقارير', '#/admin/kiosks': 'أجهزة الجناح', '#/admin/poster': 'ملصق QR', '#/admin/departments': 'الإدارات', '#/admin/duplicates': 'المكررات', '#/admin/users': 'المستخدمون', '#/admin/reps': 'المندوبون', '#/admin/services': 'الخدمات والحقول', '#/admin/settings': 'الإعدادات', '#/admin/links': 'الروابط', '#/admin/backups': 'النسخ الاحتياطي', '#/admin/audit': 'السجل' };
  const pageName = p => (p && p.startsWith('#/r/')) ? 'تفاصيل طلب' : (PAGES[p] || (p ? 'صفحة أخرى' : 'قائمة الطلبات'));
  const DEV = { phone: ['📱', 'جوال'], tablet: ['📲', 'لوحي'], desktop: ['💻', 'حاسب'] };
  const can = ST.can;

  // دليل الأدوات: مجموعات بألوان، تُفلتر حسب صلاحيات المستخدم
  const TOOLS = [
    { g: 'العمليات اليومية', c: '#35378f', items: [['#/', '📋', 'الطلبات', 'استقبال الطلبات ومتابعتها وإسنادها', null], ['#/new', '＋', 'تسجيل طلب', 'سجّل طلبًا نيابة عن الزائر', 'requests.create'], ['#/admin/duplicates', '🧬', 'المكررات', 'اكتشاف الطلبات المتشابهة ومعالجتها', 'duplicates.manage']] },
    { g: 'الجناح والميدان', c: '#0e8f6e', items: [['#/admin/kiosks', '🖥', 'أجهزة الجناح', 'حالة الأجهزة والتحكم بها عن بُعد', 'kiosks.manage'], ['#/admin/poster', '🔳', 'ملصق QR', 'الملصق الحصري للطباعة بحجم A4', 'kiosks.manage'], ['#/admin/links', '🔗', 'الروابط', 'روابط التسجيل والأكواد', 'kiosks.manage'], ['#/admin/reps', '🧭', 'المندوبون', 'روابط شخصية للمندوبين الميدانيين', 'kiosks.manage']] },
    { g: 'التحليل', c: '#e08a00', items: [['#/admin/reports', '📊', 'التقارير', 'مؤشرات وجداول وتصدير', 'reports.view']] },
    { g: 'المحتوى والإعدادات', c: '#7a49d6', items: [['#/admin/services', '🧩', 'الخدمات والحقول', 'الخدمات وخياراتها وحقول بيانات التواصل', 'services.manage'], ['#/admin/departments', '🏢', 'الإدارات', 'تصنيف الطلبات حسب الإدارة', 'departments.manage'], ['#/admin/popups', '🔔', 'الإعلانات المنبثقة', 'بطاقات ترحيب للزوار والموظفين', 'announcements.manage'], ['#/admin/settings', '⚙️', 'الإعدادات', 'الفعالية والرسائل والاحتفاظ بالبيانات', 'settings.manage']] },
    { g: 'الأمان والنظام', c: '#c0392b', items: [['#/admin/users', '🛡', 'المستخدمون والصلاحيات', 'الحسابات والصلاحيات التفصيلية', 'users.manage'], ['#/admin/backups', '💾', 'النسخ الاحتياطي', 'نسخ مشفّرة واستعادة', 'backups.manage'], ['#/admin/audit', '📜', 'سجل التدقيق', 'كل ما جرى في النظام ومن فعله', 'audit.view']] },
  ];

  function spark(hours, cur) { // أعمدة الزيارات خلال اليوم
    const mx = Math.max(3, ...hours.map(h => h.visits)), W = 480, H = 110, bw = W / 24;
    const bars = hours.map((h, i) => { const hh = Math.max(2, h.visits / mx * (H - 26)), x = i * bw + 2, y = H - 18 - hh, now = i === cur; return `<g><title>${nar(i)}:٠٠ — ${nar(h.visits)} زيارة · ذروة ${nar(h.peak)}</title><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${hh.toFixed(1)}" rx="3" fill="${now ? '#ffcb05' : (h.visits ? '#5b63e6' : '#dfe2f2')}" class="${now ? 'now' : ''}"/></g>`; }).join('');
    const ticks = [0, 6, 12, 18, 23].map(h => `<text x="${(h * bw + bw / 2).toFixed(1)}" y="${H - 3}" text-anchor="middle" font-size="10" fill="#6b6f90">${nar(h)}</text>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" class="cc-spark" role="img" aria-label="زيارات اليوم بالساعة">${bars}${ticks}</svg>`;
  }
  function weekBars(week) {
    const mx = Math.max(3, ...week.map(d => d.n)), days = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
    return `<div class="cc-week">${week.map((d, i) => { const wd = new Date(d.d + 'T12:00:00Z').getUTCDay(); return `<div class="wk ${i === 6 ? 'today' : ''}" title="${esc(d.d)}"><i style="height:${Math.max(6, d.n / mx * 84)}px"><b>${nar(d.n)}</b></i><span>${days[wd]}</span></div>`; }).join('')}</div>`;
  }
  function animate(el, to) { if (!el) return; const from = +el.dataset.v || 0; el.dataset.v = to; if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = nar(to); return; } const t0 = performance.now(); const step = now => { const t = Math.min(1, (now - t0) / 700); el.textContent = nar(Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3)))); if (t < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }

  R['admin'] = async function () {
    const me = ST.me, isAdmin = ST.isAdmin();
    const toolsHtml = TOOLS.map(g => { const items = g.items.filter(it => !it[4] || can(it[4])); if (!items.length) return ''; return `<section class="cc-grp" style="--gc:${g.c}"><h3>${esc(g.g)}</h3><div class="cc-tools">${items.map(([h, ic, t, d]) => `<a class="cc-tool" href="${h}"><span class="ci" aria-hidden="true">${ic}</span><span><b>${esc(t)}</b><small>${esc(d)}</small></span><i aria-hidden="true">←</i></a>`).join('')}</div></section>`; }).join('');
    const today = new Date().toLocaleDateString('ar-KW-u-nu-arab', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kuwait' });
    app.innerHTML = `<div class="cc">
      <section class="cc-hero"><div class="cc-hi"><small>${esc(today)}</small><h1>مرحبًا ${esc(me.display_name)}</h1><p>نظرة حيّة على المعرض: من يزور الصفحة الآن، وما الذي ينتظر المتابعة.</p></div>
        <div class="cc-live" id="cc-live"><div class="cc-sk"></div></div></section>
      <div class="cc-cols"><section class="card cc-card" id="cc-vis"></section><section class="card cc-card" id="cc-req"></section></div>
      <section class="card cc-card cc-duty" id="cc-duty"></section>
      ${isAdmin ? '<section class="card cc-card" id="cc-pres"></section>' : ''}
      <div class="cc-cols" id="cc-act"></div>
      <section class="card cc-card cc-sec" id="cc-sec"></section>
      <section class="cc-tools-wrap"><h2 class="cc-h">أدوات النظام <small class="muted">ثبّت أي أداة في المفضلة من البحث السريع <kbd>Ctrl K</kbd> ثم ☆</small></h2>${toolsHtml}</section>
      <section class="card cc-card" id="cc-health"></section></div>`;
    let first = true;
    async function load() {
      let d; try { d = await ST.api('GET', '/api/admin/dashboard'); } catch (e) { if (first) app.querySelector('.cc').insertAdjacentHTML('afterbegin', `<div class="notice bad">${esc(e.message)}</div>`); return; }
      if (!document.getElementById('cc-live')) return; paint(d); first = false;
    }
    function paint(d) {
      const v = d.visitors, r = d.requests, p = d.presence, live = document.getElementById('cc-live');
      const tile = (k, label, val, cls, sub) => `<div class="cc-t ${cls || ''}"><b data-k="${k}" data-v="0">${nar(0)}</b><span>${esc(label)}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
      if (!live.dataset.built) { live.innerHTML = tile('vis', 'زوّار على الصفحة الآن', v.now, 'vis', '') + (isAdmin ? tile('staff', 'موظفون متصلون', 0, 'stf', '') : tile('kio', 'أجهزة جناح متصلة', 0, 'stf', '')) + tile('today', 'طلبات اليوم', 0, 'rq', '') + tile('need', 'تحتاج متابعة', 0, 'warn', ''); live.dataset.built = 1; }
      animate(live.querySelector('[data-k=vis]'), v.now); animate(live.querySelector('[data-k=staff]'), p ? p.online.length : 0); animate(live.querySelector('[data-k=kio]'), d.kiosks.online); animate(live.querySelector('[data-k=today]'), r.today); animate(live.querySelector('[data-k=need]'), r.overdue + r.unassigned);
      live.querySelector('.vis small') || live.querySelector('.vis').insertAdjacentHTML('beforeend', '<small></small>'); live.querySelector('.vis small').innerHTML = `<i class="pulse"></i> مباشر · زيارات اليوم ${nar(v.today)}`;
      if (live.querySelector('.stf small') === null) live.querySelector('.stf').insertAdjacentHTML('beforeend', '<small></small>'); live.querySelector('.stf small').textContent = isAdmin ? `أجهزة الجناح: ${nar(d.kiosks.online)} من ${nar(d.kiosks.total)}` : `من ${nar(d.kiosks.total)} جهاز`;
      const tot = Math.max(1, v.browse + v.form + v.done), pc = n => (n / tot * 100).toFixed(1);
      const dv = ['phone', 'tablet', 'desktop'].filter(k => v[k]).map(k => `<span class="chip2">${DEV[k][0]} ${DEV[k][1]} <b>${nar(v[k])}</b></span>`).join('');
      const lg = Object.entries(v.langs || {}).map(([k, n]) => `<span class="chip2">${({ ar: 'العربية', en: 'English', ur: 'اردو', hi: 'हिन्दी', bn: 'বাংলা', fil: 'Filipino' })[k] || esc(k)} <b>${nar(n)}</b></span>`).join('');
      document.getElementById('cc-vis').innerHTML = `<h2>الزوار على الصفحة <small class="muted">بلا أي بيانات شخصية</small></h2>
        <div class="cc-big"><b>${nar(v.now)}</b><span>زائر الآن</span><em class="${v.today >= v.yesterday ? 'up' : 'dn'}">اليوم ${nar(v.today)} · أمس ${nar(v.yesterday)}</em></div>
        <div class="cc-stack" role="img" aria-label="توزيع الزوار"><i class="s-b" style="width:${pc(v.browse)}%"></i><i class="s-f" style="width:${pc(v.form)}%"></i><i class="s-d" style="width:${pc(v.done)}%"></i></div>
        <div class="cc-key"><span><i class="s-b"></i>يتصفحون ${nar(v.browse)}</span><span><i class="s-f"></i>يعبّئون طلبًا ${nar(v.form)}</span><span><i class="s-d"></i>أنهوا ${nar(v.done)}</span></div>
        ${spark(v.hours, v.hour)}<div class="cc-chips">${dv}${lg}${v.now ? '' : '<span class="muted">لا زوار الآن</span>'}</div><p class="muted cc-note">أعلى ازدحام اليوم: ${nar(v.peak)} زائر في وقت واحد.</p>`;
      document.getElementById('cc-req').innerHTML = `<h2>الطلبات</h2><div class="cc-nums"><a href="#/"><b>${nar(r.open)}</b><span>مفتوحة</span></a><a href="#/"><b>${nar(r.unassigned)}</b><span>غير مسندة</span></a><a href="#/" class="${r.overdue ? 'warn' : ''}"><b>${nar(r.overdue)}</b><span>متابعات متأخرة</span></a><a href="#/"><b>${nar(r.total)}</b><span>الإجمالي</span></a></div><h3 class="cc-sub">آخر ٧ أيام</h3>${weekBars(d.week)}`;
      if (isAdmin && p) { const row = x => `<div class="pr ${x.sid ? '' : ''}"><span class="av ${x.role === 'admin' ? 'adm' : ''}" aria-hidden="true">${esc((x.name || '?').trim().charAt(0))}</span><div class="pi"><b>${esc(x.name)}</b><small>${DEV[x.device] ? DEV[x.device][0] + ' ' + DEV[x.device][1] : ''} · ${esc(pageName(x.page))}</small></div><div class="pt"><span class="rolebadge ${x.role === 'admin' ? 'a' : ''}">${x.role === 'admin' ? 'مدير' : 'موظف'}</span><small>دخل ${fmtT(x.since)} · نشط ${ago(x.last_seen)}</small></div>${x.uid !== me.id ? `<button type="button" class="btn btn-ghost btn-sm" data-kick="${esc(x.sid)}" data-n="${esc(x.name)}">إنهاء الجلسة</button>` : '<small class="muted">أنت</small>'}</div>`;
        document.getElementById('cc-pres').innerHTML = `<h2>المتصلون الآن <small class="muted">للمدير فقط</small></h2>
          <div class="cc-pl">${p.online.map(x => row(x).replace('class="pr ', 'class="pr on ')).join('') || '<p class="muted">لا أحد متصل.</p>'}</div>
          ${p.recent.length ? `<h3 class="cc-sub">كانوا متصلين خلال ٢٤ ساعة</h3><div class="cc-pl off">${p.recent.map(x => `<div class="pr"><span class="av" aria-hidden="true">${esc((x.name || '?').trim().charAt(0))}</span><div class="pi"><b>${esc(x.name)}</b><small>${esc(pageName(x.page))}</small></div><div class="pt"><small>آخر نشاط ${ago(x.last_seen)} · دخل ${fmtT(x.since)}</small></div></div>`).join('')}</div>` : ''}
          ${p.logins.length ? `<h3 class="cc-sub">آخر عمليات الدخول</h3><ul class="cc-log">${p.logins.map(l => `<li><b>${esc(l.actor || '')}</b><span>${ago(l.created_at)} · ${fmtT(l.created_at)}</span></li>`).join('')}</ul>` : ''}`;
      }
      const du = d.duty || []; document.getElementById('cc-duty').innerHTML = `<div class="du-h"><h2>في المناوبة الآن <b class="tm-n">${nar(du.length)}</b></h2>${d.settings.auto_assign ? '<span class="chip2">⚡ التوزيع التلقائي مفعّل</span>' : ''}<a class="btn btn-ghost btn-sm" href="#/team/shift">مناوبتي</a></div>${du.length ? `<div class="du-l">${du.map(x => `<span class="du"><i>${esc((x.name || '?').trim().charAt(0))}</i><b>${esc(x.name)}</b><small>${x.station ? esc(x.station) + ' · ' : ''}منذ ${fmtT(x.since)}</small></span>`).join('')}</div>` : '<p class="muted" style="margin:0">لم يسجّل أحد حضوره بعد. اطلب من الفريق الضغط على «ابدأ مناوبتك» أعلى الصفحة.</p>'}`;
      if (first) buildActions(d);
      const s = d.server, ok = d.settings;
      const sc = d.security || { users: 0, totp: 0, pk: 0 }, pc2 = n => Math.round((n || 0) / Math.max(1, sc.users) * 100), mine = ST.me.passkeys;
      document.getElementById('cc-sec').innerHTML = `<div class="sc-l"><span class="sc-art">${window.KP ? KP.art() : ''}</span><div><h2>مركز الأمان</h2><p class="muted">${mine ? `أنت تؤكد الإجراءات الحساسة ${esc(KP.by)} ✓` : `لم تفعّل البصمة بعد — أكّد الإجراءات ${esc(KP.by)} بدل كلمة المرور والرمز.`}</p><a class="btn ${mine ? 'btn-ghost' : 'btn-primary'} btn-sm" href="#/me/security">${mine ? 'إدارة أجهزتي' : 'فعّل البصمة الآن'}</a></div></div>
        <div class="sc-bars"><div><span>فعّلوا البصمة</span><b>${nar(sc.pk || 0)} / ${nar(sc.users)}</b><i><em style="width:${pc2(sc.pk)}%"></em></i></div><div><span>فعّلوا التحقق الثنائي</span><b>${nar(sc.totp || 0)} / ${nar(sc.users)}</b><i><em class="t" style="width:${pc2(sc.totp)}%"></em></i></div></div>`;
      document.getElementById('cc-health').innerHTML = `<h2>حالة النظام</h2><div class="cc-hl"><div class="h ok"><span>الخادم</span><b>يعمل منذ ${dur(s.uptime)}</b></div><div class="h"><span>قاعدة البيانات</span><b>${nar(s.db_mb)} م.ب</b></div><div class="h ${s.last_backup && Date.now() - new Date(s.last_backup) < 864e5 ? 'ok' : 'warn'}"><span>آخر نسخة احتياطية</span><b>${s.last_backup ? ago(s.last_backup) : 'لا توجد'}</b></div><div class="h"><span>الذاكرة</span><b>${nar(s.rss)} م.ب</b></div><div class="h ${ok.require_2fa ? 'ok' : 'warn'}"><span>المصادقة الثنائية</span><b>${ok.require_2fa ? 'إلزامية' : 'غير إلزامية'}</b></div><div class="h ${ok.accepting ? 'ok' : 'warn'}"><span>استقبال الطلبات</span><b>${ok.accepting ? 'مفتوح' : 'متوقف'}</b></div></div><p class="muted cc-note">إصدار الواجهة ${esc(s.asset_v)} · Node ${esc(s.node)} · يتحدث كل ٦ ثوانٍ.</p>`;
    }
    function buildActions(d) {
      const el = document.getElementById('cc-act'); if (!el) return; const ok = d.settings, parts = [];
      if (can('settings.manage')) parts.push(`<section class="card cc-card"><h2>إجراءات سريعة</h2><div class="cc-qa">
        <label class="qa"><span><b>استقبال الطلبات</b><small>أوقفه فورًا عند الحاجة</small></span><span class="sw"><input type="checkbox" data-set="accepting" ${ok.accepting ? 'checked' : ''}></span></label>
        <label class="qa"><span><b>قسم خط المباركية</b><small>الشارة والخريطة في الصفحة الرئيسية</small></span><span class="sw"><input type="checkbox" data-set="route_enabled" ${ok.route_enabled ? 'checked' : ''}></span></label>
        ${isAdmin ? `<label class="qa"><span><b>الصلاحيات التفصيلية</b><small>إن أُطفئت يعمل الجميع بصلاحية الموظف الافتراضية</small></span><span class="sw"><input type="checkbox" data-set="perms_enabled" ${ok.perms_enabled ? 'checked' : ''}></span></label>` : ''}
        ${isAdmin ? `<label class="qa"><span><b>الدخول والتأكيد بالبصمة</b><small>Face ID / Touch ID / Windows Hello لكل الموظفين</small></span><span class="sw"><input type="checkbox" data-set="passkeys_enabled" ${ok.passkeys_enabled ? 'checked' : ''}></span></label>` : ''}
        ${can('settings.manage') ? `<label class="qa"><span><b>التوزيع التلقائي للطلبات</b><small>كل طلب جديد يُسند للمناوب الأقل حملًا</small></span><span class="sw"><input type="checkbox" data-set="auto_assign" ${ok.auto_assign ? 'checked' : ''}></span></label>` : ''}
        ${can('backups.manage') ? '<button type="button" class="qa btn-qa" data-backup><span><b>نسخة احتياطية الآن</b><small>نسخة مشفّرة فورية</small></span><i aria-hidden="true">💾</i></button>' : ''}</div></section>`);
      if (d.notices) { const n = d.notices, f = (k, t, v) => `<form class="cc-an" data-an="${k}"><h3>${t}</h3><label class="sw"><input type="checkbox" name="on" ${v && v.on ? 'checked' : ''}> <span>مفعّل</span></label><div class="field"><input name="text" maxlength="240" placeholder="نص الإعلان…" value="${esc(v ? v.text : '')}"></div><div class="an-row"><select name="level"><option value="info" ${!v || v.level === 'info' ? 'selected' : ''}>معلومة</option><option value="warn" ${v && v.level === 'warn' ? 'selected' : ''}>تنبيه</option><option value="urgent" ${v && v.level === 'urgent' ? 'selected' : ''}>عاجل</option></select><select name="dur"><option value="">بلا انتهاء</option><option value="1">ساعة</option><option value="4">٤ ساعات</option><option value="12">١٢ ساعة</option><option value="24">يوم</option></select><button class="btn btn-primary btn-sm">حفظ</button></div>${v && v.on && v.until ? `<small class="muted">ينتهي ${fmtT(v.until)}</small>` : ''}</form>`;
        parts.push(`<section class="card cc-card"><h2>الإعلانات <small class="muted">شريط يظهر أعلى الصفحة</small></h2><div class="cc-ans">${f('staff', '📣 للموظفين', n.staff)}${f('visitors', '🌐 للزوار', n.visitors)}</div></section>`); }
      el.innerHTML = parts.join('');
      el.querySelectorAll('[data-set]').forEach(c => c.onchange = async () => { try { await ST.api('PUT', '/api/admin/settings', { [c.dataset.set]: c.checked }); ST.toast('تم الحفظ'); if (c.dataset.set === 'perms_enabled') ST.cfg = await ST.api('GET', '/api/staff/config'); } catch (e) { c.checked = !c.checked; ST.toast(e.message, true); } });
      const bk = el.querySelector('[data-backup]'); if (bk) bk.onclick = async () => { try { bk.disabled = true; await ST.api('POST', '/api/admin/backups'); ST.toast('تمت النسخة الاحتياطية'); } catch (e) { ST.toast(e.message, true); } bk.disabled = false; };
      el.querySelectorAll('[data-an]').forEach(f => f.onsubmit = async e => { e.preventDefault(); const k = f.dataset.an, h = +f.dur.value, body = { [k]: { on: f.on.checked, text: f.text.value, level: f.level.value, until: h ? new Date(Date.now() + h * 3600e3).toISOString() : null } }; try { await ST.api('PUT', '/api/admin/announcements', body); ST.toast(f.on.checked ? 'نُشر الإعلان' : 'تم الحفظ'); } catch (err) { ST.toast(err.message, true); } });
    }
    app.addEventListener('click', onClick);
    async function onClick(e) { const b = e.target.closest('[data-kick]'); if (!b) return; if (!(await ST.confirm(`إنهاء جلسة «${b.dataset.n}»؟ سيُطلب منه تسجيل الدخول من جديد.`, 'إنهاء', true))) return; try { await ST.api('POST', `/api/admin/sessions/${b.dataset.kick}/kick`, {}); ST.toast('أُنهيت الجلسة'); load(); } catch (err) { ST.toast(err.message, true); } }
    ST.cleanup = () => app.removeEventListener('click', onClick);
    await load(); ST.stopTimer = setInterval(() => { if (location.hash === '#/admin' && !document.querySelector('.modal-bg') && !document.hidden) load(); }, 6000);
  };
})();
