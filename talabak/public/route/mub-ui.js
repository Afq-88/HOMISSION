/* عناصر واجهة مشتركة بين النماذج: الحقائق، التنبيهات، النسبة إلى المصدر، المفتاح. */
(function () {
  'use strict';
  const M = window.MUB, S = window.MUB_SERVICE, h = M.html, esc = M.esc;
  M.factsEl = function (ctx, cls, only) {
    const ul = h('ul', 'mub-facts ' + (cls || ''), '');
    M.FACTS().filter(f => !only || only.includes(f.k)).forEach(f => h('li', 'f-' + f.k, `<span aria-hidden="true">${f.ic}</span><span>${esc(f.t)}${f.note ? ` <small>— ${esc(f.note)}</small>` : ''}</span>`, ul));
    return ul;
  };
  // سطر تنبيهات: وصف المسار المستنتج + النسبة إلى OSM (إجباري في كل نموذج)
  M.notesEl = function (ctx, cls, opts) {
    const c = S.caveats, o = opts || {}, d = h('div', 'mub-note ' + (cls || ''), '');
    d.innerHTML = `<p><b>${esc(M.T('تنبيه:'))}</b> ${esc(M.T(c.route))} ${esc(M.T(c.stops))} ${esc(M.T(c.name))}</p>` +
      (o.short ? '' : `<p>${esc(M.T(c.preview))} ${esc(M.T(c.info))} ${esc(M.T(c.landmarks))}</p>`) +
      `<p><a href="${esc(S.osm.url)}" target="_blank" rel="noopener noreferrer">${esc(M.T(S.osm.text))}</a></p>`;
    return d;
  };
  M.liveEl = function () { const d = h('div', 'mub-live', ''); d.setAttribute('data-mub-live', ''); d.setAttribute('aria-live', 'polite'); return d; };
  // مفتاح الاتجاهين: سهم ونمط خط ولون معًا (لا اعتماد على اللون وحده)
  M.legendEl = function (cls, c) {
    const d = h('div', 'mub-legend ' + (cls || ''), '');
    d.innerHTML = `<span><svg viewBox="0 0 44 14"><path d="M2 7H36" stroke="${c.out}" stroke-width="${c.ow || 4}" stroke-linecap="round" fill="none"/><path d="M30 2l9 5-9 5" stroke="${c.out}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>${esc(M.T('الذهاب إلى المهرجان'))}</span>` +
      `<span><svg viewBox="0 0 44 14"><path d="M42 7H12" stroke="${c.back}" stroke-width="${c.bw || 3}" stroke-dasharray="7 5" stroke-linecap="round" fill="none"/><path d="M16 3l-8 4 8 4" stroke="${c.back}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>${esc(M.T('العودة إلى مجمع الوزارات'))}</span>`;
    return d;
  };
  M.mapName = (ctx) => `${M.T(S.title)} — ${M.T('من «{a}» إلى «{b}»', { a: M.T(S.boarding), b: M.T(S.destination) })}`;
})();
(function () {
  const M = window.MUB, S = window.MUB_SERVICE;
  M.captionText = function (ctx, L) {
    const T = M.T, m = ctx.state.mode, base = m === 'both' ? T('الرحلة كاملة: ذهاب ثم عودة') : M.DIRS[m] + (m === 'out' ? ' — ' + T('من {a} إلى {b}', { a: T(S.boarding), b: T(S.destination) }) : ' — ' + T('إلى مجمع الوزارات'));
    if (!L) return base + ' · ' + T('اضغط «تتبّع الرحلة» لمعاينة توضيحية');
    const r = M.runAt(L.dir, L.d), nm = r && M.streetName(r); return `${M.DIRS[L.dir]} · ${nm ? T('على {s}', { s: nm }) : T('في الطريق')} · ${M.pct(Math.round(L.d / ctx.LEN[L.dir] * 100))} (${T('معاينة توضيحية')})`;
  };
  // يربط عنصر نص بالحالة
  M.bindCaption = function (ctx, node) { const f = L => { node.textContent = M.captionText(ctx, L); }; ctx.on('mode', () => f(null)).on('progress', f); f(null); };
})();

