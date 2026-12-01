/* محرك نموذج «طلبك معنا»: يخدم واجهة الزائر، وضع الجهاز اللوحي، تسجيل الموظف، وتعديل بيانات الطلب */
(function () {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const AR = '٠١٢٣٤٥٦٧٨٩', FA = '۰۱۲۳۴۵۶۷۸۹';
  const nd = s => String(s ?? '').replace(/[٠-٩]/g, c => AR.indexOf(c)).replace(/[۰-۹]/g, c => FA.indexOf(c)).replace(/٫/g, '.');
  const UNK = '__unknown__';
  const STEPS = ['الخدمة', 'التفاصيل', 'التواصل', 'المراجعة'];
  const BUS = cls => `<svg class="${cls}" viewBox="0 0 92 46" aria-hidden="true"><rect x="2" y="6" width="88" height="29" rx="8" fill="#35378f"/><rect x="2" y="24" width="88" height="5" fill="#ffcb05"/><rect x="7" y="10" width="15" height="14" rx="3" fill="#cfe6ff"/><rect x="26" y="11" width="14" height="10" rx="2" fill="#cfe6ff"/><rect x="44" y="11" width="14" height="10" rx="2" fill="#cfe6ff"/><rect x="62" y="11" width="14" height="10" rx="2" fill="#cfe6ff"/><circle cx="24" cy="37" r="7" fill="#14173f"/><circle cx="68" cy="37" r="7" fill="#14173f"/><circle cx="24" cy="37" r="3" fill="#ffcb05"/><circle cx="68" cy="37" r="3" fill="#ffcb05"/></svg>`;
  const empty = v => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
  const fmtDate = iso => { try { return new Date(iso).toLocaleString((window.I18N && document.body.classList.contains('visitor') && I18N.lang() !== 'ar') ? I18N.loc() + '-u-nu-latn' : 'ar-KW-u-nu-latn', { timeZone: 'Asia/Kuwait', dateStyle: 'long', timeStyle: 'short' }); } catch { return iso; } };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '') : Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''));

  function mount(root, opts) {
    const cfg = opts.config, mode = opts.mode; // public | kiosk | staff | edit
    const K = window.KArt, fancy = (mode === 'public' || mode === 'kiosk') && !!K; // «محطة الجناح»: واجهة الزائر فقط (الموظف يبقى بمظهره)
    let wordsTimer = null;
    // الترجمة: النص العربي هو المفتاح (واجهة الزائر فقط؛ الموظف والتعديل عربي دائمًا)
    const T = (str, p) => { const r = (fancy && window.I18N) ? I18N.t(str) : str; return p ? r.replace(/\{(\w+)\}/g, (m, k) => (p[k] != null ? p[k] : m)) : r; };
    const WIDE = ['radio', 'multicheck', 'textarea', 'phone']; let fi = 0;
    const NUM = n => (K && L() === 'ar' ? K.num(n) : String(n));
    const L = () => (fancy && window.I18N ? I18N.lang() : 'ar');
    const countryName = c => { if (c.cc === '0') return T(c.name); if (L() === 'ar') return c.name; try { return new Intl.DisplayNames([I18N.loc()], { type: 'region' }).of(c.iso) || c.name; } catch { return c.name; } };
    const trVal = v => String(v).split('، ').map(x => T(x)).join(L() === 'ar' ? '، ' : ', ');
    const NEXT_BASE = 'سيتم مراجعة طلبكم ومتابعته مع الجهة المختصة، وتحديد الخطوات التالية بعد المراجعة.';
    const trNext = str => (str.startsWith(NEXT_BASE) ? T(NEXT_BASE) + str.slice(NEXT_BASE.length) : str);
    const CONFIRM = 'شكرًا لزيارتكم جناح شركة النقل العام الكويتية. تم استلام طلبكم برقم ({ref}) لمراجعته ومتابعته. تسجيل الطلب لا يُعد تأكيدًا للحجز أو تفعيلًا للخدمة، وتخضع الأسعار والتوافر للتأكيد من الجهة المختصة.';
    let st, idleTimer, warnTimer, countTimer;
    const fresh = () => ({
      screen: mode === 'kiosk' ? 'welcome' : (mode === 'edit' ? 'edit' : 'form'), step: 1, service: opts.service || null,
      fields: {}, common: { phone_cc: '965', pref_channel: '', party_type: '' }, errors: {}, submitting: false, idem: null, receipt: null, netError: null, isTest: false, dirty: false, showErr: false,
    });
    st = fresh();
    if (mode === 'edit') { st.service = opts.service; st.fields = { ...opts.fields }; st.common = { phone_cc: '965', ...opts.common }; }

    const svc = () => cfg.services.find(s => s.id === st.service);
    const ctx = () => ({ ...st.common, ...st.fields });
    const showIf = (f, c) => !f.showIf || ('eq' in f.showIf ? c[f.showIf.key] === f.showIf.eq : (f.showIf.in || []).includes(c[f.showIf.key]));

    // ---------- تعريف الحقول المشتركة ----------
    const CC = k => (cfg.common && cfg.common[k]) || {}, cmode = (k, d) => CC(k).mode || d, clabel = (k, d) => CC(k).label || d; // إعداد الحقول (إجباري/اختياري/مخفي) من لوحة المدير
    const partyList = () => (cmode('party_type', 'required') === 'hidden' ? [] : [{ key: 'party_type', label: clabel('party_type', 'هل الطلب باسم فرد أم جهة / شركة؟'), type: 'radio', required: cmode('party_type', 'required') === 'required', options: cfg.party, scope: 'c' }]);
    const contactFields = () => {
      const c = st.common, R = (k, d) => cmode(k, d) === 'required', H = (k, d) => cmode(k, d) === 'hidden';
      const list = [
        { key: 'name', label: clabel('name', 'اسم العميل'), type: 'text', required: true, auto: 'name' },
        { key: 'phone', label: clabel('phone', 'رقم الهاتف'), type: 'phone', required: true },
      ];
      if (!H('pref_channel', 'required')) list.push({ key: 'pref_channel', label: clabel('pref_channel', 'وسيلة التواصل المفضلة'), type: 'radio', required: R('pref_channel', 'required'), options: cfg.channels });
      if (!H('email', 'optional')) list.push({ key: 'email', label: clabel('email', 'البريد الإلكتروني'), type: 'email', required: R('email', 'optional') || c.pref_channel === 'email', hint: c.pref_channel === 'email' ? 'مطلوب لأنك اخترت التواصل بالبريد' : '' });
      if (!H('org_name', 'required')) list.push({ key: 'org_name', label: clabel('org_name', 'اسم الجهة / الشركة'), type: 'text', required: R('org_name', 'required'), showIf: { key: 'party_type', eq: 'entity' } });
      if (!H('pref_time', 'optional')) list.push({ key: 'pref_time', label: clabel('pref_time', 'وقت التواصل المفضل'), type: 'select', required: R('pref_time', 'optional'), options: cfg.pref_times, unknownOk: !R('pref_time', 'optional') });
      if (!H('notes', 'optional')) list.push({ key: 'notes', label: clabel('notes', 'ملاحظات إضافية'), type: 'textarea', required: R('notes', 'optional') });
      if (mode === 'kiosk' && !H('assisted_by', 'optional')) list.push({ key: 'assisted_by', label: clabel('assisted_by', 'اسم الموظف المساعد (إن وُجد)'), type: 'text', required: R('assisted_by', 'optional') });
      return list.map(x => ({ ...x, scope: 'c' }));
    };
    const needFields = () => (svc() ? svc().fields.map(f => ({ ...f, scope: 'f' })) : []);
    const store = f => (f.scope === 'c' ? st.common : st.fields);

    // ---------- التحقق في المتصفح (الخادم هو المرجع النهائي) ----------
    function phoneError() {
      const cc = st.common.phone_cc, c = cfg.countries.find(x => x.cc === cc);
      let d = nd(st.common.phone || '').replace(/[^\d+]/g, '');
      if (!d) return T('أدخل رقم الهاتف');
      if (c && c.cc !== '0') { if (d.startsWith('+' + c.cc)) d = d.slice(c.cc.length + 1); else if (d.startsWith('00' + c.cc)) d = d.slice(c.cc.length + 2); }
      d = d.replace(/\D/g, '').replace(/^0+/, '');
      if (!c) return T('اختر رمز الدولة');
      if (!c.len.includes(d.length)) return T('رقم {c} يجب أن يكون {n} أرقام', { c: countryName(c), n: c.len.join(L() === 'ar' ? ' أو ' : ' / ') });
      if (!new RegExp(c.first).test(d)) return T('رقم الهاتف غير صحيح لدولة {c}', { c: countryName(c) });
      return '';
    }
    function fieldError(f) {
      const v = store(f)[f.key];
      if (f.type === 'phone') return phoneError();
      if (v === UNK) return f.required ? T('هذا الحقل مطلوب') : '';
      if (f.required && empty(v)) return f.type === 'radio' || f.type === 'select' ? T('اختر أحد الخيارات') : T('هذا الحقل مطلوب');
      if (empty(v)) return '';
      if (f.type === 'email' && !/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(v)) return T('صيغة البريد الإلكتروني غير صحيحة');
      if (f.type === 'number') {
        const s = nd(v).replace(/,/g, '');
        if (!/^\d+$/.test(s)) return T('أدخل رقمًا صحيحًا');
        const n = +s; if ((f.min != null && n < f.min) || (f.max != null && n > f.max)) return T('القيمة بين {a} و{b}', { a: f.min ?? 0, b: f.max });
      }
      return '';
    }
    function validate(fields) {
      const errs = {}, c = ctx();
      for (const f of fields) { if (!showIf(f, c)) continue; const e = fieldError(f); if (e) errs[f.scope + '.' + f.key] = e; }
      return errs;
    }
    const step2Fields = () => [...partyList(), ...needFields()];
    const step3Fields = () => contactFields();
    function missingForReview() {
      const c = ctx(); const out = [];
      for (const f of needFields()) { if (!showIf(f, c) || f.active === false) continue; if (!(f.ready || f.required)) continue; const v = st.fields[f.key]; if (empty(v) || v === UNK) out.push(f.label); }
      return out;
    }

    // ---------- رسم الحقول ----------
    function fieldHtml(f) {
      if (!showIf(f, ctx())) return '';
      const k = f.scope + '.' + f.key, v = store(f)[f.key], err = st.errors[k];
      const unk = v === UNK;
      const id = 'fld-' + f.scope + '-' + f.key;
      const tag = f.required ? `<span class="req" aria-label="${esc(T('مطلوب'))}">*</span>` : `<span class="opt">${esc(T('اختياري'))}</span>`;
      let ctl = '';
      const a = `data-s="${f.scope}" data-k="${esc(f.key)}"`;
      const ph = f.placeholder ? `placeholder="${esc(T(f.placeholder))}"` : '';
      switch (f.type) {
        case 'text': case 'email':
          ctl = `<input id="${id}" type="${f.type === 'email' ? 'email' : 'text'}" ${a} value="${esc(unk ? '' : v)}" ${unk ? 'disabled' : ''} ${ph} autocomplete="${opts.mode === 'kiosk' ? 'off' : (f.auto || 'off')}" ${f.type === 'email' ? 'dir="ltr" inputmode="email"' : ''} ${f.max ? `maxlength="${f.max}"` : ''}>`; break;
        case 'number':
          ctl = `<input id="${id}" type="text" inputmode="numeric" ${a} data-num="1" value="${esc(unk ? '' : v)}" ${unk ? 'disabled' : ''} autocomplete="off">`; break;
        case 'date': case 'time':
          ctl = `<input id="${id}" type="${f.type}" ${a} value="${esc(unk ? '' : v)}" ${unk ? 'disabled' : ''}>`; break;
        case 'textarea':
          ctl = `<textarea id="${id}" ${a} ${unk ? 'disabled' : ''} ${ph}>${esc(unk ? '' : v)}</textarea>`; break;
        case 'select':
          ctl = `<select id="${id}" ${a}><option value="">${esc(T('— اختر —'))}</option>${f.options.map(o => `<option value="${esc(o.v)}" ${v === o.v ? 'selected' : ''}>${esc(T(o.l))}</option>`).join('')}${f.unknownOk ? `<option value="${UNK}" ${unk ? 'selected' : ''}>${esc(T('غير محدد حاليًا'))}</option>` : ''}</select>`; break;
        case 'radio':
          ctl = `<div class="chips" role="radiogroup" aria-labelledby="${id}-l">${f.options.map(o => `<button type="button" class="chip" role="radio" aria-checked="${v === o.v}" aria-pressed="${v === o.v}" data-radio="1" ${a} data-v="${esc(o.v)}">${esc(T(o.l))}</button>`).join('')}</div>`; break;
        case 'multicheck':
          ctl = `<div class="chips" role="group" aria-labelledby="${id}-l">${f.options.map(o => `<button type="button" class="chip" aria-pressed="${(v || []).includes(o.v)}" data-multi="1" ${a} data-v="${esc(o.v)}">${esc(T(o.l))}</button>`).join('')}</div>`; break;
        case 'phone':
          ctl = `<div class="phone-row"><select aria-label="${esc(T('رمز الدولة'))}" data-s="c" data-k="phone_cc">${cfg.countries.map(c => `<option value="${c.cc}" ${st.common.phone_cc === c.cc ? 'selected' : ''}>${c.cc === '0' ? esc(countryName(c)) : `+${c.cc} ${esc(countryName(c))}`}</option>`).join('')}</select>
            <input id="${id}" type="tel" inputmode="tel" ${a} data-num="1" value="${esc(v)}" placeholder="${esc(T('مثال: 5XXXXXXX'))}" autocomplete="${opts.mode === 'kiosk' ? 'off' : 'tel-national'}" dir="ltr"></div>`; break;
      }
      const unkBtn = f.unknownOk && f.type !== 'select' ? `<button type="button" class="unk" data-unk="1" ${a} aria-pressed="${unk}">${unk ? '✓ ' : ''}${esc(T('غير محدد حاليًا'))}</button>` : '';
      return `<div class="field ${err ? 'invalid' : ''} ${(f.type === 'multicheck' || f.type === 'textarea' || (f.type === 'radio' && f.options.length > 3)) ? 'w2' : ''}" data-fk="${k}" style="--i:${fi++}"><label id="${id}-l" for="${id}">${esc(T(f.label))} ${tag}</label>${ctl}${unkBtn}${f.hint ? `<div class="hint">${esc(T(f.hint))}</div>` : ''}${err ? `<div class="err-msg" role="alert">${esc(err)}</div>` : ''}</div>`;
    }

    // ---------- الشاشات ----------
    function stepperLegacy() {
      const p = (st.step - 1) / 3;
      return `<div class="route" style="--p:${p}" role="group" aria-label="${esc(T('خطوات التسجيل'))}"><div class="line"></div><div class="fill"></div>${BUS('bus')}<ol>${STEPS.map((label, i) => `<li class="${i + 1 < st.step ? 'done' : ''} ${i + 1 === st.step ? 'cur' : ''}" ${i + 1 === st.step ? 'aria-current="step"' : ''}><i>${i + 1 < st.step ? '✓' : (fancy ? NUM(i + 1) : i + 1)}</i><span>${esc(T(label))}</span></li>`).join('')}</ol></div>`;
    }
    function stepper() {
      if (!fancy) return stepperLegacy();
      const p = (st.step - 1) / 3, from = st.pPrev != null ? st.pPrev : p;
      return `<div class="trip" style="--p:${from}" data-to="${p}" role="group" aria-label="${esc(T('خطوات التسجيل'))}"><div class="trk"><i></i></div>${BUS('tbus')}<ol>${STEPS.map((label, i) => `<li class="${i + 1 < st.step ? 'done' : ''} ${i + 1 === st.step ? 'cur' : ''}" ${i + 1 === st.step ? 'aria-current="step"' : ''}><b>${i + 1 < st.step ? '✓' : NUM(i + 1)}</b><span>${esc(T(label))}</span></li>`).join('')}</ol></div>`;
    }
    const SHORT = { subscriptions: 'اشتراكات النقل', charter: 'رحلات وحافلات VIP', ads: 'إعلانات الحافلات', towing: 'أوناش ونقل مركبات', workshop: 'ورش وإصلاح', other: 'أي استفسار' };
    const hero = () => ''; // احتياطي لوضع الموظف فقط
    const band = kind => {
      const ev = esc(T(cfg.event.name));
      const inner = kind === 'mini'
        ? `<span class="eyebrow"><i></i>${ev}</span>`
        : `<span class="eyebrow"><i></i>${ev} · ${esc(T('شركة النقل العام الكويتية'))}</span><h1 class="b-title">${esc(T('طلبك معنا'))}</h1>
           <p class="b-sub">${esc(T('سجّل طلبك مرة واحدة ويتابعه فريقنا معك.'))}<br>${esc(T('نخدمك في'))} <span class="b-words" id="hw">${esc(T(SHORT[(cfg.services[0] || {}).id] || ''))}</span></p>
           <div class="b-chips"><span>${esc(T('{n} خدمات', { n: NUM(cfg.services.length) }))}</span><span>${esc(T('بلا مستندات شخصية'))}</span><span>${esc(T('نتابع معك'))}</span></div>
           ${opts.promo ? `<a class="b-promo" href="#mubarakiya" data-promo><i aria-hidden="true">🚌</i><span>${esc(T('خط المباركية المجاني إلى المهرجان'))}</span><b aria-hidden="true">↓</b></a>` : ''}
           ${kind === 'big' ? `<button type="button" class="btn btn-sign big" data-start>${esc(T('ابدأ طلبًا جديدًا'))} ${fwdArrow()}</button><p class="welcome-hint">${esc(T('أي طلب أو استفسار — سجّله هنا وسيصل مباشرة إلى فريقنا.'))}</p>` : ''}`;
      return `<section class="band ${kind}">${K.bandArt()}<div class="band-in">${inner}</div><div class="band-road"><div class="band-bus">${BUS('bus')}</div></div></section>`;
    };
    function errBanner() {
      const n = Object.keys(st.errors).length;
      return n ? `<div class="notice bad" role="alert"><b>${esc(n === 1 ? T('يرجى استكمال حقل واحد مطلوب') : T('يرجى استكمال {n} حقول مطلوبة', { n }))}</b> — ${esc(T('الحقول المعلَّمة بالأحمر أدناه.'))}</div>` : '';
    }
    function stepService() {
      if (fancy) {
        return `<div class="sec-h"><h2>${esc(T('ما الذي تحتاجه اليوم؟'))}</h2><p>${esc(T('اختر خدمة واحدة للبدء. لا نطلب في هذه المرحلة أي مستندات شخصية.'))}</p></div>
          <div class="routes">${cfg.services.map((sv, i) => { const [c1, c2] = K.lineOf(sv.id); return `<button type="button" class="rcard" data-tile="${sv.id}" aria-pressed="${st.service === sv.id}" style="--lc:${c1};--lc2:${c2};--i:${i}"><span class="rt-art" aria-hidden="true"><span class="plq">${NUM(i + 1)}</span>${K.icon(sv.id)}</span><span class="rt-body"><b>${esc(T(sv.label))}</b><small>${esc(T(sv.desc || ''))}</small></span><span class="rt-go" aria-hidden="true">${fwdArrow()}</span></button>`; }).join('')}</div>${st.errors.service ? `<div class="err-msg" role="alert">${esc(st.errors.service)}</div>` : ''}`;
      }
      return `<h1>ما الخدمة التي تهمّك؟</h1><p class="lead">اختر خدمة واحدة للبدء. لا تتطلب هذه المرحلة أي مستندات شخصية.</p>
        <div class="tiles">${cfg.services.map(s => `<button type="button" class="tile photo" data-tile="${s.id}" aria-pressed="${st.service === s.id}"><span class="phw"><span class="ph" style="--img:url(${esc(s.img || '')})"></span></span><span class="ic" aria-hidden="true">${s.icon || '•'}</span><span class="tb"><b>${esc(s.label)}</b><small>${esc(s.desc || '')}</small></span></button>`).join('')}</div>${st.errors.service ? `<div class="err-msg" role="alert">${esc(st.errors.service)}</div>` : ''}`;
    }
    const rtlArrow = () => (fancy && window.I18N && I18N.dir() === 'ltr' ? '→' : '←');
    const fwdArrow = () => (fancy && window.I18N && I18N.dir() === 'ltr' ? '→' : '←');
    const backArrow = () => (fancy && window.I18N && I18N.dir() === 'ltr' ? '←' : '→');
    function svcHead() {
      const s = svc(); if (!fancy || !s) return '';
      const [c1, c2] = K.lineOf(s.id);
      return `<div class="svc-head" style="--lc:${c1};--lc2:${c2}"><span class="art" aria-hidden="true">${K.icon(s.id)}</span><div class="meta"><small>${esc(T('خدمتك'))}</small><b>${esc(T(s.label))}</b></div><button type="button" class="link" data-goto="1">${esc(T('تغيير'))}</button></div>`;
    }
    function stepNeeds() {
      const s = svc();
      return `<h1>${esc(s.icon || '')} ${esc(T(s.label))}</h1>
        ${s.notice ? `<div class="notice warn" role="note"><b>${esc(T('تنبيه:'))}</b> ${esc(T(s.notice))}${cfg.emergency_number ? ` <br>${esc(T('رقم الطوارئ الرسمي:'))} <b class="ltr">${esc(cfg.emergency_number)}</b>` : ''}</div>` : ''}
        <p class="lead">${esc(T('عبّئ ما تعرفه الآن.'))} ${esc(T('الحقول المعلَّمة بـ'))} <span class="req">*</span> ${esc(T('مطلوبة، وإن لم تعرف معلومة اختر «غير محدد حاليًا» وسنستكملها معك.'))}</p>
        ${errBanner()}<div class="fgrid">${step2Fields().map(fieldHtml).join('')}</div>`;
    }
    function stepContact() {
      return `<h1>${esc(T('بيانات التواصل'))}</h1><p class="lead">${esc(T('نستخدمها للتواصل معك بشأن طلبك فقط.'))}</p>${errBanner()}<div class="fgrid">${contactFields().map(fieldHtml).join('')}</div>`;
    }
    function reviewRows(fields, vals) {
      const c = ctx();
      return fields.filter(f => showIf(f, c)).map(f => {
        const v = vals[f.key]; let shown;
        if (v === UNK) shown = T('غير محدد حاليًا');
        else if (empty(v)) return '';
        else if (f.options) shown = Array.isArray(v) ? v.map(x => T((f.options.find(o => o.v === x) || {}).l || x)).join(L() === 'ar' ? '، ' : ', ') : T((f.options.find(o => o.v === v) || {}).l || v);
        else if (f.type === 'phone') shown = '+' + (st.common.phone_cc === '0' ? '' : st.common.phone_cc) + ' ' + nd(v);
        else shown = nd(v);
        return `<li class="${v === UNK ? 'miss' : ''}"><b>${esc(T(f.label))}</b><span>${f.type === 'phone' ? `<bdi dir="ltr">${esc(shown)}</bdi>` : esc(shown)}</span></li>`;
      }).join('');
    }
    function stepReview() {
      const miss = missingForReview();
      return `<h1>${esc(T('راجع طلبك قبل الإرسال'))}</h1>
        <div class="card" style="padding:14px 18px"><div class="sect-h"><h3 style="margin:6px 0">${esc(T('الخدمة وتفاصيل الاحتياج'))}</h3><button type="button" class="btn btn-ghost btn-sm" data-goto="2">${esc(T('تعديل'))}</button></div>
          <ul class="review"><li><b>${esc(T('الخدمة'))}</b><span>${esc(T(svc().label))}</span></li>${reviewRows(step2Fields(), { ...st.fields, ...st.common })}</ul></div>
        <div class="card" style="padding:14px 18px"><div class="sect-h"><h3 style="margin:6px 0">${esc(T('بيانات التواصل'))}</h3><button type="button" class="btn btn-ghost btn-sm" data-goto="3">${esc(T('تعديل'))}</button></div>
          <ul class="review">${reviewRows(step3Fields(), st.common)}</ul></div>
        ${miss.length ? `<div class="notice warn" role="note"><b>${esc(T('معلومات يُستحسن استكمالها:'))}</b> ${miss.map(m => esc(T(m))).join(L() === 'ar' ? '، ' : ', ')}. ${esc(T('يمكنك الإرسال الآن وسنتواصل معك لاستكمالها، أو'))} <a href="#" data-goto="2">${esc(T('أضفها الآن'))}</a>.</div>` : `<div class="notice ok">${esc(T('بياناتك مكتملة للمراجعة.'))}</div>`}
        ${st.netError ? `<div class="notice bad" role="alert"><b>${esc(T('لم يُحفظ طلبك.'))}</b> ${esc(T(st.netError))}<br>${esc(T('لا يوجد رقم استلام لهذا الطلب حتى يتم الحفظ بنجاح. بياناتك ما زالت محفوظة في هذه الشاشة — اضغط «إعادة المحاولة».'))}</div>` : ''}
        ${mode === 'staff' ? `<label class="chip" style="margin-top:8px"><input type="checkbox" data-test ${st.isTest ? 'checked' : ''} style="width:22px;height:22px"> طلب تجريبي / تدريب (لا يدخل التقارير)</label>` : ''}
        <p class="hint" style="margin-top:14px">🔒 ${esc(T(cfg.privacy_text))}</p>`;
    }
    function receiptHtml(r) {
      const lc = fancy ? K.lineOf(st.service) : null;
      return `<div class="receipt" id="receipt" ${lc ? `style="--lc:${lc[0]};--lc2:${lc[1]}"` : ''}>
        <div class="rt">${fancy ? '<img class="rlogo" src="/brand/logo-mark.png" alt="">' : ''}<b>${esc(T(r.event_name))}</b><p class="lead">${esc(T('شركة النقل العام الكويتية — بطاقة استلام طلب'))}</p><div class="ref" aria-label="${esc(T('رقم الطلب'))}">${esc(r.ref)}</div></div>
        ${fancy ? `<div class="rline" aria-hidden="true"><span>${esc(T('جناح KPTC'))}</span><span class="tr">${K.bus()}</span><span>${esc(T('فريق المتابعة'))}</span></div>` : ''}
        <div class="rb"><dl><dt>${esc(T('تاريخ الاستلام'))}</dt><dd>${esc(fmtDate(r.received_at))}</dd><dt>${esc(T('نوع الخدمة'))}</dt><dd>${esc(T(r.service))}</dd><dt>${esc(T('الاسم'))}</dt><dd>${esc(r.customer)}</dd><dt>${esc(T('الهاتف'))}</dt><dd><bdi dir="ltr">${esc(r.phone_masked)}</bdi></dd>
        ${r.summary.map(x => `<dt>${esc(T(x.label))}</dt><dd>${esc(trVal(x.value))}</dd>`).join('')}</dl>
        ${r.incomplete ? `<div class="notice warn" style="margin-top:12px">${esc(T('بعض المعلومات غير مكتملة، وسنتواصل معك لاستكمالها.'))}</div>` : ''}
        <h3>${esc(T('الخطوة التالية'))}</h3><p style="margin:0">${esc(trNext(r.next_step))}</p>
        ${r.channel_text || r.channel_url ? `<h3>${esc(T('قناة المتابعة الرسمية'))}</h3><p style="margin:0">${esc(r.channel_text)} ${r.channel_url ? `<bdi dir="ltr">${esc(r.channel_url)}</bdi>` : ''}</p>` : ''}
        ${r.emergency_number ? `<div class="notice warn">${esc(T('هذا النموذج ليس للحالات الطارئة. رقم الطوارئ الرسمي:'))} <b class="ltr">${esc(r.emergency_number)}</b></div>` : ''}</div>
        <div class="tear"></div><div class="rf"><div class="conf">${L() === 'ar' ? esc(r.confirmation) : `${esc(T(CONFIRM, { ref: r.ref }))}<div class="conf-ar" lang="ar" dir="rtl">${esc(r.confirmation)}</div>`}</div><div class="barcode" aria-hidden="true"></div></div></div>`;
    }
    function screenReceipt() {
      if (fancy) return `<div class="vwrap narrow success-wrap"><div class="drive no-print" aria-hidden="true">${K.bus()}</div><div class="okbar no-print" role="status"><span class="okmark"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><div><b>${esc(T('تم حفظ طلبك بنجاح'))}</b> — ${esc(T('احتفظ برقم الطلب أدناه.'))}</div></div>${receiptHtml(st.receipt)}${receiptActions()}</div>`;
      return `<div class="drive no-print" aria-hidden="true">${BUS('')}</div><div class="notice ok no-print" role="status"><span class="okmark">✓</span><b>تم حفظ طلبك بنجاح</b> — احتفظ برقم الطلب أدناه.</div>${receiptHtml(st.receipt)}
        ${receiptActions()}`;
    }
    function receiptActions() {
      return `<div class="actions no-print"><button class="btn btn-primary" data-print>🖨 ${esc(T('طباعة البطاقة'))}</button><button class="btn btn-ghost" data-png>⬇ ${esc(T('تنزيل كصورة'))}</button>
        <span class="grow"></span>${mode === 'staff' ? '<button class="btn btn-sign" data-new>＋ طلب جديد</button>' + (opts.openUrl ? `<a class="btn btn-ghost" href="${opts.openUrl(st.receipt)}">فتح الطلب</a>` : '') : (mode === 'kiosk' ? `<button class="btn btn-sign" data-new>${esc(T('بدء طلب جديد'))}</button>` : `<button class="btn btn-sign" data-new>${esc(T('تقديم طلب آخر'))}</button>`)}</div>`;
    }
    function screenWelcome() {
      if (fancy) return band('big');
      return `<div class="welcome">${hero(true)}<div class="cta"><button class="btn btn-primary big" data-start>ابدأ طلبًا جديدًا ←</button><p class="hint" style="margin-top:14px">أي طلب أو استفسار — سجّله هنا وسيصل مباشرة إلى فريقنا.</p></div></div>`;
    }
    function screenEdit() {
      return `${errBanner()}<h3>الخدمة: ${esc(svc().label)}</h3>${[...partyList(), ...needFields()].map(fieldHtml).join('')}<h3>بيانات التواصل</h3>${contactFields().map(fieldHtml).join('')}
        <div class="actions"><button class="btn btn-primary" data-save>${st.submitting ? '<span class="spinner"></span>' : ''} حفظ التعديلات</button><button class="btn btn-ghost" data-cancel>إلغاء</button></div>`;
    }

    function actions() {
      const back = st.step > 1 ? `<button type="button" class="btn btn-ghost" data-back>${backArrow()} ${esc(T('السابق'))}</button>` : '';
      if (st.step === 1) return '';
      if (st.step === 4) return `<div class="actions">${back}<span class="grow"></span><button type="button" class="btn btn-sign" data-submit ${st.submitting ? 'disabled' : ''}>${st.submitting ? `<span class="spinner" style="border-color:rgba(0,0,0,.25);border-top-color:#14173f"></span> ${esc(T('جارٍ الحفظ…'))}` : (st.netError ? `↻ ${esc(T('إعادة المحاولة'))}` : esc(T('إرسال الطلب')))}</button></div>`;
      return `<div class="actions">${back}<span class="grow"></span><button type="button" class="btn btn-primary" data-next>${esc(T('التالي'))} ${fwdArrow()}</button></div>`;
    }

    // شريط الإجراءات: «السابق» لا يُفعَّل إلا عند وجود أخطاء، والتقدّم تلقائي عند اكتمال الخطوة
    function dock() {
      const rev = st.step === 4, err = hasErrors();
      const back = `<button type="button" class="btn btn-ghost dk-back" data-back ${err ? '' : 'disabled'}>${backArrow()} ${esc(T('السابق'))}</button>`;
      if (rev) return `<div class="dock rev">${back}<span class="grow"></span><button type="button" class="btn btn-sign" data-submit ${st.submitting ? 'disabled' : ''}>${st.submitting ? `<span class="spinner"></span> ${esc(T('جارٍ الحفظ…'))}` : (st.netError ? `↻ ${esc(T('إعادة المحاولة'))}` : esc(T('إرسال الطلب')))}</button></div>`;
      return `<div class="dock" data-state="wait"><div class="dk-bar"><i></i></div><div class="dk-msg" aria-live="polite"><span class="dk-wait">${esc(T('أكمل الحقول المطلوبة'))} <b class="dk-n">0</b></span><span class="dk-ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${esc(T('اكتملت البيانات — ننتقل تلقائيًا'))}</span></div><button type="button" class="btn btn-sign btn-sm dk-now" data-now>${esc(T('متابعة الآن'))} ${fwdArrow()}</button>${back}</div>`;
    }
    function render(focusSel) {
      const y = window.scrollY, anim = st.anim || '', shake = !!st.shakeNow; st.anim = ''; st.shakeNow = false;
      let html;
      if (st.screen === 'welcome') html = screenWelcome();
      else if (st.screen === 'receipt') html = screenReceipt();
      else if (st.screen === 'edit') html = screenEdit();
      else if (fancy) {
        fi = 0;
        const body = st.step === 1 ? stepService() : st.step === 2 ? stepNeeds() : st.step === 3 ? stepContact() : stepReview();
        html = band(st.step === 1 ? 'full' : 'mini') + `<div class="shell"><section class="deck">${stepper()}<div class="stage"><div class="stepbox ${anim}">${st.step > 1 ? svcHead() : ''}${body}</div></div>${st.step > 1 ? dock() : ''}</section></div>`;
      }
      else html = (st.step === 1 && (mode === 'public' || mode === 'kiosk') ? hero(false) : '') + stepper() + `<div class="card">${st.step === 1 ? stepService() : st.step === 2 ? stepNeeds() : st.step === 3 ? stepContact() : stepReview()}</div>` + actions();
      const hp = mode === 'public' || mode === 'kiosk' ? `<div class="hp" aria-hidden="true"><label>${esc(T('الموقع'))}<input type="text" name="website" tabindex="-1" autocomplete="off" data-hp></label></div>` : '';
      root.innerHTML = html + hp;
      root.classList.toggle('shake', shake);
      if (fancy) { startWords(); afterRender(); }
      window.scrollTo(0, y);
      if (focusSel) { const el = root.querySelector(focusSel); if (el) el.focus({ preventScroll: false }); }
    }
    // كلمات متبدّلة في الشاشة الرئيسية (تجذب الانتباه على الجهاز اللوحي)
    function startWords() {
      clearInterval(wordsTimer); const el = root.querySelector('#hw'); if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const list = cfg.services.map(s => T(SHORT[s.id] || s.label)); let i = 0;
      wordsTimer = setInterval(() => { if (!document.body.contains(el)) return clearInterval(wordsTimer); el.classList.add('out'); setTimeout(() => { i = (i + 1) % list.length; el.textContent = list[i]; el.classList.remove('out'); }, 350); }, 2400);
    }
    // ماسات ملوّنة تتساقط عند نجاح الحفظ
    function celebrate() {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const colors = ['#ffcb05', '#2e6fd8', '#ffffff', '#6c47d8', '#17a37b', '#f0901f'], w = innerWidth;
      for (let i = 0; i < 46; i++) {
        const d = document.createElement('span'); d.className = 'cf'; d.style.background = colors[i % colors.length]; d.style.left = (w / 2 + (Math.random() - .5) * Math.min(w, 420)) + 'px'; d.style.top = '120px';
        const s = 0.7 + Math.random() * 1.1; d.style.width = d.style.height = (12 * s) + 'px'; document.body.appendChild(d);
        const dx = (Math.random() - .5) * Math.min(w * 1.1, 900), dy = 260 + Math.random() * 520, rot = (Math.random() - .5) * 900;
        d.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx * .6}px,${-90 - Math.random() * 120}px) rotate(${rot * .4}deg)`, opacity: 1, offset: .25 }, { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg)`, opacity: 0 }], { duration: 1700 + Math.random() * 1200, easing: 'cubic-bezier(.2,.7,.3,1)', delay: Math.random() * 250 }).onfinish = () => d.remove();
      }
    }
    function toTop() { window.scrollTo({ top: 0, behavior: 'smooth' }); }

    // ---------- الإجراءات ----------
    function setVal(scope, key, value) {
      (scope === 'c' ? st.common : st.fields)[key] = value; st.dirty = true; delete st.errors[scope + '.' + key]; st.netError = null; st.idem = null;
    }
    let leaving = false, autoT = null, autoMs = 1500, idleT = null;
    function go(step) {
      if (leaving) return;
      const dir = step > st.step ? 'fwd' : (step < st.step ? 'back' : '');
      const apply = () => { leaving = false; clearTimeout(autoT); autoT = null; clearTimeout(idleT); st.pPrev = fancy && dir ? (st.step - 1) / 3 : null; st.anim = dir; st.step = step; st.showErr = false; render(); toTop(); };
      const box = fancy && dir && st.screen === 'form' && !matchMedia('(prefers-reduced-motion: reduce)').matches ? root.querySelector('.stepbox') : null;
      if (!box) return apply();
      leaving = true; clearTimeout(autoT); autoT = null; box.classList.add('leaving', 'to-' + dir); setTimeout(apply, 270); // خروج هادئ للبطاقة ثم دخول الخطوة التالية
    }
    function next() {
      if (st.step === 1) { if (!st.service) { st.errors = { service: 'اختر خدمة للمتابعة' }; return render(); } return go(2); }
      const errs = validate(st.step === 2 ? step2Fields() : step3Fields());
      st.errors = errs;
      if (Object.keys(errs).length) { st.shakeNow = true; render(); const first = root.querySelector('.invalid'); if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      go(st.step + 1);
    }
    // ---------- الانتقال التلقائي عند اكتمال بيانات الخطوة ----------
    const stepFields = () => (st.step === 2 ? step2Fields() : step3Fields());
    const allFields = () => [...partyList(), ...needFields(), ...contactFields()];
    const hasErrors = () => Object.keys(st.errors).length > 0 || !!st.netError;
    function setDock() {
      const d = root.querySelector('.dock'); if (!d) return;
      const back = d.querySelector('[data-back]'); if (back) back.disabled = !hasErrors();
      if (d.classList.contains('rev')) return;
      const n = Object.keys(validate(stepFields())).length, nEl = d.querySelector('.dk-n'); if (nEl) nEl.textContent = NUM(n);
      d.dataset.state = n > 0 ? 'wait' : (autoT ? 'auto' : 'ready'); d.style.setProperty('--auto-ms', autoMs + 'ms');
    }
    function autoCancel() { clearTimeout(autoT); autoT = null; setDock(); }
    function autoCheck(fast, force) {
      clearTimeout(autoT); autoT = null;
      if (!fancy || st.screen !== 'form' || (st.step !== 2 && st.step !== 3) || st.submitting || leaving) return setDock();
      const ae = document.activeElement, typing = !fast && !force && ae && root.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);
      if (!typing && Object.keys(validate(stepFields())).length === 0) { autoMs = fast ? 180 : 1500; autoT = setTimeout(() => { autoT = null; next(); }, autoMs); }
      setDock();
    }
    function paintErr(key, msg) {
      const fe = root.querySelector(`.field[data-fk="${key}"]`); if (!fe) return;
      fe.classList.toggle('invalid', !!msg); let m = fe.querySelector('.err-msg');
      if (!msg) { if (m) m.remove(); return; }
      if (!m) { m = document.createElement('div'); m.className = 'err-msg'; m.setAttribute('role', 'alert'); fe.appendChild(m); } m.textContent = msg;
    }
    function blurCheck(el) { // عند مغادرة الحقل: نُظهر الخطأ فقط إن كتب الزائر شيئًا غير صحيح (لا نُلحّ على الحقول الفارغة)
      const sc = el.dataset.s, k = el.dataset.k; if (!k || k === 'phone_cc') return;
      const f = allFields().find(x => x.scope === sc && x.key === k); if (!f) return;
      const key = sc + '.' + k, v = (sc === 'c' ? st.common : st.fields)[k], e = empty(v) ? '' : fieldError(f);
      if (e) st.errors[key] = e; else delete st.errors[key];
      paintErr(key, e);
    }
    function afterRender() {
      const trip = root.querySelector('.trip');
      if (trip && st.pPrev != null) { const to = trip.dataset.to, cur = trip.querySelector('li.cur'); if (cur && st.pPrev < +to) cur.classList.add('arrive'); void trip.offsetWidth; requestAnimationFrame(() => trip.style.setProperty('--p', to)); st.pPrev = null; }
      setDock();
    }
    function payload() {
      const f = {}; const c = ctx();
      for (const fd of needFields()) if (showIf(fd, c) && !empty(st.fields[fd.key])) f[fd.key] = st.fields[fd.key];
      const body = { service: st.service, ...st.common, fields: f, is_test: st.isTest };
      body.phone = nd(body.phone); body.phone_cc = st.common.phone_cc;
      if (st.common.pref_time === UNK) delete body.pref_time;
      if (mode !== 'staff') { body.source = opts.source || 'web'; if (opts.tag) body.tag = opts.tag; if (opts.rep) body.rep = opts.rep; if (mode === 'kiosk') body.tag = devId; const hp = root.querySelector('[data-hp]'); body.website = hp ? hp.value : ''; }
      return body;
    }
    async function submit() {
      if (st.submitting) return;
      // تحقق شامل قبل الإرسال
      const errs = { ...validate(step2Fields()), ...validate(step3Fields()) };
      if (Object.keys(errs).length) { st.errors = errs; const bad2 = Object.keys(errs).some(k => step2Fields().some(f => f.scope + '.' + f.key === k)); return go(bad2 ? 2 : 3); }
      st.submitting = true; st.netError = null; if (!st.idem) st.idem = uuid(); render();
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 25000);
      try {
        const res = await fetch(opts.url, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'talabak', 'Idempotency-Key': st.idem }, body: JSON.stringify(payload()), credentials: 'same-origin' });
        let data = {}; try { data = await res.json(); } catch { /* */ }
        if (res.ok && data.receipt && data.receipt.ref) {
          st.receipt = data.receipt; st.receiptId = data.id; st.screen = 'receipt'; st.submitting = false;
          st.fields = {}; st.common = { phone_cc: '965' }; st.errors = {}; // لا نبقي بيانات العميل في الذاكرة بعد النجاح
          if (opts.onDone) opts.onDone(data); render(); toTop(); if (fancy) celebrate(); return;
        }
        st.submitting = false;
        if (res.status === 422 && data.fields) {
          st.errors = {}; for (const [k, m] of Object.entries(data.fields)) st.errors[k.startsWith('f.') ? 'f.' + k.slice(2) : (k === 'service' ? 'service' : 'c.' + k)] = m;
          const bad2 = Object.keys(st.errors).some(k => k.startsWith('f.') || k === 'c.party_type');
          return go(bad2 ? 2 : 3);
        }
        if (res.status === 401) st.netError = 'انتهت جلسة الدخول. سجّل الدخول من جديد ثم أعد المحاولة.';
        else st.netError = data.error || 'تعذّر الحفظ بسبب خطأ في الخادم.';
      } catch (e) {
        st.submitting = false;
        st.netError = e.name === 'AbortError' ? 'انتهت مهلة الاتصال.' : 'لا يوجد اتصال بالإنترنت أو تعذّر الوصول إلى الخادم.';
      } finally { clearTimeout(to); }
      render('[data-submit]'); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }
    async function saveEdit() {
      const errs = validate([...partyList(), ...needFields(), ...contactFields()]);
      st.errors = errs; if (Object.keys(errs).length) { render(); const f = root.querySelector('.invalid'); if (f) f.scrollIntoView({ block: 'center' }); return; }
      st.submitting = true; render();
      const f = {}; const c = ctx(); for (const fd of needFields()) if (showIf(fd, c)) f[fd.key] = empty(st.fields[fd.key]) ? '' : st.fields[fd.key];
      const common = { ...st.common }; common.phone = nd(common.phone);
      try { const r = await opts.onSave({ common, fields: f }); st.submitting = false; if (r && r.errors) { st.errors = {}; for (const [k, m] of Object.entries(r.errors)) st.errors[k.startsWith('f.') ? k : 'c.' + k] = m; render(); } }
      catch (e) { st.submitting = false; st.errors = {}; render(); if (opts.onError) opts.onError(e); }
    }

    // ---------- PNG لبطاقة الاستلام ----------
    function wrap(ctx2, text, maxW) {
      const words = String(text).split(/\s+/), lines = []; let line = '';
      for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx2.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
      if (line) lines.push(line); return lines;
    }
    function loadImg(src) { return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
    async function downloadPng() {
      const r = st.receipt, W = 1000, M = 50, rtl = L() === 'ar' || L() === 'ur', al = rtl ? 'right' : 'left', X0 = rtl ? W - M : M, XV = rtl ? W - M - 270 : M + 270;
      const font = '"Segoe UI","SF Arabic","Geeza Pro","Noto Sans Arabic","Noto Sans Devanagari","Noto Sans Bengali",Tahoma,sans-serif';
      const logo = await loadImg('/brand/logo.png');
      const c = document.createElement('canvas'); c.width = W; c.height = 3000; const g = c.getContext('2d'); g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = al;
      const conf = L() === 'ar' ? r.confirmation : T(CONFIRM, { ref: r.ref });
      const rows = [{ gap: 110 }, { t: T(r.event_name), s: 34, b: 1, col: '#14173f' }, { t: T('شركة النقل العام الكويتية — بطاقة استلام طلب'), s: 24, col: '#5f5e78' }, { gap: 10 }, { ref: r.ref }, { gap: 6 },
        { kv: [T('تاريخ الاستلام'), fmtDate(r.received_at)] }, { kv: [T('نوع الخدمة'), T(r.service)] }, { kv: [T('الاسم'), r.customer] }, ...r.summary.map(x => ({ kv: [T(x.label), trVal(x.value)] })), { gap: 14 },
        { t: T('الخطوة التالية'), s: 26, b: 1, col: '#35378f' }, { t: trNext(r.next_step), s: 24 }, ...(r.channel_text ? [{ t: T('قناة المتابعة الرسمية') + ': ' + r.channel_text + ' ' + (r.channel_url || ''), s: 24 }] : []), { gap: 14 }, { box: conf }];
      let y = 40; const draw = [];
      for (const row of rows) {
        if (row.gap) { y += row.gap; continue; }
        if (row.ref) { draw.push({ type: 'ref', y, text: row.ref }); y += 100; continue; }
        if (row.kv) { g.font = `24px ${font}`; const stack = g.measureText(row.kv[0]).width > 245; const ls = wrap(g, row.kv[1], stack ? W - 2 * M : W - 2 * M - 270); draw.push({ type: 'kv', y, k: row.kv[0], ls, stack }); y += 38 * ls.length + 8 + (stack ? 38 : 0); continue; }
        if (row.box) { g.font = `24px ${font}`; const ls = wrap(g, row.box, W - 2 * M - 40); draw.push({ type: 'box', y, ls }); y += 38 * ls.length + 40; continue; }
        g.font = `${row.b ? 'bold ' : ''}${row.s}px ${font}`; const ls = wrap(g, row.t, W - 2 * M); draw.push({ type: 't', y, ls, row }); y += (row.s + 14) * ls.length;
      }
      const H = y + 40; c.height = H; const g2 = c.getContext('2d'); g2.direction = rtl ? 'rtl' : 'ltr'; g2.textAlign = al; g2.textBaseline = 'top';
      g2.fillStyle = '#fff'; g2.fillRect(0, 0, W, H); g2.fillStyle = '#ffcb05'; g2.fillRect(0, 0, W, 14); g2.strokeStyle = '#35378f'; g2.lineWidth = 4; g2.strokeRect(2, 2, W - 4, H - 4);
      if (logo) { const lh = 84, lw = logo.width / logo.height * lh; g2.drawImage(logo, rtl ? W - M - lw : M, 34, lw, lh); }
      for (const d of draw) {
        if (d.type === 'ref') { g2.fillStyle = '#f3f2ec'; g2.fillRect(M, d.y, W - 2 * M, 84); g2.fillStyle = '#35378f'; g2.font = `bold 46px ${font}`; g2.textAlign = 'center'; g2.fillText(d.text, W / 2, d.y + 18); g2.textAlign = al; }
        else if (d.type === 'kv') { g2.font = `24px ${font}`; g2.fillStyle = '#5f5e78'; g2.fillText(d.k, X0, d.y); g2.fillStyle = '#14173f'; g2.font = `bold 24px ${font}`; d.ls.forEach((l, i) => g2.fillText(l, d.stack ? X0 : XV, d.y + (d.stack ? 38 : 0) + i * 38)); }
        else if (d.type === 'box') { g2.fillStyle = '#e4f4ec'; g2.fillRect(M, d.y, W - 2 * M, d.ls.length * 38 + 28); g2.fillStyle = '#14173f'; g2.font = `24px ${font}`; d.ls.forEach((l, i) => g2.fillText(l, rtl ? W - M - 20 : M + 20, d.y + 14 + i * 38)); }
        else { g2.font = `${d.row.b ? 'bold ' : ''}${d.row.s}px ${font}`; g2.fillStyle = d.row.col || '#14173f'; d.ls.forEach((l, i) => g2.fillText(l, X0, d.y + i * (d.row.s + 14))); }
      }
      c.toBlob(b => { const url = URL.createObjectURL(b); const a = document.createElement('a'); a.href = url; a.download = `${r.ref}.png`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000); }, 'image/png');
    }

    // ---------- وضع الجهاز اللوحي المشترك ----------
    function wipe() { clearTimeout(autoT); autoT = null; clearTimeout(idleT); clearTimeout(idleTimer); clearTimeout(warnTimer); clearInterval(countTimer); const m = document.getElementById('idle-modal'); if (m) m.remove(); st = fresh(); if (mode === 'kiosk' && fancy && window.I18N && I18N.lang() !== 'ar') { I18N.set('ar', { persist: false }); return; } render(); window.scrollTo(0, 0); }
    function armIdle() {
      if (mode !== 'kiosk' || st.screen === 'welcome') return;
      clearTimeout(idleTimer); clearTimeout(warnTimer);
      const idle = (cfg.kiosk.idle || 120) * 1000, warn = Math.min((cfg.kiosk.warn || 30) * 1000, idle - 5000);
      warnTimer = setTimeout(() => {
        if (st.screen === 'receipt' || !st.dirty && st.step === 1) return wipeSoon(warn);
        showWarn(warn);
      }, idle - warn);
      idleTimer = setTimeout(wipe, idle);
    }
    function wipeSoon() { /* على شاشة الاستلام أو قبل الكتابة: مسح صامت عند انتهاء المهلة */ }
    function showWarn(ms) {
      if (document.getElementById('idle-modal')) return;
      const m = document.createElement('div'); m.id = 'idle-modal'; m.className = 'modal-bg';
      let left = Math.ceil(ms / 1000);
      m.innerHTML = `<div class="modal" role="alertdialog" aria-live="assertive"><h2>${esc(T('هل ما زلت تكتب؟'))}</h2><p>${esc(T('لحماية بياناتك، سيتم مسح هذه الشاشة خلال')).replace(/\s*$/,'')} <b id="idle-left">${left}</b> ${esc(T('ثانية'))}</p><div class="actions"><button class="btn btn-primary grow" id="idle-stay">${esc(T('نعم، أكمل طلبي'))}</button><button class="btn btn-ghost" id="idle-clear">${esc(T('مسح وبدء من جديد'))}</button></div></div>`;
      document.body.appendChild(m);
      countTimer = setInterval(() => { left--; const e = document.getElementById('idle-left'); if (e) e.textContent = String(Math.max(0, left)); }, 1000);
      m.querySelector('#idle-stay').onclick = () => { clearInterval(countTimer); m.remove(); armIdle(); };
      m.querySelector('#idle-clear').onclick = wipe;
      m.querySelector('#idle-stay').focus();
    }
    // ---------- التحكم عن بعد: نبض كل ٥ ثوانٍ، أوامر (مسح/تحديث/إيقاف/لافتة) ----------
    const devId = (function () { try { let d = localStorage.getItem('kiosk_dev'); if (!d) { d = 'k' + uuid().slice(0, 14); localStorage.setItem('kiosk_dev', d); } return d; } catch { return 'k' + uuid().slice(0, 14); } })();
    function setBanner(t) { let b = document.getElementById('kbanner'); if (!t) { if (b) b.remove(); return; } if (!b) { b = document.createElement('div'); b.id = 'kbanner'; b.className = 'kbanner'; b.setAttribute('role', 'status'); document.body.prepend(b); } if (b.textContent !== t) b.textContent = t; }
    function setPaused(on, msg) {
      let o = document.getElementById('kpaused');
      if (!on) { if (o) o.remove(); return; }
      if (!o) { wipe(); o = document.createElement('div'); o.id = 'kpaused'; o.className = 'paused'; o.setAttribute('role', 'alert'); document.body.appendChild(o); }
      const html = `<div><div class="ic" aria-hidden="true">🚧</div><h1>الجهاز متوقف مؤقتًا</h1><p style="font-size:20px">${esc(msg || '')}</p></div>`;
      if (o.innerHTML !== html) o.innerHTML = html;
    }
    async function ping() {
      try {
        const r = await fetch('/api/public/kiosk/ping', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'talabak' }, body: JSON.stringify({ device: devId, screen: st.screen }), cache: 'no-store' });
        if (!r.ok) return; const d = await r.json();
        if ((d.commands || []).includes('reload')) return location.reload();
        if ((d.commands || []).includes('reset')) wipe();
        setBanner(d.banner); setPaused(d.paused, d.pause_msg);
      } catch { /* بلا اتصال: يستمر الجهاز بعمله ويعيد المحاولة */ }
    }
    if (mode === 'kiosk') { ping(); setInterval(ping, 5000); }
    if (mode === 'kiosk') {
      const bump = () => { if (document.getElementById('idle-modal')) return; armIdle(); };
      ['pointerdown', 'keydown', 'input', 'scroll'].forEach(ev => window.addEventListener(ev, bump, { passive: true }));
      window.addEventListener('pagehide', () => { st = fresh(); });
    }

    // ---------- الأحداث ----------
    root.addEventListener('click', e => {
      const t = e.target.closest('button, a[data-goto], [data-tile]'); if (!t || !root.contains(t)) return;
      if (t.hasAttribute('data-scroll')) { const pk = root.querySelector('.picker'); if (pk) pk.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (t.dataset.tile) {
        if (st.service !== t.dataset.tile) { st.service = t.dataset.tile; st.fields = {}; st.errors = {}; st.dirty = true; } st.idem = null;
        if (fancy && !matchMedia('(prefers-reduced-motion: reduce)').matches) { if (t.classList.contains('picked')) return; t.classList.add('picked'); return void setTimeout(() => go(2), 300); }
        return go(2);
      }
      if (t.dataset.radio) { setVal(t.dataset.s, t.dataset.k, t.dataset.v); render(); return autoCheck(); }
      if (t.dataset.multi) { const cur = st.fields[t.dataset.k] || []; const v = t.dataset.v; setVal('f', t.dataset.k, cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v]); render(); return autoCheck(); }
      if (t.dataset.unk) { const sc = t.dataset.s, k = t.dataset.k; const on = (sc === 'c' ? st.common : st.fields)[k] === UNK; setVal(sc, k, on ? '' : UNK); render(); return autoCheck(); }
      if (t.hasAttribute('data-now')) { clearTimeout(autoT); autoT = null; return next(); }
      if (t.hasAttribute('data-next')) return next();
      if (t.hasAttribute('data-back')) return go(st.step - 1);
      if (t.dataset.goto) { e.preventDefault(); return go(+t.dataset.goto); }
      if (t.hasAttribute('data-submit')) return submit();
      if (t.hasAttribute('data-save')) return saveEdit();
      if (t.hasAttribute('data-cancel')) return opts.onCancel && opts.onCancel();
      if (t.hasAttribute('data-print')) return window.print();
      if (t.hasAttribute('data-png')) return downloadPng();
      if (t.hasAttribute('data-start')) { st.screen = 'form'; render(); armIdle(); return; }
      if (t.hasAttribute('data-new')) { const wasKiosk = mode === 'kiosk'; st = fresh(); if (wasKiosk) { st.screen = 'welcome'; clearTimeout(idleTimer); clearTimeout(warnTimer); } render(); toTop(); }
    });
    root.addEventListener('pointermove', e => { // بقعة ضوء تتبع الفأرة على بطاقات الخدمات (لا تعمل باللمس)
      if (!fancy || e.pointerType === 'touch') return; const t = e.target.closest && e.target.closest('.tile2'); if (!t) return;
      const r = t.getBoundingClientRect(); t.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); t.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
    root.addEventListener('input', e => {
      const el = e.target; if (el.dataset.hp !== undefined || el.hasAttribute('data-test')) { if (el.hasAttribute('data-test')) st.isTest = el.checked; return; }
      if (!el.dataset.k) return;
      setVal(el.dataset.s, el.dataset.k, el.value);
      const wrapEl = el.closest('.field'); if (wrapEl) { wrapEl.classList.remove('invalid'); const m = wrapEl.querySelector('.err-msg'); if (m) m.remove(); }
      if (fancy) { clearTimeout(idleT); autoCancel(); idleT = setTimeout(() => autoCheck(false, true), 1800); } // كتابة متوقفة ٢ ثانية والخطوة مكتملة ← عدّ تنازلي ثم انتقال
    });
    root.addEventListener('focusin', e => { if (fancy && e.target.dataset && e.target.dataset.k !== undefined) { clearTimeout(idleT); autoCancel(); } });
    root.addEventListener('keydown', e => { // Enter: الحقل التالي، وعند آخر حقل نُكمل فورًا إن كانت الخطوة مكتملة
      if (!fancy || e.key !== 'Enter' || e.isComposing) return; const el = e.target; if (!(el.matches && el.matches('input[data-k]'))) return; e.preventDefault();
      const list = [...root.querySelectorAll('.stepbox [data-k]')].filter(x => !x.disabled && x.offsetParent && x.matches('input,select,textarea')), i = list.indexOf(el);
      if (i >= 0 && i < list.length - 1) list[i + 1].focus(); else { el.blur(); setTimeout(() => autoCheck(true), 10); }
    });
    root.addEventListener('change', e => {
      const el = e.target;
      if (el.hasAttribute('data-test')) { st.isTest = el.checked; return; }
      if (el.tagName === 'SELECT' && el.dataset.k) { setVal(el.dataset.s, el.dataset.k, el.value); render(); autoCheck(); }
    });
    root.addEventListener('focusout', e => { const el = e.target; if (el.dataset && el.dataset.num !== undefined) { const v = nd(el.value); if (v !== el.value) { el.value = v; setVal(el.dataset.s, el.dataset.k, v); } }
      if (fancy && el.dataset && el.dataset.k !== undefined && el.tagName !== 'SELECT') setTimeout(() => { blurCheck(el); autoCheck(); }, 0); });

    render();
    return { reset: wipe, state: () => st, refresh: () => render() };
  }

  window.KForm = { mount, esc, nd, fmtDate };
})();
