/* أدوات الفريق: مناوبتي وملاحظة التسليم، جدول المناوبات، أداء الفريق، والردود الجاهزة. */
(function () {
  'use strict';
  const ST = window.ST, esc = ST.esc, app = ST.app, R = ST.routes;
  const AR = '٠١٢٣٤٥٦٧٨٩', nar = n => String(n).replace(/\d/g, d => AR[d]);
  const tm = iso => { try { return new Date(iso).toLocaleTimeString('ar-KW-u-nu-arab', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kuwait' }); } catch { return ''; } };
  const dt = iso => { try { return new Date(iso).toLocaleDateString('ar-KW-u-nu-arab', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Kuwait' }); } catch { return ''; } };
  const hm = min => { min = Math.max(0, Math.round(min)); if (min < 1) return 'الآن'; const h = Math.floor(min / 60), m = min % 60; return h ? `${nar(h)} س ${m ? nar(m) + ' د' : ''}` : `${nar(m)} د`; };
  const since = iso => hm((Date.now() - new Date(iso).getTime()) / 60e3);
  const av = n => `<span class="tm-av" aria-hidden="true">${esc((n || '?').trim().charAt(0))}</span>`;
  Object.assign(ST.ROUTE_PERM, { 'team/shift': 'shifts.use', 'admin/shifts': 'shifts.manage', 'admin/team': 'team.view', 'admin/templates': 'templates.manage' });

  // ---------- شارة المناوبة في الشريط العلوي ----------
  let shiftCache = null;
  ST.paintShiftPill = async function (force) {
    const host = document.getElementById('tshift'); if (!host) return;
    if (!ST.me || !ST.can('shifts.use')) { host.hidden = true; return; }
    try { if (force || !shiftCache || Date.now() - shiftCache.at > 60e3) shiftCache = { at: Date.now(), d: await ST.api('GET', '/api/staff/shift') }; } catch { return; }
    const c = shiftCache.d.current; host.hidden = false;
    host.className = 't-shift ' + (c ? 'on' : 'off'); host.innerHTML = c ? `<i></i><span>في المناوبة · ${since(c.started_at)}</span>` : `<i></i><span>ابدأ مناوبتك</span>`;
  };
  setInterval(() => { if (ST.me && !document.hidden) ST.paintShiftPill(); }, 60e3);

  // ---------- مناوبتي ----------
  R['team/shift'] = async function () {
    const d = await ST.api('GET', '/api/staff/shift'); shiftCache = { at: Date.now(), d }; ST.paintShiftPill();
    const c = d.current, stations = ['الكاونتر الرئيسي', 'الجهاز اللوحي', 'التجوال في المعرض', 'المكتب الخلفي'];
    app.innerHTML = `<div class="tm">
      <h1>مناوبتي</h1><p class="lead">سجّل حضورك في الجناح ليعرف الفريق من المتواجد الآن${d.auto_assign ? '، وتصلك الطلبات الجديدة تلقائيًا بالتناوب' : ''}. وعند المغادرة اترك ملاحظة لزميلك القادم.</p>
      <section class="tm-hero ${c ? 'on' : ''}">
        <div class="tm-clock" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="c0"/><circle cx="60" cy="60" r="52" class="c1" style="--p:${c ? Math.min(1, (Date.now() - new Date(c.started_at)) / (8 * 3600e3)) : 0}"/></svg><b>${c ? since(c.started_at) : '—'}</b><small>${c ? 'من ٨ ساعات' : 'خارج المناوبة'}</small></div>
        <div class="tm-hb">${c ? `<span class="tm-tag"><i></i> في المناوبة منذ ${tm(c.started_at)}${c.station ? ' · ' + esc(c.station) : ''}</span><h2>أهلًا بك في الجناح 👋</h2>
          <form id="endf"><label for="hnote">ملاحظة التسليم لزميلك القادم <span class="opt">اختياري</span></label><textarea id="hnote" name="note" maxlength="1000" placeholder="مثال: الطابعة تحتاج ورقًا، وعميل سيعود الساعة ٨ بخصوص الطلب ٠٠٠١٢٣…"></textarea><button class="btn btn-danger">إنهاء المناوبة</button></form>`
          : `<span class="tm-tag off"><i></i> لست في المناوبة</span><h2>ابدأ مناوبتك</h2><form id="startf"><fieldset class="tm-st"><legend>أين ستكون؟</legend>${stations.map((s, i) => `<label><input type="radio" name="st" value="${esc(s)}" ${i ? '' : 'checked'}><span>${esc(s)}</span></label>`).join('')}</fieldset><button class="btn btn-primary btn-lg">تسجيل الحضور</button></form>`}</div>
      </section>
      <div class="tm-cols"><section class="card tm-card"><h2>المتواجدون الآن <b class="tm-n">${nar(d.on_duty.length)}</b></h2>${d.on_duty.length ? `<ul class="tm-duty">${d.on_duty.map(x => `<li>${av(x.name)}<div><b>${esc(x.name)}</b><small>${x.station ? esc(x.station) + ' · ' : ''}منذ ${tm(x.started_at)}</small></div><span class="tm-live">${since(x.started_at)}</span></li>`).join('')}</ul>` : '<div class="tm-empty">لا أحد في المناوبة الآن.</div>'}</section>
      <section class="card tm-card"><h2>لوحة التسليم <small class="muted">آخر ٧٢ ساعة</small></h2>${d.handover.length ? `<ol class="tm-ho">${d.handover.map(h => `<li><div class="ho-h">${av(h.name)}<b>${esc(h.name)}</b><small>${dt(h.ended_at)} · ${tm(h.ended_at)}</small></div><p>${esc(h.note)}</p></li>`).join('')}</ol>` : '<div class="tm-empty">لا ملاحظات تسليم بعد.</div>'}</section></div></div>`;
    const sf = document.getElementById('startf'); if (sf) sf.onsubmit = async e => { e.preventDefault(); try { await ST.api('POST', '/api/staff/shift/start', { station: sf.st.value }); ST.toast('سُجّل حضورك — مناوبة موفقة'); ST.paintShiftPill(true); ST.route(); } catch (err) { ST.toast(err.message, true); } };
    const ef = document.getElementById('endf'); if (ef) ef.onsubmit = async e => { e.preventDefault(); if (!(await ST.confirm('إنهاء مناوبتك الآن؟', 'إنهاء'))) return; try { await ST.api('POST', '/api/staff/shift/end', { note: ef.note.value }); ST.toast('انتهت المناوبة — شكرًا لجهودك'); ST.paintShiftPill(true); ST.route(); } catch (err) { ST.toast(err.message, true); } };
  };

  // ---------- جدول المناوبات (للمشرف) ----------
  let shDay = null;
  R['admin/shifts'] = async function () {
    const d = await ST.api('GET', '/api/admin/shifts' + (shDay ? '?day=' + shDay : '')); shDay = d.day;
    const t0 = new Date(d.from).getTime(), span = 864e5, X = iso => Math.max(0, Math.min(100, (new Date(iso).getTime() - t0) / span * 100));
    const people = [...new Set(d.shifts.map(s => s.user_id))].map(id => ({ id, name: d.shifts.find(s => s.user_id === id).name }));
    const total = d.people.reduce((a, p) => a + p.minutes, 0), max = Math.max(1, ...d.people.map(p => p.minutes));
    const shiftDay = n => { const x = new Date(d.day + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
    app.innerHTML = `<div class="row-actions" style="justify-content:space-between"><h1 style="margin:0">جدول المناوبات</h1><div class="tm-day"><button class="btn btn-ghost btn-sm" data-d="-1" aria-label="اليوم السابق">→</button><input type="date" id="shd" value="${esc(d.day)}"><button class="btn btn-ghost btn-sm" data-d="1" aria-label="اليوم التالي">←</button></div></div>
      <p class="lead">من حضر في الجناح، ومتى، وكم ساعة — لكل يوم من أيام المعرض.</p>
      <div class="tm-kpis"><div><b>${nar(d.people.length)}</b><span>موظف حضر</span></div><div><b>${nar(d.shifts.length)}</b><span>مناوبة</span></div><div><b>${hm(total)}</b><span>إجمالي الحضور</span></div><div><b>${nar(d.shifts.filter(s => !s.ended_at).length)}</b><span>في المناوبة الآن</span></div></div>
      <section class="card tm-card"><h2>الخط الزمني لليوم</h2>${people.length ? `<div class="gantt"><div class="g-axis">${[0, 3, 6, 9, 12, 15, 18, 21, 24].map(h => `<span style="inset-inline-start:${h / 24 * 100}%">${nar(h)}</span>`).join('')}</div>
        ${people.map(p => `<div class="g-row"><span class="g-n">${av(p.name)}${esc(p.name)}</span><div class="g-track">${d.shifts.filter(s => s.user_id === p.id).map(s => { const a = X(s.started_at), b = s.ended_at ? X(s.ended_at) : X(new Date().toISOString()); return `<i class="${s.ended_at ? '' : 'live'}" style="inset-inline-start:${a}%;width:${Math.max(.6, b - a)}%" title="${esc(p.name)}: ${tm(s.started_at)} – ${s.ended_at ? tm(s.ended_at) : 'الآن'}${s.station ? ' · ' + esc(s.station) : ''}"></i>`; }).join('')}</div></div>`).join('')}</div>` : '<div class="tm-empty">لا مناوبات في هذا اليوم.</div>'}</section>
      <section class="card tm-card"><h2>ساعات الحضور</h2>${d.people.length ? `<div class="tm-bars">${d.people.map(p => `<div><span>${av(p.name)}${esc(p.name)}</span><i><em style="width:${p.minutes / max * 100}%"></em></i><b>${hm(p.minutes)}</b><small>${nar(p.shifts)} مناوبة</small></div>`).join('')}</div>` : '<div class="tm-empty">—</div>'}</section>
      ${d.shifts.some(s => s.note) ? `<section class="card tm-card"><h2>ملاحظات التسليم في هذا اليوم</h2><ol class="tm-ho">${d.shifts.filter(s => s.note).map(s => `<li><div class="ho-h">${av(s.name)}<b>${esc(s.name)}</b><small>${tm(s.ended_at)}</small></div><p>${esc(s.note)}</p></li>`).join('')}</ol></section>` : ''}`;
    app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { shDay = shiftDay(+b.dataset.d); ST.route(); });
    document.getElementById('shd').onchange = e => { shDay = e.target.value; ST.route(); };
  };

  // ---------- أداء الفريق ----------
  R['admin/team'] = async function () {
    const d = await ST.api('GET', '/api/admin/team'), ppl = d.people.filter(p => p.open + p.done + p.contacts + p.created > 0 || p.on_duty), top = ppl.slice(0, 3);
    const medal = ['🥇', '🥈', '🥉'], order = [1, 0, 2];
    app.innerHTML = `<h1 style="margin-top:0">أداء الفريق</h1><p class="lead">صورة عادلة لعمل كل موظف: المنجز، والتواصل، والمفتوح، وسرعة أول تواصل. النقاط = منجز×٣ + تواصل×٢ + تسجيل − متأخر×٢.</p>
      <div class="tm-kpis"><div><b>${nar(d.on_duty)}</b><span>في المناوبة الآن</span></div><div><b>${nar(d.unassigned)}</b><span>طلب بلا مسؤول</span></div><div><b>${nar(ppl.reduce((a, p) => a + p.done_today, 0))}</b><span>منجز اليوم</span></div><div><b>${nar(ppl.reduce((a, p) => a + p.contacts_today, 0))}</b><span>تواصل اليوم</span></div></div>
      ${top.length ? `<section class="podium">${order.filter(i => top[i]).map(i => `<div class="pd pd${i + 1}"><span class="pd-m">${medal[i]}</span>${av(top[i].name)}<b>${esc(top[i].name)}</b><small>${nar(top[i].score)} نقطة</small><i style="height:${[120, 90, 70][i]}px">${nar(i + 1)}</i></div>`).join('')}</section>` : ''}
      <section class="card tm-card"><h2>كل الفريق</h2>${ppl.length ? `<div class="tm-team">${ppl.map((p, i) => `<article class="tp ${p.on_duty ? 'duty' : ''}"><header>${av(p.name)}<div><b>${esc(p.name)}</b><small>${p.on_duty ? '<i class="dot"></i> في المناوبة' : 'خارج المناوبة'} · المرتبة ${nar(i + 1)}</small></div><span class="tp-s">${nar(p.score)}</span></header>
        <div class="tp-g"><div><b>${nar(p.done)}</b><span>منجز</span><small>${p.done_today ? '+' + nar(p.done_today) + ' اليوم' : ''}</small></div><div><b>${nar(p.contacts)}</b><span>تواصل</span><small>${p.contacts_today ? '+' + nar(p.contacts_today) + ' اليوم' : ''}</small></div><div class="${p.late ? 'bad' : ''}"><b>${nar(p.open)}</b><span>مفتوح</span><small>${p.late ? nar(p.late) + ' متأخر' : ''}</small></div><div><b>${p.first_contact_min == null ? '—' : hm(p.first_contact_min)}</b><span>أول تواصل</span><small>متوسط</small></div></div></article>`).join('')}</div>` : '<div class="tm-empty">لا نشاط بعد. سيظهر الأداء عند إسناد الطلبات وتوثيق التواصل.</div>'}</section>`;
  };

  // ---------- الردود الجاهزة ----------
  const VARS = [['{name}', 'اسم العميل'], ['{ref}', 'رقم الطلب'], ['{service}', 'الخدمة'], ['{event}', 'الفعالية'], ['{missing}', 'البيانات الناقصة']];
  const sample = t => t.replace(/\{name\}/g, 'أحمد').replace(/\{ref\}/g, 'KPTC-EX26-000123').replace(/\{service\}/g, 'اشتراكات النقل العام').replace(/\{event\}/g, 'معرض الصناعات').replace(/\{missing\}/g, 'تاريخ الرحلة');
  R['admin/templates'] = async function () {
    const { items } = await ST.api('GET', '/api/admin/templates');
    const card = t => `<form class="card tpl ${t.active ? '' : 'off'}" data-id="${t.id || ''}"><div class="tpl-h"><input name="title" maxlength="60" value="${esc(t.title || '')}" placeholder="عنوان الرد" required><label class="sw"><input type="checkbox" name="active" ${t.active !== 0 ? 'checked' : ''}> <span>مفعّل</span></label></div>
      <div class="tpl-b"><div><textarea name="body" maxlength="1500" required placeholder="نص الرسالة…">${esc(t.body || '')}</textarea><div class="tpl-v">${VARS.map(([v, l]) => `<button type="button" class="chip" data-v="${v}" title="إدراج ${l}">${l}</button>`).join('')}</div></div>
      <div class="tpl-p" aria-live="polite"><small>معاينة كما تصل للعميل</small><div class="bubble">${esc(sample(t.body || ''))}</div></div></div>
      <div class="tpl-f"><small class="muted">${t.updated_by ? 'آخر تعديل: ' + esc(t.updated_by) : 'جديد'}</small><span class="grow"></span>${t.id ? '<button type="button" class="btn btn-ghost btn-sm danger" data-del>حذف</button>' : ''}<button class="btn btn-primary btn-sm">${t.id ? 'حفظ' : 'إضافة الرد'}</button></div></form>`;
    app.innerHTML = `<div class="row-actions" style="justify-content:space-between"><h1 style="margin:0">الردود الجاهزة</h1><button class="btn btn-primary" id="tnew">＋ رد جديد</button></div><p class="lead">نصوص موحّدة ومهذبة يختارها الموظف من صفحة الطلب بضغطة، وتُعبّأ فيها بيانات العميل تلقائيًا. النص يُجهَّز فقط ولا يُرسل من النظام.</p><div id="tpls">${items.map(card).join('')}</div>`;
    const host = document.getElementById('tpls');
    document.getElementById('tnew').onclick = () => { if (host.querySelector('form[data-id=""]')) return; host.insertAdjacentHTML('afterbegin', card({ active: 1 })); host.querySelector('form input[name=title]').focus(); };
    host.addEventListener('input', e => { const f = e.target.closest('form'); if (f && e.target.name === 'body') f.querySelector('.bubble').textContent = sample(e.target.value); });
    host.addEventListener('click', async e => {
      const f = e.target.closest('form'); if (!f) return; const v = e.target.closest('[data-v]');
      if (v) { const ta = f.body, a = ta.selectionStart, b = ta.selectionEnd; ta.value = ta.value.slice(0, a) + v.dataset.v + ta.value.slice(b); ta.focus(); ta.selectionStart = ta.selectionEnd = a + v.dataset.v.length; f.querySelector('.bubble').textContent = sample(ta.value); }
      if (e.target.closest('[data-del]')) { if (!(await ST.confirm('حذف هذا الرد؟', 'حذف', true))) return; try { await ST.api('DELETE', '/api/admin/templates/' + f.dataset.id); ST.toast('حُذف'); ST.route(); } catch (err) { ST.toast(err.message, true); } }
    });
    host.addEventListener('submit', async e => { e.preventDefault(); const f = e.target, body = { title: f.title.value, body: f.body.value, active: f.active.checked }; try { if (f.dataset.id) await ST.api('PUT', '/api/admin/templates/' + f.dataset.id, body); else await ST.api('POST', '/api/admin/templates', body); ST.toast('تم الحفظ'); ST.route(); } catch (err) { ST.toast(err.message, true); } });
  };

  // ---------- اختيار رد جاهز داخل صفحة الطلب ----------
  ST.pickReply = async function (reqId) {
    let items = []; try { items = (await ST.api('GET', '/api/staff/templates')).items; } catch { /* */ }
    const m = ST.modal(`<h2>تجهيز رسالة للعميل</h2><div class="rp-list">${items.map((t, i) => `<button type="button" class="rp ${i ? '' : 'on'}" data-t="${t.id}"><b>${esc(t.title)}</b><small>${esc(t.body.slice(0, 70))}…</small></button>`).join('')}<button type="button" class="rp ${items.length ? '' : 'on'}" data-t=""><b>القالب العام</b><small>من الإعدادات</small></button></div>
      <textarea id="mtxt" style="min-height:170px"></textarea><div class="notice info">النص يُجهَّز فقط ولم يُرسل. أرسله من قناة الشركة المعتمدة ثم وثّق التواصل في السجل.</div><div class="actions"><button class="btn btn-primary" data-c>نسخ النص</button><a class="btn btn-ghost" data-wa hidden target="_blank" rel="noopener">فتح واتساب</a><button class="btn btn-ghost" data-close>إغلاق</button></div>`, { wide: true });
    const ta = m.el.querySelector('#mtxt'), wa = m.el.querySelector('[data-wa]');
    const load = async t => { m.el.querySelectorAll('.rp').forEach(b => b.classList.toggle('on', b.dataset.t === String(t || ''))); try { const r = await ST.api('GET', `/api/staff/requests/${reqId}/message${t ? '?t=' + t : ''}`); ta.value = r.text; wa.hidden = !r.whatsapp_url; if (r.whatsapp_url) wa.href = r.whatsapp_url; } catch (e) { ST.toast(e.message, true); } };
    m.el.querySelector('.rp-list').onclick = e => { const b = e.target.closest('[data-t]'); if (b) load(b.dataset.t); };
    m.el.querySelector('[data-c]').onclick = () => ST.copy(ta.value);
    load(items[0] ? items[0].id : '');
  };

  // ---------- سجل التدقيق: خط زمني مقروء بدل جدول JSON ----------
  const ACT = {
    login: ['دخل إلى النظام', 'sec', '🔓'], login_failed: ['محاولة دخول فاشلة', 'bad', '⛔'], login_failed_2fa: ['رمز تحقق خاطئ عند الدخول', 'bad', '⛔'], login_failed_passkey: ['بصمة مرفوضة عند الدخول', 'bad', '⛔'],
    reauth_failed: ['فشل تأكيد الهوية', 'bad', '⚠️'], reauth_failed_2fa: ['رمز خاطئ عند التأكيد', 'bad', '⚠️'], reauth_failed_passkey: ['بصمة مرفوضة عند التأكيد', 'bad', '⚠️'],
    passkey_added: ['أضاف جهاز بصمة', 'sec', '🔑'], passkey_removed: ['أزال جهاز بصمة', 'sec', '🔑'], passkeys_reset: ['أزال بصمات مستخدم', 'sec', '🔑'], passkey_register_failed: ['فشل تسجيل بصمة', 'bad', '🔑'],
    password_change: ['غيّر كلمة المرور', 'sec', '🔒'], totp_enabled: ['فعّل التحقق الثنائي', 'sec', '🛡'], totp_reset: ['أعاد تعيين التحقق الثنائي', 'sec', '🛡'], recovery_code_used: ['استخدم رمز استرداد', 'sec', '🛡'], session_kick: ['أنهى جلسة موظف', 'sec', '⏏'],
    create: ['طلب جديد', 'req', '📥'], update: ['حدّث طلبًا', 'req', '✏️'], contact: ['وثّق تواصلًا', 'req', '📞'], delete: ['حذف طلبًا', 'bad', '🗑'], prepare_message: ['جهّز رسالة للعميل', 'req', '💬'], export: ['صدّر بيانات', 'sec', '⬇'],
    settings_update: ['عدّل الإعدادات', 'cfg', '⚙️'], services_update: ['عدّل الخدمات', 'cfg', '🧩'], common_fields_update: ['عدّل حقول التواصل', 'cfg', '🧩'], announcement_update: ['حدّث الإعلانات', 'cfg', '📣'],
    dept_create: ['أضاف إدارة', 'cfg', '🏢'], dept_update: ['عدّل إدارة', 'cfg', '🏢'], dept_delete: ['حذف إدارة', 'cfg', '🏢'],
    user_create: ['أضاف مستخدمًا', 'sec', '👤'], user_update: ['عدّل مستخدمًا', 'sec', '👤'], user_reset_password: ['أعاد كلمة مرور مستخدم', 'sec', '👤'], refcode_regen: ['جدّد رمز مندوب', 'cfg', '🧭'],
    shift_start: ['بدأ مناوبته', 'team', '🟢'], shift_end: ['أنهى مناوبته', 'team', '⚪'], template_save: ['حفظ ردًا جاهزًا', 'team', '💬'], template_delete: ['حذف ردًا جاهزًا', 'team', '💬'],
    backup: ['نسخة احتياطية', 'sys', '💾'], backup_download: ['نزّل نسخة احتياطية', 'sec', '💾'], anonymize: ['أخفى هوية بيانات قديمة', 'sys', '🫥'], retention_archive: ['أرشفة حسب المدة', 'sys', '🗄'], retention_delete: ['حذف حسب المدة', 'sys', '🗄'],
  };
  const CATS = [['all', 'الكل'], ['req', 'الطلبات'], ['sec', 'الدخول والأمان'], ['cfg', 'الإعدادات'], ['team', 'الفريق'], ['sys', 'النظام'], ['bad', 'تنبيهات']];
  const KEYS = { ref: 'الطلب', source: 'المصدر', service: 'الخدمة', via: 'عبر', username: 'المستخدم', name: 'الاسم', station: 'الموقع', minutes: 'المدة (د)', count: 'العدد', kind: 'النوع', pii: 'بيانات تواصل', id: 'المعرّف', n: 'العدد', note: 'ملاحظة', left: 'المتبقي' };
  const chipsOf = det => { if (!det || typeof det !== 'object') return ''; return Object.entries(det).filter(([k, v]) => v !== null && v !== undefined && v !== '' && k !== 'ip' && typeof v !== 'object').slice(0, 5).map(([k, v]) => `<span class="ad-c"><i>${esc(KEYS[k] || k)}</i>${esc(v === true ? 'نعم' : v === false ? 'لا' : String(v).slice(0, 40))}</span>`).join(''); };
  let auCat = 'all', auQ = '';
  R['admin/audit'] = async function () {
    const { rows } = await ST.api('GET', '/api/admin/audit?limit=300');
    app.innerHTML = `<div class="row-actions" style="justify-content:space-between"><h1 style="margin:0">سجل التدقيق</h1><button class="btn btn-ghost btn-sm" id="vfy">🔍 التحقق من سلامة السجل</button></div><p class="lead">كل ما جرى في النظام ومن فعله ومتى. السجل متسلسل بالبصمة الرقمية، فأي حذف أو تعديل يُكتشف فورًا.</p><div id="vres"></div>
      <div class="ad-bar"><div class="seg">${CATS.map(([k, l]) => `<button type="button" data-cat="${k}" class="${auCat === k ? 'on' : ''}">${l}</button>`).join('')}</div><input type="search" id="adq" placeholder="ابحث بالاسم أو العملية…" value="${esc(auQ)}"></div><div id="adl"></div>`;
    const paint = () => {
      const q = auQ.trim(), list = rows.filter(r => { const a = ACT[r.action] || [r.action, 'sys']; return (auCat === 'all' || a[1] === auCat) && (!q || (r.actor || '').includes(q) || a[0].includes(q) || JSON.stringify(r.detail || '').includes(q)); });
      let last = '', html = '';
      for (const r of list) {
        const day = dt(r.created_at); if (day !== last) { html += `<h3 class="ad-day"><span>${esc(day)}</span></h3>`; last = day; }
        const a = ACT[r.action] || [r.action, 'sys', '•'];
        html += `<div class="ad k-${a[1]}"><span class="ad-i" aria-hidden="true">${a[2] || '•'}</span><div class="ad-b"><p><b>${esc(r.actor || 'النظام')}</b> ${esc(a[0])}${r.request_id ? ` · <a href="#/r/${r.request_id}">فتح الطلب</a>` : ''}</p><div class="ad-cs">${chipsOf(r.detail)}</div></div><time>${tm(r.created_at)}</time></div>`;
      }
      document.getElementById('adl').innerHTML = html || '<div class="tm-empty">لا عمليات مطابقة.</div>';
    };
    app.querySelector('.seg').onclick = e => { const b = e.target.closest('[data-cat]'); if (!b) return; auCat = b.dataset.cat; app.querySelectorAll('.seg button').forEach(x => x.classList.toggle('on', x === b)); paint(); };
    document.getElementById('adq').oninput = e => { auQ = e.target.value; paint(); };
    paint();
  };
})();