// ---------- راية محطة الباص (كما في الرايات الفعلية: لافتة زرقاء عمودية بنص أصفر) ----------
(function () {
  const M = window.MUB;
  // x,y = موضع المحطة على الشارع (قاعدة السارية). scale لتكبير/تصغير الراية.
  M.flagG = function (x, y, sc, uid) {
    sc = sc || 1; const W = 40, Hh = 66, P = 8; // لافتة 40×66 فوق ساريّة 14
    return `<g class="mub-flag" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc})"><ellipse cx="0" cy="1" rx="8" ry="3" fill="#000" opacity=".35"/>
      <rect x="-1.4" y="${-(Hh + 16)}" width="2.8" height="${Hh + 16}" rx="1.4" fill="#e9edf5" stroke="#8a96ad" stroke-width=".6"/><circle cx="0" cy="${-(Hh + 17)}" r="3.2" fill="#ffcb05" stroke="#9a7a00" stroke-width=".6"/>
      <g class="mub-sway" style="transform-origin:2px ${-(Hh + 10)}px"><path d="M2 ${-(Hh + 12)}H${W + 2}V${-18}Q${W - 6} ${-13} ${W / 2 + 2} ${-17}T2 ${-16}Z" fill="#1f45a8" stroke="#0e2a74" stroke-width="1"/>
        <path d="M2 ${-(Hh + 12)}H${W + 2}V${-(Hh + 4)}H2Z" fill="#0e2a74" opacity=".45"/>
        <g transform="translate(${W / 2 + 2} ${-(Hh - 4)})"><path d="M0 7C-5 2 -4.6 -4.6 0 -4.6S4.6 2 0 7Z" fill="#fff"/><circle cy="-.6" r="1.6" fill="#1f45a8"/></g>
        <text x="${W / 2 + 2}" y="${-(Hh - 26)}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffcb05" font-family="'Reem Kufi','IBM Plex Sans Arabic',sans-serif">${M.esc(M.T('محطة'))}</text>
        <text x="${W / 2 + 2}" y="${-(Hh - 41)}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffcb05" font-family="'Reem Kufi','IBM Plex Sans Arabic',sans-serif">${M.esc(M.T('المهرجان'))}</text>
        <path d="M8 ${-26}H${W - 4}" stroke="#ffcb05" stroke-width="1.2" opacity=".7"/></g></g>`;
  };
  // بطاقة توضيحية: مشهد صغير لشارع ورصيف وراية وحافلة، مع علامة «لا للمواقف الداخلية»
  M.stopCard = function (ctx, cls) {
    const S = window.MUB_SERVICE, d = M.html('div', 'mub-stopcard ' + (cls || ''), '');
    d.innerHTML = `<svg viewBox="0 0 220 96" role="img" aria-label="${M.esc(M.T('محطة وقوف الباص على الشارع وليست داخل المواقف'))}" class="sc-art">
      <rect width="220" height="96" rx="14" fill="#0b2233"/>
      <g class="sc-lot"><rect x="124" y="10" width="86" height="40" rx="6" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.28)" stroke-dasharray="4 4"/><text x="167" y="37" text-anchor="middle" font-size="24" font-weight="800" fill="rgba(255,255,255,.55)" font-family="'IBM Plex Sans Arabic',sans-serif">P</text><path d="M128 12L206 48" stroke="#ff5c5c" stroke-width="3.6" stroke-linecap="round"/><circle cx="167" cy="30" r="22" fill="none" stroke="#ff5c5c" stroke-width="3"/></g>
      <rect x="0" y="62" width="220" height="34" fill="#16384f"/><path d="M0 62H220" stroke="#6fd8ff" stroke-width="2" opacity=".6"/>
      <path d="M0 80H220" stroke="#ffcb05" stroke-width="2.4" stroke-dasharray="14 10" opacity=".85"/>
      <rect x="0" y="54" width="220" height="8" fill="#294a63"/>
      <g class="sc-bus"><rect x="10" y="62" width="60" height="24" rx="6" fill="#35378f"/><rect x="10" y="74" width="60" height="4" fill="#ffcb05"/><rect x="15" y="66" width="11" height="8" rx="2" fill="#cfe6ff"/><rect x="30" y="66" width="11" height="8" rx="2" fill="#cfe6ff"/><rect x="45" y="66" width="11" height="8" rx="2" fill="#cfe6ff"/><circle cx="24" cy="87" r="5" fill="#0b1226"/><circle cx="56" cy="87" r="5" fill="#0b1226"/></g>
      <g transform="translate(96 56)">${M.flagG(0, 0, .62).replace('class="mub-flag"', 'class="mub-flag sc-flag"')}</g>
      <circle cx="96" cy="56" r="4.5" fill="#ffcb05" stroke="#0b2233" stroke-width="1.6"/></svg>
      <div class="sc-t"><b>${M.esc(M.T('الركوب من الشارع'))}</b><span>${M.esc(M.T(S.boardingNote))}</span></div>`;
    return d;
  };
})();

