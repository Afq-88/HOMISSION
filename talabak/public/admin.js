/* واجهة المدير: التقارير، المكررات، المستخدمون، الخدمات، الإعدادات، الروابط وQR، النسخ الاحتياطي، السجل */
(function () {
  'use strict';
  const ST = window.ST, esc = ST.esc, app = ST.app, R = ST.routes;
  const tbl = (head, rows) => `<div class="tbl-wrap"><table class="tbl"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${head.length}">لا توجد بيانات</td></tr>`}</tbody></table></div>`;

  // ================= التقارير =================
  let rep = { preset: 'today', from: '', to: '', dept: '', by: 'department', service: '' };
  const ymd = d => d.toISOString().slice(0, 10);
  function range() {
    const t = ST.today(), tt = new Date(t + 'T00:00:00Z');
    if (rep.preset === 'today') return { from: t, to: t, title: 'التقرير اليومي' };
    if (rep.preset === 'week') { const f = new Date(tt); f.setUTCDate(f.getUTCDate() - 6); return { from: ymd(f), to: t, title: 'التقرير الأسبوعي (آخر ٧ أيام)' }; }
    if (rep.preset === 'event') return { from: '', to: '', title: 'التقرير الختامي للمعرض' };
    return { from: rep.from, to: rep.to, title: 'تقرير لفترة مخصصة' };
  }
  const bars = (list, total) => { const max = Math.max(1, ...list.map(x => x.n)); return list.length ? list.map(x => `<div class="barrow"><span>${esc(x.label)}</span><span><i style="width:${Math.round(x.n / max * 100)}%"></i></span><b>${x.n}</b></div>`).join('') : '<p class="lead">لا توجد بيانات.</p>'; };
  R['admin/reports'] = async function () {
    const rg = range();
    const q = ST.qs({ from: rg.from, to: rg.to, dept: rep.dept });
    const s = await ST.api('GET', '/api/admin/reports/summary?' + q);
    const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '—';
    const tot = s.totals.requests;
    app.innerHTML = `<div class="row-actions noprint" style="justify-content:space-between"><h1 style="margin:0">التقارير</h1>
      <div class="row-actions"><button class="btn btn-ghost btn-sm" data-act="print">🖨 طباعة تقرير موجز</button><button class="btn btn-ghost btn-sm" data-act="sum">⬇ تصدير الملخص (Excel/CSV)</button><button class="btn btn-ghost btn-sm" data-act="exp">⬇ تصدير الطلبات بلا بيانات تواصل</button><button class="btn btn-ghost btn-sm" data-act="exppii">⬇ تصدير الطلبات مع بيانات التواصل</button></div></div>
      <div class="card noprint" style="margin-top:12px"><div class="field" style="max-width:340px"><label>الإدارة</label><select data-dept><option value="">كل الإدارات</option>${ST.cfg.departments.map(d => `<option value="${d.id}" ${rep.dept == d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></div><div class="tabs">${[['today', 'اليوم'], ['week', 'آخر ٧ أيام'], ['event', 'الفعالية كاملة (ختامي)'], ['custom', 'فترة مخصصة']].map(([k, t]) => `<button class="chip" aria-pressed="${rep.preset === k}" data-preset="${k}">${t}</button>`).join('')}</div>
        ${rep.preset === 'custom' ? `<div class="filters" style="margin-top:12px;max-width:480px"><div class="field"><label>من</label><input type="date" data-rf="from" value="${rep.from}"></div><div class="field"><label>إلى</label><input type="date" data-rf="to" value="${rep.to}"></div><button class="btn btn-primary btn-sm" data-act="apply">عرض</button></div>` : ''}</div>
      <div class="card" style="margin-top:12px"><h2>${esc(rg.title)} — ${esc(s.event)}${s.dept_name ? ' — ' + esc(s.dept_name) : ''}</h2><p class="lead">${rg.from ? `الفترة: ${esc(rg.from)} إلى ${esc(rg.to || rg.from)}` : 'كل طلبات الفعالية'} · أُعد في ${esc(ST.fmtDate(s.generated_at))} (توقيت الكويت)</p>
        <div class="kpis"><div class="kpi"><b>${tot}</b><span>إجمالي الطلبات الفعلية</span></div><div class="kpi"><b>${s.totals.distinct_phones}</b><span>أرقام هاتف مختلفة (عملاء مسجلون)</span></div>
        <div class="kpi"><b>${s.completeness.complete || 0}</b><span>طلبات مكتملة المعلومات (${pct(s.completeness.complete || 0, tot)})</span></div><div class="kpi"><b>${s.completeness.incomplete || 0}</b><span>طلبات ناقصة المعلومات</span></div>
        <div class="kpi"><b>${s.contact.contacted || 0}</b><span>تمت متابعتها</span></div><div class="kpi"><b>${s.contact.not_contacted || 0}</b><span>لم يبدأ التواصل بشأنها</span></div>
        <div class="kpi"><b>${s.followups.due_today || 0}</b><span>متابعات مستحقة اليوم*</span></div><div class="kpi warn"><b>${s.followups.overdue || 0}</b><span>متابعات متأخرة*</span></div><div class="kpi"><b>${s.referred}</b><span>طلبات أُحيلت لجهة</span></div></div>
        <p class="def-note">* الحالة الراهنة للطلبات المفتوحة، لا تتأثر بالفترة المختارة. مستبعد من الأعداد: ${s.totals.excluded_tests} تجريبي، ${s.totals.excluded_duplicates} مكرر مصنّف.</p></div>
      <div class="cols" style="margin-top:12px"><div class="card"><h2>الطلبات حسب الإدارة</h2>${bars(s.by_department)}<h2 style="margin-top:20px">الطلبات حسب الخدمة</h2>${bars(s.by_service)}<h2 style="margin-top:20px">الطلبات حسب المصدر</h2>${bars(s.by_source)}${s.by_tag.length ? `<h2 style="margin-top:20px">حسب الوسم (جناح / جهاز / زيارة)</h2>${bars(s.by_tag.map(t => ({ ...t, label: (t.label || '').slice(0, 18) })))}` : ''}<h2 style="margin-top:20px">الحالات الحالية</h2>${bars(s.by_status)}</div>
        <div class="card"><h2>الطلبات حسب اليوم</h2>${bars(s.by_day)}<h2 style="margin-top:20px">نتائج الطلبات المغلقة والمكتملة</h2>${bars(s.outcomes)}</div></div>
      <div class="card" style="margin-top:12px"><div class="sect-h"><h2>تقرير عمل مخصص</h2><button class="btn btn-ghost btn-sm noprint" data-act="pvcsv">⬇ تصدير الجدول</button></div>
        <div class="filters noprint" style="max-width:640px"><div class="field"><label>تجميع حسب</label><select data-pv="by"></select></div><div class="field"><label>خدمة محددة</label><select data-pv="service"><option value="">كل الخدمات</option>${ST.cfg.all_services.map(x => `<option value="${x.id}" ${rep.service === x.id ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}</select></div></div>
        <div id="pvbox" class="tbl-wrap">جارٍ التحميل…</div></div>
      <div class="card" style="margin-top:12px"><h3 style="margin-top:0">تعريف المؤشرات</h3><ul class="def-note">${s.definitions.map(d => `<li>${esc(d)}</li>`).join('')}</ul><p class="def-note">التقرير الإداري التجميعي لا يتضمن بيانات التواصل الشخصية.</p></div>`;
    const pvq = () => ST.qs({ from: rg.from, to: rg.to, dept: rep.dept, service: rep.service, by: rep.by });
    async function loadPv() {
      const p = await ST.api('GET', '/api/admin/reports/pivot?' + pvq());
      const sel = app.querySelector('[data-pv=by]'); sel.innerHTML = p.dims.map(d => `<option value="${d.key}" ${p.by === d.key ? 'selected' : ''}>${esc(d.label)}</option>`).join('');
      app.querySelector('#pvbox').innerHTML = `<table class="tbl"><thead><tr><th>${esc(p.by_label)}</th><th>الطلبات</th><th>مكتملة المعلومات</th><th>ناقصة</th><th>تمت متابعتها</th><th>لم يبدأ التواصل</th><th>مفتوحة</th><th>منتهية</th><th>أُحيلت</th><th>متابعة متأخرة</th></tr></thead><tbody>${p.rows.map(r => `<tr><td>${esc(r.label)}</td><td><b>${r.n}</b></td><td>${r.complete}</td><td>${r.incomplete}</td><td>${r.contacted}</td><td>${r.not_contacted}</td><td>${r.open}</td><td>${r.done}</td><td>${r.referred}</td><td class="${r.overdue ? 'req' : ''}">${r.overdue}</td></tr>`).join('')}<tr style="font-weight:800;background:var(--paper-2)"><td>الإجمالي</td><td>${p.total.n}</td><td>${p.total.complete}</td><td>${p.total.incomplete}</td><td>${p.total.contacted}</td><td>${p.total.not_contacted}</td><td>${p.total.open}</td><td>${p.total.done}</td><td>${p.total.referred}</td><td>${p.total.overdue}</td></tr></tbody></table>`;
      app.querySelector('[data-pv=by]').onchange = e => { rep.by = e.target.value; loadPv(); };
    }
    app.querySelector('[data-pv=service]').onchange = e => { rep.service = e.target.value; loadPv(); };
    app.querySelector('[data-dept]').onchange = e => { rep.dept = e.target.value; R['admin/reports'](); };
    loadPv();
    app.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => { rep.preset = b.dataset.preset; R['admin/reports'](); });
    app.querySelectorAll('[data-rf]').forEach(i => i.onchange = () => { rep[i.dataset.rf] = i.value; });
    const dl = async (url, name) => { try { const r = await ST.api('GET', url, null, true); const blob = await r.blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); ST.toast(`تم التنزيل — ${r.headers.get('x-row-count')} سطرًا`); } catch (e) { ST.toast(e.message, true); } };
    app.querySelector('[data-act=apply]') && (app.querySelector('[data-act=apply]').onclick = () => R['admin/reports']());
    app.querySelector('[data-act=pvcsv]').onclick = () => dl('/api/admin/export/pivot.csv?' + pvq(), `talabak-report-${ST.today()}.csv`);
    app.querySelector('[data-act=print]').onclick = () => window.print();
    app.querySelector('[data-act=sum]').onclick = () => dl('/api/admin/export/summary.csv?' + q, `talabak-summary-${ST.today()}.csv`);
    app.querySelector('[data-act=exp]').onclick = () => dl('/api/admin/export/requests.csv?' + q, `talabak-requests-${ST.today()}.csv`);
    app.querySelector('[data-act=exppii]').onclick = async () => { if (await ST.confirm('هذا الملف يحوي أسماء وأرقام هواتف العملاء. صدّره للاستخدام المخوَّل فقط، وسيُسجَّل هذا التصدير في سجل العمليات.', 'تصدير مع بيانات التواصل')) dl('/api/admin/export/requests.csv?pii=1&' + q, `talabak-requests-with-contacts-${ST.today()}.csv`); };
  };

  // ================= المكررات =================
  R['admin/duplicates'] = async function () {
    const { groups } = await ST.api('GET', '/api/admin/duplicates');
    app.innerHTML = `<h1 style="margin-top:0">الطلبات المكررة المحتملة</h1><p class="lead">طلبات من الهاتف نفسه لنفس الخدمة والتاريخ. لا تُدمج تلقائيًا: افتح الطلب وصنّفه مكررًا إن كان كذلك، أو اتركه إن كان طلبًا مشروعًا.</p>
      ${groups.length ? groups.map(g => `<div class="card" style="margin-bottom:12px"><b>${esc(ST.svcLabel(g.service))}</b> · <span class="mono">+${esc(g.phone_e164)}</span> · ${esc(g.svc_date)} · ${g.n} طلبات
        ${tbl(['الطلب', 'الاسم', 'الحالة', 'الاستلام'], g.requests.map(r => `<tr><td><a class="mono" href="#/r/${r.id}">${esc(r.ref)}</a></td><td>${esc(r.name)}</td><td>${ST.badge(r.status)}</td><td>${esc(ST.fmtDate(r.received_at))}</td></tr>`))}</div>`).join('') : '<div class="notice ok">لا توجد مجموعات مكررة غير معالجة.</div>'}`;
  };

  // ================= المستخدمون والصلاحيات =================
  R['admin/users'] = async function () {
    const [{ users }, pm] = await Promise.all([ST.api('GET', '/api/admin/users'), ST.api('GET', '/api/admin/perms')]);
    const { catalog, presets } = pm, me = ST.me, iAdmin = me.role === 'admin', depts = ST.cfg.departments || [];
    const groups = [...new Set(catalog.map(x => x.g))];
    const presetOf = u => { if (u.role === 'admin') return 'مدير النظام'; const e = [...u.eff].sort().join(); const p = presets.find(x => [...x.perms].sort().join() === e); return p ? p.name : 'مخصّص'; };
    const initial = n => esc((n || '?').trim().charAt(0));
    const showPw = (title, user, pw) => { const m = ST.modal(`<h2>${esc(title)}</h2><p>المستخدم: <b class="mono">${esc(user)}</b></p><div class="receipt" style="padding:12px"><div class="ref" style="font-size:24px">${esc(pw)}</div></div><div class="notice warn">انسخ كلمة المرور الآن وسلّمها للمستخدم بصورة آمنة. لن تظهر مرة أخرى.</div><div class="actions"><button class="btn btn-primary" data-cp>نسخ</button><button class="btn btn-ghost" data-close>إغلاق</button></div>`); m.el.querySelector('[data-cp]').onclick = () => ST.copy(pw); };
    // محرّر الصلاحيات (يُستخدم للإضافة والتعديل)
    function permBox(sel, role, canGrant) {
      const mine = new Set(me.perms);
      return `<div class="perm-presets"><span>قوالب جاهزة:</span>${presets.map(p => `<button type="button" class="chip" data-preset="${p.id}">${esc(p.name)}</button>`).join('')}<button type="button" class="chip" data-preset="none">بلا صلاحيات</button></div>
        <div class="perm-groups">${groups.map(g => `<fieldset class="perm-g"><legend>${esc(g)}</legend>${catalog.filter(x => x.g === g).map(x => { const dis = role === 'admin' || (!iAdmin && !mine.has(x.k)); return `<label class="perm ${dis ? 'dis' : ''}" title="${!iAdmin && !mine.has(x.k) ? 'لا تملك هذه الصلاحية فلا يمكنك منحها' : ''}"><input type="checkbox" data-perm="${x.k}" ${sel.has(x.k) || role === 'admin' ? 'checked' : ''} ${dis ? 'disabled' : ''}><span><b>${esc(x.l)}</b>${x.d ? `<small>${esc(x.d)}</small>` : ''}</span></label>`; }).join('')}</fieldset>`).join('')}</div>`;
    }
    function wirePerms(root, getRole) {
      root.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => { const p = b.dataset.preset === 'none' ? [] : presets.find(x => x.id === b.dataset.preset).perms; root.querySelectorAll('[data-perm]').forEach(c => { if (!c.disabled) c.checked = p.includes(c.dataset.perm); }); });
    }
    const readPerms = root => [...root.querySelectorAll('[data-perm]:checked')].map(c => c.dataset.perm);
    const deptSel = v => `<select name="dept_id"><option value="">— كل الإدارات —</option>${depts.filter(d => d.active || d.id === v).map(d => `<option value="${d.id}" ${v === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>`;

    function editor(u) {
      const isNew = !u, role0 = u ? u.role : 'staff', sel = new Set(u ? u.eff : presets[0].perms), self = u && u.id === me.id;
      const m = ST.modal(`<h2>${isNew ? 'إضافة مستخدم' : 'الصلاحيات — ' + esc(u.display_name)}</h2>
        <form id="pe"><div class="sgrid">
          ${isNew ? `<div class="field"><label>اسم المستخدم (إنجليزي)</label><input name="username" dir="ltr" required pattern="[\w.\-]{3,32}" autocapitalize="off"></div>` : `<div class="field"><label>اسم المستخدم</label><input value="${esc(u.username)}" dir="ltr" disabled></div>`}
          <div class="field"><label>الاسم المعروض</label><input name="display_name" value="${esc(u ? u.display_name : '')}" required></div>
          <div class="field"><label>الإدارة <span class="opt">تحدّد الطلبات التي يراها</span></label>${deptSel(u ? u.dept_id : null)}</div>
          <div class="field"><label>نوع الحساب</label><select name="role" ${(!iAdmin || self) ? 'disabled' : ''}><option value="staff" ${role0 === 'staff' ? 'selected' : ''}>موظف (بصلاحيات محددة)</option><option value="admin" ${role0 === 'admin' ? 'selected' : ''}>مدير النظام (كل الصلاحيات)</option></select></div></div>
        <div id="pbox">${permBox(sel, role0)}</div>
        ${self ? '<div class="notice info">لا يمكنك تعديل صلاحياتك بنفسك.</div>' : ''}
        <div class="actions"><button class="btn btn-primary" ${self && !isNew ? 'disabled' : ''}>${isNew ? 'إنشاء المستخدم' : 'حفظ الصلاحيات'}</button><button type="button" class="btn btn-ghost" data-close>إلغاء</button></div></form>`, { wide: true });
      const f = m.el.querySelector('#pe'), box = m.el.querySelector('#pbox');
      const rewire = () => wirePerms(box, () => f.role.value);
      rewire();
      f.role.onchange = () => { const cur = new Set(readPerms(box)); box.innerHTML = permBox(cur, f.role.value); rewire(); };
      f.onsubmit = async e => {
        e.preventDefault(); const role = f.role.disabled ? role0 : f.role.value, body = { display_name: f.display_name.value, dept_id: f.dept_id.value === '' ? null : +f.dept_id.value };
        try {
          if (isNew) { const r = await ST.api('POST', '/api/admin/users', { ...body, username: f.username.value, role, perms: role === 'staff' ? readPerms(box) : undefined }); m.close(); showPw('تم إنشاء المستخدم', r.username, r.temp_password); }
          else { if (role !== u.role) body.role = role; if (role === 'staff' && !self) body.perms = readPerms(box); await ST.api('PATCH', '/api/admin/users/' + u.id, body); m.close(); ST.toast('تم حفظ التعديلات'); }
          R['admin/users']();
        } catch (err) { ST.toast(err.message, true); }
      };
    }

    app.innerHTML = `<div class="ph"><div><h1>المستخدمون والصلاحيات</h1><p class="lead">حدّد لكل موظف ما يستطيع رؤيته وفعله بدقة. المدير يملك كل الصلاحيات دائمًا. الموظف المرتبط بإدارة يرى طلبات إدارته والمسندة له فقط، ما لم تمنحه «عرض كل الطلبات». تُولَّد كلمة مرور مؤقتة تُعرض مرة واحدة ويُطلب تغييرها عند أول دخول.</p></div>
      <div class="row-actions"><button class="btn btn-primary" data-new>＋ إضافة مستخدم</button></div></div>
      <div class="ulist">${users.map(u => `<div class="ucard ${u.active ? '' : 'off'}">
        <span class="uav" aria-hidden="true">${initial(u.display_name)}</span>
        <div class="uinfo"><b>${esc(u.display_name)}</b><small class="mono">${esc(u.username)}</small></div>
        <div class="umeta"><span class="badge ${u.role === 'admin' ? 'gold' : ''}">${esc(presetOf(u))}</span>${u.dept_id ? `<span class="dept" style="--dc:${esc((depts.find(d => d.id === u.dept_id) || {}).color || '#35378f')}">${esc((depts.find(d => d.id === u.dept_id) || {}).name || '')}</span>` : '<span class="muted">كل الإدارات</span>'}${(u.totp_enabled ? '<span class="badge s-ready">2FA ✓</span>' : '<span class="badge s-needs_info">بلا 2FA</span>') + (u.passkeys ? `<span class="badge s-ready" title="أجهزة مسجّلة للبصمة">بصمة · ${String(u.passkeys).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d])}</span>` : '')}${u.active ? '' : '<span class="badge s-closed">معطّل</span>'}</div>
        <div class="uact">${u.locked ? '<small class="muted">حساب مدير — للمدير فقط</small>' : `<button class="btn btn-primary btn-sm" data-edit="${u.id}">الصلاحيات</button><details class="more"><summary class="btn btn-ghost btn-sm">المزيد</summary><div class="more-m"><button data-r2fa="${u.id}">إعادة تعيين 2FA</button>${u.passkeys ? `<button data-rpk="${u.id}">إزالة البصمات (${u.passkeys})</button>` : ''}<button data-reset="${u.id}">إعادة تعيين كلمة المرور</button><button data-toggle="${u.id}" data-active="${u.active ? 1 : 0}">${u.active ? 'تعطيل الحساب' : 'تفعيل الحساب'}</button></div></details>`}</div>
        <small class="ulast">${u.last_login ? 'آخر دخول: ' + esc(ST.fmtDate(u.last_login)) : 'لم يدخل بعد'}</small></div>`).join('')}</div>`;
    app.querySelector('[data-new]').onclick = () => editor(null);
    app.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => editor(users.find(x => x.id == b.dataset.edit)));
    app.querySelectorAll('[data-reset]').forEach(b => b.onclick = async () => { const u = users.find(x => x.id == b.dataset.reset); if (await ST.confirm(`إعادة تعيين كلمة مرور «${u.display_name}»؟ ستنتهي جلساته الحالية.`)) { try { const r = await ST.api('POST', `/api/admin/users/${u.id}/reset`); showPw('كلمة مرور مؤقتة جديدة', u.username, r.temp_password); } catch (err) { ST.toast(err.message, true); } } });
    app.querySelectorAll('[data-rpk]').forEach(b => b.onclick = async () => { if (!(await ST.confirm('إزالة كل أجهزة البصمة لهذا المستخدم (مثلًا عند ضياع جواله)؟ يستطيع الدخول بكلمة المرور ثم إضافة جهاز جديد.', 'إزالة', true))) return; try { const r = await ST.api('DELETE', `/api/admin/users/${b.dataset.rpk}/passkeys`); ST.toast(`أُزيلت ${r.removed} بصمة`); ST.route(); } catch (e) { ST.toast(e.message, true); } });
    app.querySelectorAll('[data-r2fa]').forEach(b => b.onclick = async () => { if (await ST.confirm('إعادة تعيين المصادقة الثنائية (مثلًا عند ضياع الجوال)؟ سيُطلب من المستخدم تفعيلها من جديد.')) { try { await ST.api('POST', `/api/admin/users/${b.dataset.r2fa}/reset-2fa`); ST.toast('تمت إعادة التعيين'); R['admin/users'](); } catch (err) { ST.toast(err.message, true); } } });
    app.querySelectorAll('[data-toggle]').forEach(b => b.onclick = async () => { try { await ST.api('PATCH', '/api/admin/users/' + b.dataset.toggle, { active: b.dataset.active !== '1' }); R['admin/users'](); } catch (err) { ST.toast(err.message, true); } });
  };

  // ================= الخدمات والحقول =================
  R['admin/services'] = async function () {
    const [{ services }, cfr] = await Promise.all([ST.api('GET', '/api/admin/services'), ST.api('GET', '/api/admin/common-fields')]);
    const common = cfr.fields;
    const CF = [['name', 'اسم العميل', 'يلزم دائمًا لمتابعة الطلب'], ['phone', 'رقم الهاتف', 'يلزم دائمًا للتواصل وكشف الطلبات المكررة'], ['party_type', 'نوع العميل (فرد / جهة)', 'إخفاؤه يعني اعتبار كل الطلبات «فرد»'], ['org_name', 'اسم الجهة / الشركة', 'يظهر عند اختيار «جهة / شركة» فقط'], ['pref_channel', 'وسيلة التواصل المفضلة', 'إخفاؤه يجعل الاتصال هو الافتراضي'], ['email', 'البريد الإلكتروني', 'يصبح مطلوبًا تلقائيًا إن اختار الزائر التواصل بالبريد؛ وإخفاؤه يزيل هذا الخيار'], ['pref_time', 'وقت التواصل المفضل', ''], ['notes', 'ملاحظات إضافية', ''], ['assisted_by', 'اسم الموظف المساعد', 'يظهر على جهاز الجناح فقط']];
    const MODES = { required: 'إجباري', optional: 'اختياري', hidden: 'مخفي' };
    const commonCard = () => `<section class="card cf-card"><h2>بيانات التواصل <small class="muted">الخطوة الثالثة للزائر — حدّد لكل حقل: إجباري أو اختياري أو مخفي</small></h2><div class="cfrows">${CF.map(([k, d, hint]) => { const c = common[k]; return `<div class="cfrow ${c.mode === 'hidden' ? 'off' : ''}" data-cfk="${k}"><div class="cf-l"><input data-cfl="${k}" value="${esc(c.label)}" aria-label="اسم الحقل: ${esc(d)}" maxlength="80">${hint ? `<small>${esc(hint)}</small>` : ''}</div>${c.locked ? '<span class="cf-lock">🔒 إجباري دائمًا</span>' : `<div class="seg" role="radiogroup" aria-label="${esc(d)}">${Object.entries(MODES).map(([m, t]) => `<button type="button" role="radio" aria-checked="${c.mode === m}" class="${c.mode === m ? 'on m-' + m : ''}" data-cfm="${k}" data-m="${m}">${t}</button>`).join('')}</div>`}</div>`; }).join('')}</div></section>`;
    const KEY = 'acc_services'; let open = {}; try { open = JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch { /* */ }
    const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(open)); } catch { /* */ } };
    const optOpen = new Set(); let tmp = 0;
    const TYPES = { text: 'نص قصير', textarea: 'نص طويل', number: 'رقم', date: 'تاريخ', time: 'وقت', select: 'قائمة منسدلة', radio: 'اختيار واحد', multicheck: 'اختيارات متعددة' };
    const hasOpts = f => ['select', 'radio', 'multicheck'].includes(f.type);
    const sid = s => s.id || (s._t = s._t || 'n' + (++tmp));
    const deptName = s => ((ST.cfg.departments || []).find(d => d.id === s.dept_id) || {}).name || 'غير مصنّفة';
    const counts = s => { const f = s.fields.filter(x => x.active !== false); return `${f.length} حقل · ${f.filter(x => x.required).length} مطلوب`; };
    const locked = (s, f, o) => !!o.v && s.fields.some(x => x.showIf && x.showIf.key === f.key && (('eq' in x.showIf && x.showIf.eq === o.v) || (x.showIf.in || []).includes(o.v)));
    const chev = '<svg class="acc-chev" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    const mv = (act, i, extra = '') => `<span class="mvb"><button type="button" class="ib" data-act="${act}-up" ${extra} aria-label="للأعلى">▲</button><button type="button" class="ib" data-act="${act}-down" ${extra} aria-label="للأسفل">▼</button></span>`;
    const optsPanel = (s, i, f, j) => `<div class="opts"><div class="opts-h"><b>خيارات «${esc(f.label)}»</b><small>أعد الترتيب بالأسهم. «إخفاء» يُبقي الطلبات القديمة سليمة، أما الحذف فنهائي (الطلبات القديمة تُظهر القيمة المخزّنة).</small></div>
      ${f.options.map((o, k) => `<div class="orow ${o.active === false ? 'off' : ''}">${mv('opt', i, `data-s="${i}" data-f="${j}" data-o="${k}"`)}<input data-s="${i}" data-f="${j}" data-o="${k}" data-p="l" value="${esc(o.l)}" aria-label="نص الخيار">
        <label class="sw mini"><input type="checkbox" data-s="${i}" data-f="${j}" data-o="${k}" data-p="active" ${o.active !== false ? 'checked' : ''}> <span>ظاهر</span></label>
        <button type="button" class="ib del" data-act="opt-del" data-s="${i}" data-f="${j}" data-o="${k}" ${locked(s, f, o) ? 'disabled title="يتحكم بظهور حقل آخر — يمكنك إخفاؤه فقط"' : 'title="حذف الخيار"'}>🗑</button></div>`).join('')}
      <div class="oadd"><input data-newopt="${i}:${j}" placeholder="اكتب خيارًا جديدًا ثم اضغط Enter أو «إضافة»"><button type="button" class="btn btn-primary btn-sm" data-act="opt-add" data-s="${i}" data-f="${j}">＋ إضافة</button></div></div>`;
    const fieldRow = (s, i, f, j) => { const oo = optOpen.has(i + ':' + j) && hasOpts(f);
      return `<div class="frow ${f.active === false ? 'off' : ''} ${oo ? 'oo' : ''}"><div class="fl">${mv('fld', i, `data-s="${i}" data-f="${j}"`)}
        <div class="fmain"><input data-s="${i}" data-f="${j}" data-p="label" value="${esc(f.label)}" aria-label="اسم الحقل"><small>${TYPES[f.type] || f.type}${f.custom ? ' <i class="tag">مخصّص</i>' : ''}${f.showIf ? ' <i class="tag">مشروط</i>' : ''}${f.key ? ` <span class="mono">${esc(f.key)}</span>` : ''}</small></div>
        <div class="ftog"><label class="sw mini"><input type="checkbox" data-s="${i}" data-f="${j}" data-p="active" ${f.active !== false ? 'checked' : ''}> <span>ظاهر</span></label>
          <label class="sw mini"><input type="checkbox" data-s="${i}" data-f="${j}" data-p="required" ${f.required ? 'checked' : ''} ${f.type === 'multicheck' || f.active === false ? 'disabled' : ''}> <span>مطلوب</span></label>
          <label class="sw mini" title="يُحتسب الطلب ناقصًا حتى يُملأ"><input type="checkbox" data-s="${i}" data-f="${j}" data-p="ready" ${f.ready || f.required ? 'checked' : ''}> <span>للإحالة</span></label>${f.type === 'multicheck' ? '' : `<label class="sw mini" title="يسمح للزائر باختيار «غير محدد حاليًا»"><input type="checkbox" data-s="${i}" data-f="${j}" data-p="unknownOk" ${f.unknownOk ? 'checked' : ''}> <span>غير محدد</span></label>`}</div>
        <div class="fbtns">${hasOpts(f) ? `<button type="button" class="btn btn-ghost btn-sm" data-act="opt-toggle" data-s="${i}" data-f="${j}" aria-expanded="${oo}">الخيارات (${f.options.length}) ${oo ? '▴' : '▾'}</button>` : ''}${f.custom ? `<button type="button" class="ib del" data-act="fld-del" data-s="${i}" data-f="${j}" title="حذف الحقل">🗑</button>` : ''}</div></div>${oo ? optsPanel(s, i, f, j) : ''}</div>`; };
    const acc = (s, i) => { const o = !!open[sid(s)];
      return `<section class="acc ${o ? 'open' : ''} ${s.active === false ? 'off' : ''}" data-i="${i}">
        <div class="acc-h">${mv('svc', i, `data-s="${i}"`)}<button type="button" class="acc-t" aria-expanded="${o}" aria-controls="acc-b${i}"><span class="acc-ic" aria-hidden="true">${esc(s.icon || '•')}</span><span class="acc-n"><b>${esc(s.label)}${s.custom ? ' <i class="tag">مخصّصة</i>' : ''}</b><small>${esc(deptName(s))} · ${counts(s)}</small></span>${chev}</button>
          <label class="sw acc-sw"><input type="checkbox" data-s="${i}" data-p="active" ${s.active !== false ? 'checked' : ''}> <span>${s.active !== false ? 'مفعّلة' : 'معطّلة'}</span></label></div>
        <div class="acc-b" id="acc-b${i}"><div class="acc-in"><div class="acc-pad">
          <div class="sgrid"><div class="field"><label>اسم الخدمة</label><input data-s="${i}" data-p="label" value="${esc(s.label)}"></div>
          <div class="field"><label>الإدارة المسؤولة <span class="opt">تُصنَّف إليها طلباتها تلقائيًا</span></label><select data-s="${i}" data-p="dept_id">${ST.cfg.departments.filter(d => d.active || d.id === s.dept_id).map(d => `<option value="${d.id}" ${s.dept_id === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></div>
          <div class="field"><label>الأيقونة <span class="opt">رمز تعبيري</span></label><input data-s="${i}" data-p="icon" value="${esc(s.icon || '')}" maxlength="8" style="max-width:120px;text-align:center;font-size:22px"></div>
          <div class="field"><label>وصف مختصر يظهر للزائر</label><input data-s="${i}" data-p="desc" value="${esc(s.desc || '')}" maxlength="160"></div>
          ${s.notice !== undefined ? `<div class="field w2"><label>التنبيه المعروض للزائر</label><input data-s="${i}" data-p="notice" value="${esc(s.notice)}"></div>` : ''}</div>
          <div class="frows"><div class="frows-h"><b>الحقول</b><small>الحقل المشروط (🔗) يجب أن يبقى بعد الحقل الذي يتحكم بظهوره.</small></div>
          ${s.fields.map((f, j) => fieldRow(s, i, f, j)).join('') || '<div class="muted" style="padding:10px">لا حقول بعد.</div>'}</div>
          <div class="row-actions" style="margin-top:14px"><button type="button" class="btn btn-ghost btn-sm" data-act="fld-add" data-s="${i}">＋ إضافة حقل</button>${s.custom ? `<button type="button" class="btn btn-ghost btn-sm del" data-act="svc-del" data-s="${i}">🗑 حذف الخدمة</button>` : ''}</div>
        </div></div></div></section>`; };
    const form = document.createElement('form'); form.id = 'sf';
    app.innerHTML = `<div class="ph"><div><h1>الخدمات وحقولها وبيانات التواصل</h1><p class="lead">في الأعلى: حدّد لكل حقل من بيانات الزائر إن كان إجباريًا أو اختياريًا أو مخفيًا. ثم اضغط على أي خدمة لفتحها. عدّل الأسماء وخيارات القوائم (إضافة وإخفاء وحذف وترتيب)، وأضف حقولًا جديدة أو خدمات كاملة، وحدّد الحقل «مطلوبًا للإرسال» أو «للإحالة». تسري التعديلات على الطلبات الجديدة ولا تمس الطلبات المسجَّلة.</p></div>
      <div class="row-actions"><button type="button" class="btn btn-primary btn-sm" data-act="svc-add">＋ خدمة جديدة</button><button type="button" class="btn btn-ghost btn-sm" data-all="1">فتح الكل</button><button type="button" class="btn btn-ghost btn-sm" data-all="0">طيّ الكل</button></div></div><div id="sf-wrap"></div>`;
    const wrap = app.querySelector('#sf-wrap'); wrap.appendChild(form);
    const paint = () => { form.innerHTML = commonCard() + services.map(acc).join('') + '<div class="actions sticky-actions"><button class="btn btn-primary">حفظ التعديلات</button></div>'; };
    paint();
    const swap = (arr, a, b) => { if (a < 0 || b < 0 || a >= arr.length || b >= arr.length) return; [arr[a], arr[b]] = [arr[b], arr[a]]; };
    form.addEventListener('click', async e => {
      const sg = e.target.closest('[data-cfm]'); if (sg) { const k = sg.dataset.cfm; common[k].mode = sg.dataset.m; const row = sg.closest('.cfrow'); row.classList.toggle('off', common[k].mode === 'hidden'); row.querySelectorAll('[data-cfm]').forEach(b => { const on = b === sg; b.classList.remove('on', 'm-required', 'm-optional', 'm-hidden'); if (on) b.classList.add('on', 'm-' + b.dataset.m); b.setAttribute('aria-checked', String(on)); }); return; }
      const t = e.target.closest('.acc-t'); if (t) { const el = t.closest('.acc'), sv = services[+el.dataset.i]; const on = !el.classList.contains('open'); el.classList.toggle('open', on); t.setAttribute('aria-expanded', String(on)); open[sid(sv)] = on; keep(); return; }
      const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const act = b.dataset.act, i = +b.dataset.s, j = +b.dataset.f, k = +b.dataset.o;
      const sv = services[i], f = sv && sv.fields[j];
      if (act === 'svc-up' || act === 'svc-down') { swap(services, i, i + (act.endsWith('up') ? -1 : 1)); return paint(); }
      if (act === 'fld-up' || act === 'fld-down') { swap(sv.fields, j, j + (act.endsWith('up') ? -1 : 1)); return paint(); }
      if (act === 'opt-up' || act === 'opt-down') { swap(f.options, k, k + (act.endsWith('up') ? -1 : 1)); return paint(); }
      if (act === 'opt-toggle') { const key = i + ':' + j; optOpen.has(key) ? optOpen.delete(key) : optOpen.add(key); return paint(); }
      if (act === 'opt-add') { const inp = form.querySelector(`[data-newopt="${i}:${j}"]`), v = (inp.value || '').trim(); if (!v) return inp.focus(); f.options.push({ l: v.slice(0, 80) }); paint(); const n = form.querySelector(`[data-newopt="${i}:${j}"]`); if (n) n.focus(); return; }
      if (act === 'opt-del') { if (await ST.confirm(`حذف الخيار «${f.options[k].l}» نهائيًا؟ الطلبات القديمة تُظهر القيمة المخزّنة فقط. للاحتفاظ به بلا ظهور استخدم «إخفاء».`, 'حذف', true)) { f.options.splice(k, 1); paint(); } return; }
      if (act === 'fld-del') { if (await ST.confirm(`حذف الحقل «${f.label}»؟ الطلبات القديمة تحتفظ ببياناتها لكنها لن تظهر في الملخص.`, 'حذف', true)) { sv.fields.splice(j, 1); paint(); } return; }
      if (act === 'svc-del') { if (await ST.confirm(`حذف الخدمة «${sv.label}»؟ لا يمكن حذف خدمة لها طلبات مسجَّلة (عطّلها بدلًا من ذلك).`, 'حذف', true)) { services.splice(i, 1); paint(); } return; }
      if (act === 'fld-add') return addFieldModal(sv, i);
    });
    app.querySelector('[data-act="svc-add"]').onclick = () => addServiceModal();
    app.querySelectorAll('[data-all]').forEach(a => a.onclick = () => form.querySelectorAll('.acc').forEach(el => { const on = a.dataset.all === '1'; el.classList.toggle('open', on); el.querySelector('.acc-t').setAttribute('aria-expanded', String(on)); open[sid(services[+el.dataset.i])] = on; keep(); }));
    form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.newopt !== undefined) { e.preventDefault(); const [i, j] = e.target.dataset.newopt.split(':'); form.querySelector(`[data-act="opt-add"][data-s="${i}"][data-f="${j}"]`).click(); } });
    form.addEventListener('input', onEdit); form.addEventListener('change', onEdit);
    function onEdit(e) {
      const t = e.target, d = t.dataset; if (d.cfl !== undefined) { common[d.cfl].label = t.value; return; } if (d.s === undefined || d.p === undefined) return; const sv = services[+d.s]; if (!sv) return;
      const v = t.type === 'checkbox' ? t.checked : (d.p === 'dept_id' ? +t.value : t.value);
      if (d.o !== undefined) { const o = sv.fields[+d.f].options[+d.o]; if (d.p === 'active') { if (v) delete o.active; else o.active = false; t.closest('.orow').classList.toggle('off', !v); } else o[d.p] = v; return; }
      const tgt = d.f !== undefined ? sv.fields[+d.f] : sv; tgt[d.p] = v;
      if (d.f !== undefined && d.p === 'active') { const row = t.closest('.frow'); row.classList.toggle('off', !v); const rq = row.querySelector('[data-p="required"]'); if (rq && tgt.type !== 'multicheck') { rq.disabled = !v; if (!v) { rq.checked = false; tgt.required = false; } } }
      const el = t.closest('.acc'); if (!el) return;
      if (d.f === undefined && d.p === 'label') el.querySelector('.acc-n b').firstChild.textContent = v;
      if (d.f === undefined && d.p === 'icon') el.querySelector('.acc-ic').textContent = v || '•';
      if (d.f === undefined && d.p === 'active') { el.classList.toggle('off', !v); el.querySelector('.acc-sw span').textContent = v ? 'مفعّلة' : 'معطّلة'; }
      el.querySelector('.acc-n small').textContent = `${deptName(sv)} · ${counts(sv)}`;
    }
    function addFieldModal(sv, i) {
      const m = ST.modal(`<h2>إضافة حقل إلى «${esc(sv.label)}»</h2><form id="nf2"><div class="field"><label>اسم الحقل (يراه الزائر)</label><input name="label" required maxlength="100"></div>
        <div class="sgrid"><div class="field"><label>نوع الحقل</label><select name="type">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
        <div class="field"><label>&nbsp;</label><label class="sw"><input type="checkbox" name="required"> <span>مطلوب للإرسال</span></label></div></div>
        <div class="field" id="nf-opts" hidden><label>الخيارات <span class="opt">خيار في كل سطر</span></label><textarea name="opts" rows="5" placeholder="مثال:&#10;شهر واحد&#10;٣ أشهر"></textarea></div>
        <div class="field"><label>نص مساعد <span class="opt">اختياري</span></label><input name="hint" maxlength="160"></div>
        <div class="actions"><button class="btn btn-primary">إضافة الحقل</button><button type="button" class="btn btn-ghost" data-close>إلغاء</button></div></form>`);
      const f = m.el.querySelector('#nf2'); f.type.onchange = () => { m.el.querySelector('#nf-opts').hidden = !['select', 'radio', 'multicheck'].includes(f.type.value); f.required.disabled = f.type.value === 'multicheck'; };
      f.onsubmit = e => { e.preventDefault(); const type = f.type.value, nf = { custom: true, label: f.label.value.trim(), type, required: f.required.checked && type !== 'multicheck', hint: f.hint.value.trim() };
        if (['select', 'radio', 'multicheck'].includes(type)) { nf.options = f.opts.value.split('\n').map(x => x.trim()).filter(Boolean).map(l => ({ l })); if (!nf.options.length) return ST.toast('أضف خيارًا واحدًا على الأقل (سطر لكل خيار)', true); }
        sv.fields.push(nf); open[sid(sv)] = true; keep(); m.close(); paint(); ST.toast('أُضيف الحقل — اضغط «حفظ التعديلات» لتفعيله'); };
    }
    function addServiceModal() {
      const m = ST.modal(`<h2>خدمة جديدة</h2><form id="ns"><div class="sgrid"><div class="field"><label>اسم الخدمة</label><input name="label" required maxlength="80"></div><div class="field"><label>الأيقونة <span class="opt">رمز تعبيري</span></label><input name="icon" value="📋" maxlength="8" style="max-width:120px;text-align:center;font-size:22px"></div>
        <div class="field"><label>الإدارة المسؤولة</label><select name="dept_id">${ST.cfg.departments.filter(d => d.active).map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></div><div class="field"><label>وصف مختصر يظهر للزائر</label><input name="desc" maxlength="160"></div></div>
        <p class="hint">تُنشأ الخدمة بلا حقول؛ افتحها بعد الإضافة وأضف حقولها. تظهر للزائر فور الحفظ.</p><div class="actions"><button class="btn btn-primary">إضافة</button><button type="button" class="btn btn-ghost" data-close>إلغاء</button></div></form>`);
      const f = m.el.querySelector('#ns'); f.onsubmit = e => { e.preventDefault(); const sv = { custom: true, active: true, label: f.label.value.trim(), icon: f.icon.value.trim() || '📋', desc: f.desc.value.trim(), dept_id: +f.dept_id.value, fields: [] }; services.push(sv); open[sid(sv)] = true; keep(); m.close(); paint(); ST.toast('أُضيفت الخدمة — اضغط «حفظ التعديلات» لتفعيلها'); };
    }
    form.onsubmit = async e => { e.preventDefault(); try { await ST.api('PUT', '/api/admin/common-fields', { fields: common }); await ST.api('PUT', '/api/admin/services', { services }); ST.toast('تم حفظ الخدمات'); R['admin/services'](); } catch (err) { ST.toast(err.message, true); } };
  };

  // ================= الإعدادات =================
  R['admin/settings'] = async function () {
    const { settings: s } = await ST.api('GET', '/api/admin/settings');
    const inp = (k, label, type = 'text', hint = '') => `<div class="field"><label>${label}</label><input name="${k}" type="${type}" value="${esc(s[k])}">${hint ? `<div class="hint">${hint}</div>` : ''}</div>`;
    const ta = (k, label, hint = '') => `<div class="field"><label>${label}</label><textarea name="${k}">${esc(s[k])}</textarea>${hint ? `<div class="hint">${hint}</div>` : ''}</div>`;
    const sw = (k, label) => `<label class="sw"><input type="checkbox" name="${k}" ${s[k] ? 'checked' : ''}> ${label}</label>`;
    app.innerHTML = `<h1 style="margin-top:0">إعدادات الفعالية</h1><form id="setf">
      <div class="card"><h2>الفعالية والترقيم</h2><div class="sgrid c3">${inp('event_name', 'اسم الفعالية')}${inp('ref_prefix', 'بادئة الرقم المرجعي')}${inp('event_code', 'رمز الفعالية', 'text', 'مثال: EX26 → KPTC-EX26-000123')}${inp('event_start', 'تاريخ البداية', 'date')}${inp('event_end', 'تاريخ النهاية', 'date')}</div>
        <p class="def-note">تغيير «رمز الفعالية» عند فعالية جديدة يبدأ ترقيمًا جديدًا من ١، ويبقى سجل الفعالية السابقة محفوظًا ويمكن تصفيته في التقارير.</p>
        ${sw('accepting', 'استقبال الطلبات مفتوح (أوقفه عند إقفال الفعالية)')}
        <div style="margin-top:8px">${sw('route_enabled', 'إظهار قسم «خط المباركية المجاني» (الخريطة) في الصفحة الرئيسية للزائر')}</div>
        <div style="margin-top:8px">${sw('require_2fa', 'المصادقة الثنائية إلزامية لكل الموظفين والمديرين (يوصى بإبقائها مفعّلة)')}</div>${ta('closed_message', 'رسالة الإيقاف')}</div>
      <div class="card" style="margin-top:12px"><h2>قنوات رسمية (لا تُعرض إلا إن أُدخلت)</h2>${inp('official_channel_text', 'وصف قناة المتابعة الرسمية (يظهر في بطاقة الاستلام)', 'text', 'مثال: رقم خدمة العملاء الرسمي ...')}${inp('official_channel_url', 'رابط / رقم القناة')}${inp('emergency_number', 'رقم الاستجابة الطارئة الرسمي (يظهر مع الأوناش فقط)')}
        ${ta('response_promise', 'عبارة مدة الاستجابة (اتركها فارغة إن لم تُعتمد)', 'لا يعد النظام العميل بمدة استجابة إلا بما تكتبه هنا.')}
        ${sw('whatsapp_link_enabled', 'إظهار زر «فتح واتساب» للموظف بعد اعتماد القناة (يفتح النص دون إرساله)')}${inp('public_base_url', 'رابط النشر العام (لصفحة QR)', 'url', 'مثال: https://talabak.example.com')}</div>
      <div class="card" style="margin-top:12px"><h2>الجهاز اللوحي (وضع الجناح)</h2><div class="sgrid c3">${inp('kiosk_idle_seconds', 'مهلة الخمول قبل المسح (ثانية)', 'number')}${inp('kiosk_warn_seconds', 'التحذير قبل المسح بـ (ثانية)', 'number')}${inp('rate_limit_per_10min', 'حد الإرسال لكل جهاز / ١٠ دقائق', 'number')}</div></div>
      <div class="card" style="margin-top:12px"><h2>النصوص</h2>${ta('privacy_text', 'بيان الخصوصية المختصر')}${ta('followup_template', 'قالب رسالة المتابعة', 'المتغيرات: {name} {ref} {service} {event} {missing}')}</div>
      <div class="card" style="margin-top:12px"><h2>الاحتفاظ والأرشفة والحذف</h2><div class="sgrid c3">${inp('retention_archive_days', 'أرشفة الطلبات المنتهية بعد (يوم)', 'number')}${inp('retention_anonymize_days', 'إخفاء هوية الطلبات المنتهية بعد (يوم)', 'number')}${inp('retention_delete_days', 'حذف المؤرشف نهائيًا بعد (يوم)', 'number')}</div>
        <div class="row-actions"><button type="button" class="btn btn-primary btn-sm" data-anon>إخفاء هوية الطلبات المنتهية (يمحو الأسماء والهواتف والنصوص الحرة ويُبقي الإحصاءات)</button><button type="button" class="btn btn-ghost btn-sm" data-ret="archive">معاينة / تنفيذ الأرشفة</button><button type="button" class="btn btn-ghost btn-sm" data-ret="delete">معاينة / تنفيذ الحذف</button></div><p class="def-note">لا يُنفَّذ شيء تلقائيًا: تظهر المعاينة أولًا ثم يؤكد المدير. الحذف لا يمس إلا الطلبات المؤرشفة.</p></div>
      <div class="actions"><button class="btn btn-primary">حفظ الإعدادات</button></div></form>`;
    const nm = app.querySelector('[name=event_name]'); if (nm) nm.closest('.field').classList.add('span2');
    app.querySelector('#setf').onsubmit = async e => {
      e.preventDefault(); const f = e.target, body = {};
      for (const el of f.elements) { if (!el.name) continue; body[el.name] = el.type === 'checkbox' ? el.checked : el.value; }
      try { await ST.api('PUT', '/api/admin/settings', body); ST.toast('تم حفظ الإعدادات'); } catch (err) { ST.toast(err.data && err.data.fields ? 'تحقق: ' + Object.values(err.data.fields).join('، ') : err.message, true); }
    };
    app.querySelector('[data-anon]').onclick = async () => {
      try {
        const pre = await ST.api('POST', '/api/admin/anonymize', { dryRun: true });
        if (!pre.count) return ST.toast('لا توجد طلبات منتهية تجاوزت المدة');
        if (await ST.confirm(`سيُمحى الاسم والهاتف والبريد والملاحظات والنصوص الحرة وملخصات التواصل لـ ${pre.count} طلبًا منتهيًا، ولا يمكن التراجع (إلا باستعادة نسخة احتياطية). تبقى الأعداد والتقارير. متابعة؟`, 'إخفاء الهوية', true)) { const r = await ST.api('POST', '/api/admin/anonymize', { dryRun: false }); ST.toast(`أُخفيت هوية ${r.count} طلبًا`); }
      } catch (err) { ST.toast(err.message, true); }
    };
    app.querySelectorAll('[data-ret]').forEach(b => b.onclick = async () => {
      const kind = b.dataset.ret, key = kind === 'archive' ? 'archive' : 'delete';
      try {
        const pre = await ST.api('POST', '/api/admin/retention', { [key]: true, dryRun: true });
        const n = kind === 'archive' ? pre.archived : pre.deleted;
        if (!n) return ST.toast('لا توجد طلبات مطابقة للسياسة الحالية');
        if (await ST.confirm(kind === 'archive' ? `سيتم أرشفة ${n} طلبًا منتهيًا.` : `سيتم حذف ${n} طلبًا مؤرشفًا نهائيًا. تأكد من وجود نسخة احتياطية.`, 'تنفيذ', kind === 'delete')) { await ST.api('POST', '/api/admin/retention', { [key]: true, dryRun: false }); ST.toast('تم التنفيذ'); }
      } catch (err) { ST.toast(err.message, true); }
    });
  };

  // ================= الروابط وQR =================
  R['admin/links'] = async function () {
    const { settings: s } = await ST.api('GET', '/api/admin/settings');
    const base = (s.public_base_url || location.origin).replace(/\/+$/, '');
    const items = [['qr_booth', 'QR الجناح (الجوال)', base + '/?s=qr_booth'], ['kiosk', 'الجهاز اللوحي المشترك (وضع الجناح)', base + '/kiosk'], ['promo', 'قناة ترويجية أخرى', base + '/?s=promo'], ['web', 'الرابط العام المباشر', base + '/']];
    const local = /localhost|127\.0\.0\.1|^http:/.test(base);
    app.innerHTML = `<h1 style="margin-top:0">الروابط ورموز QR</h1>
      ${local ? '<div class="notice bad"><b>لا تطبع أي رمز الآن.</b> الرابط الحالي محلي أو غير مشفّر (HTTP). انشر التطبيق على رابط HTTPS، اضبطه في «الإعدادات ← رابط النشر العام»، ثم افتح كل رمز بكاميرا هاتف واختبر تسجيل طلب تجريبي قبل الطباعة.</div>' : '<div class="notice warn">اختبر كل رمز بكاميرا هاتف وسجّل طلبًا تجريبيًا قبل طباعته.</div>'}
      <div class="notice info">لا يُنشأ QR لرابط الإدارة، ولا تُضمَّن أي بيانات عميل داخل الرموز. يُميَّز مصدر الطلب تلقائيًا من الرابط.</div>
      ${items.map(([k, t, u]) => `<div class="card" style="margin-bottom:12px"><div class="qrbox"><div data-qr="${esc(u)}"></div><div style="flex:1"><h2>${t}</h2><p class="mono" style="word-break:break-all">${esc(u)}</p><div class="row-actions"><button class="btn btn-ghost btn-sm" data-copy="${esc(u)}">نسخ الرابط</button><button class="btn btn-ghost btn-sm" data-dl="${esc(u)}" data-n="${k}">تنزيل الرمز (PNG)</button><a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${esc(u)}">فتح الرابط</a></div></div></div></div>`).join('')}`;
    const make = u => { const q = qrcode(0, 'M'); q.addData(u); q.make(); return q; };
    app.querySelectorAll('[data-qr]').forEach(d => { d.innerHTML = make(d.dataset.qr).createSvgTag({ cellSize: 6, margin: 4, scalable: true }); });
    app.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => ST.copy(b.dataset.copy));
    app.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => {
      const q = make(b.dataset.dl), n = q.getModuleCount(), cell = 12, m = 3, size = (n + 2 * m) * cell, c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, size, size); g.fillStyle = '#000'; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + m) * cell, (r + m) * cell, cell, cell);
      c.toBlob(bl => { const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = `qr-${b.dataset.n}.png`; a.click(); });
    });
  };

  // ================= النسخ الاحتياطي =================
  R['admin/backups'] = async function () {
    const { backups, dir } = await ST.api('GET', '/api/admin/backups');
    app.innerHTML = `<h1 style="margin-top:0">النسخ الاحتياطي والاستعادة</h1>
      <div class="card"><p>يُؤخذ نسخ احتياطي تلقائي كل بضع ساعات (قابل للضبط من متغيرات التشغيل)، ويمكنك أخذ نسخة يدوية الآن. المسار على الخادم: <span class="mono">${esc(dir)}</span></p><button class="btn btn-primary" id="bk">أخذ نسخة احتياطية الآن</button></div>
      <div class="card" style="margin-top:12px">${tbl(['الملف', 'الحجم', 'التاريخ', 'التشفير / تنزيل'], backups.map(b => `<tr><td class="mono">${esc(b.file)}</td><td>${(b.size / 1024).toFixed(0)} KB</td><td>${esc(ST.fmtDate(b.created_at))}</td><td>${b.encrypted ? '<span class="badge s-ready">🔒 مشفّرة</span>' : '<span class="badge red">غير مشفّرة</span>'} <button class="btn btn-ghost btn-sm" data-dlbk="${esc(b.file)}">⬇ تنزيل</button></td></tr>`))}</div>
      <div class="card" style="margin-top:12px"><h2>الاستعادة</h2><ol><li>أوقف الخادم.</li><li>نفّذ: <span class="mono">npm run restore -- data/backups/&lt;اسم-الملف&gt;</span></li><li>يفحص الأمر سلامة النسخة ويحفظ الحالة الحالية قبل الاستبدال، ثم شغّل الخادم.</li></ol><p class="def-note">نزّل نسخة احتياطية بزر «تنزيل» يوميًا (وبعد كل يوم معرض) واحفظها على حاسوب الشركة؛ النسخ على قرص الخادم نفسه لا تحمي من فقده.</p></div>`;
    app.querySelectorAll('[data-dlbk]').forEach(b => b.onclick = async () => { if (await ST.confirm('النسخة تحوي كل بيانات العملاء. احفظها في مكان آمن لدى الشركة ولا ترسلها عبر قنوات غير مؤمّنة. سيُسجَّل التنزيل.', 'تنزيل النسخة')) { try { const r = await ST.api('GET', '/api/admin/backups/' + encodeURIComponent(b.dataset.dlbk) + '/download', null, true); const bl = await r.blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = b.dataset.dlbk; document.body.appendChild(a); a.click(); a.remove(); } catch (err) { if (!/أُلغي/.test(err.message)) ST.toast(err.message, true); } } });
    document.getElementById('bk').onclick = async () => { try { const r = await ST.api('POST', '/api/admin/backups'); ST.toast('تمت النسخة: ' + r.file); R['admin/backups'](); } catch (e) { ST.toast(e.message, true); } };
  };

  // ================= السجل =================
  R['admin/audit'] = async function () {
    const { rows } = await ST.api('GET', '/api/admin/audit?limit=300');
    app.innerHTML = `<div class="row-actions" style="justify-content:space-between"><h1 style="margin:0">سجل العمليات</h1><button class="btn btn-ghost btn-sm" id="vfy">🔍 التحقق من سلامة السجل (ضد التلاعب)</button></div><div id="vres"></div><div class="card" style="margin-top:12px">${tbl(['الوقت', 'المنفّذ', 'العملية', 'التفاصيل'], rows.map(r => `<tr><td>${esc(ST.fmtDate(r.created_at))}</td><td>${esc(r.actor || '')}</td><td>${esc(r.action)}${r.request_id ? ` · <a href="#/r/${r.request_id}">طلب</a>` : ''}</td><td class="mono" style="font-size:13px">${esc(r.detail ? JSON.stringify(r.detail).slice(0, 200) : '')}</td></tr>`))}</div>`;
  };
  document.addEventListener('click', async e => {
    if (e.target.id !== 'vfy') return;
    try { const r = await ST.api('GET', '/api/admin/audit/verify'); document.getElementById('vres').innerHTML = r.ok ? `<div class="notice ok">✔ السجل سليم: ${r.checked} سطرًا متسلسلًا لم يُعدَّل ولم يُحذف منه شيء.</div>` : `<div class="notice bad"><b>⚠ تلاعب مكتشف</b> عند السطر ${r.brokenAt}: ${ST.esc(r.reason)}. اعتبر النظام مشتبهًا به ونفّذ إجراءات الحوادث.</div>`; } catch (err) { ST.toast(err.message, true); }
  });
})();