// ---------- دليل الركوب: ثلاث خطوات بسيطة بدل بطاقات ومعلومات متفرقة ----------
(function () {
  const M = window.MUB, S = window.MUB_SERVICE, h = M.html, esc = M.esc;
  M.guideEl = function (ctx, cls, opts) {
    opts = opts || {};
    const g = h('section', 'mub-guide ' + (cls || ''), ''); const T = M.T; g.setAttribute('aria-label', T('كيف تركب خط المباركية'));
    const flag = `<svg viewBox="-6 -92 56 100" aria-hidden="true" class="gd-flag">${M.flagG(8, 0, .95)}</svg>`;
    const bus = `<svg viewBox="0 0 92 46" aria-hidden="true" class="gd-bus"><rect x="2" y="6" width="88" height="29" rx="8" fill="#35378f"/><rect x="2" y="24" width="88" height="5" fill="#ffcb05"/><rect x="7" y="10" width="15" height="14" rx="3" fill="#cfe6ff"/><rect x="26" y="11" width="14" height="10" rx="2" fill="#cfe6ff"/><rect x="44" y="11" width="14" height="10" rx="2" fill="#cfe6ff"/><rect x="62" y="11" width="14" height="10" rx="2" fill="#cfe6ff"/><circle cx="24" cy="37" r="7" fill="#0b1226"/><circle cx="68" cy="37" r="7" fill="#0b1226"/><circle cx="24" cy="37" r="3" fill="#ffcb05"/><circle cx="68" cy="37" r="3" fill="#ffcb05"/></svg>`;
    const pin = `<svg viewBox="0 0 48 56" aria-hidden="true" class="gd-pin"><path d="M24 54C8 34 6 28 6 20a18 18 0 0 1 36 0c0 8-2 14-18 34Z" fill="#ffcb05" stroke="#0b1226" stroke-width="2.4"/><path d="M24 11l3 6.4 7 .8-5.2 4.8 1.5 7L24 26.5 17.7 30l1.5-7-5.2-4.8 7-.8z" fill="#0b1226"/></svg>`;
    const step = (n, art, t, d, extra) => `<li class="gd-s" data-gd="${n}"><span class="gd-n" aria-hidden="true">${M.esc(String(n)).replace(/\d/g, x => M.isAr() ? '٠١٢٣٤٥٦٧٨٩'[x] : x)}</span><span class="gd-art">${art}</span><span class="gd-b"><b>${esc(t)}</b><span>${d}</span>${extra || ''}</span></li>`;
    g.innerHTML = `<h3 class="gd-h">${esc(T('كيف تصل؟'))} <small>${esc(T('ثلاث خطوات بسيطة'))}</small></h3><ol class="gd-l">` +
      step(1, flag, T('اذهب إلى راية المحطة'), T('محطة الباص <u>على الشارع</u> {b}<br><em>وليس داخل المواقف</em>', { b: esc(T(S.boarding)) })) +
      step(2, bus, T('اركب مجانًا'), T('رحلة كل <b>{n} دقيقة</b><br>من <b>{a}</b> حتى <b>{z}</b>', { n: esc(T(S.everyMin)), a: esc(T(S.first.time)), z: esc(T(S.last.time)) }), `<span class="gd-tags">${(S.free ? [T('خدمة مجانية')] : []).concat(S.bus.map(x => T(x))).map(x => `<i>${esc(x)}</i>`).join('')}</span>`) +
      step(3, pin, T('انزل عند المهرجان'), T('بعد نحو <b>{n} دقائق</b><br>عند «{d}»', { n: esc(T(S.durationMin)), d: esc(T(S.destination)) })) + `</ol>
${opts.top ? '' : `      <details class="gd-more"><summary>${esc(T('ملاحظات حول المواعيد والخريطة'))}</summary><div>${esc(S.last.note ? T('آخر رحلة {t}: {n}.', { t: T(S.last.time), n: T(S.last.note) }) : '')}</div></details>`}`;
    const more = g.querySelector('.gd-more > div'); if (more) more.appendChild(M.notesEl(ctx, 'gd-notes', { short: true }));
    // يُبرز الخطوة الحالية أثناء «تتبّع الرحلة»
    const mark = i => g.querySelectorAll('.gd-s').forEach(el => el.classList.toggle('now', i != null && +el.dataset.gd === i));
    ctx.on('progress', L => { if (!L) return mark(null); if (L.dir !== 'out') return mark(null); const f = L.d / ctx.LEN.out; mark(f < .12 ? 1 : f < .88 ? 2 : 3); }).on('mode', () => mark(null));
    return g;
  };
  // الملاحظات (المواعيد والتنبيهات) تبقى أسفل الخريطة بعد نقل خطوات الركوب إلى أعلاها
  M.guideNotes = function (ctx, cls) {
    const T = M.T, g = h('section', 'mub-guide gd-notes-only ' + (cls || ''), '');
    g.innerHTML = `<details class="gd-more"><summary>${esc(T('ملاحظات حول المواعيد والخريطة'))}</summary><div>${esc(S.last.note ? T('آخر رحلة {t}: {n}.', { t: T(S.last.time), n: T(S.last.note) }) : '')}</div></details>`;
    g.querySelector('.gd-more > div').appendChild(M.notesEl(ctx, 'gd-notes', { short: true })); return g;
  };
})();
