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
    d.innerHTML = `<p><b>تنبيه:</b> ${esc(c.route)} ${esc(c.stops)} ${esc(c.name)}</p>` +
      (o.short ? '' : `<p>${esc(c.preview)} ${esc(c.info)} ${esc(c.landmarks)}</p>`) +
      `<p><a href="${esc(S.osm.url)}" target="_blank" rel="noopener noreferrer">${esc(S.osm.text)}</a></p>`;
    return d;
  };
  M.liveEl = function () { const d = h('div', 'mub-live', ''); d.setAttribute('data-mub-live', ''); d.setAttribute('aria-live', 'polite'); return d; };
  // مفتاح الاتجاهين: سهم ونمط خط ولون معًا (لا اعتماد على اللون وحده)
  M.legendEl = function (cls, c) {
    const d = h('div', 'mub-legend ' + (cls || ''), '');
    d.innerHTML = `<span><svg viewBox="0 0 44 14"><path d="M2 7H36" stroke="${c.out}" stroke-width="${c.ow || 4}" stroke-linecap="round" fill="none"/><path d="M30 2l9 5-9 5" stroke="${c.out}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>الذهاب إلى المهرجان</span>` +
      `<span><svg viewBox="0 0 44 14"><path d="M42 7H12" stroke="${c.back}" stroke-width="${c.bw || 3}" stroke-dasharray="7 5" stroke-linecap="round" fill="none"/><path d="M16 3l-8 4 8 4" stroke="${c.back}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>العودة إلى مجمع الوزارات</span>`;
    return d;
  };
  M.mapName = (ctx) => `${S.title} — من «${S.boarding}» إلى «${S.destination}»`;
})();
(function () {
  const M = window.MUB, S = window.MUB_SERVICE;
  M.captionText = function (ctx, L) {
    const m = ctx.state.mode, base = m === 'both' ? 'الرحلة كاملة: ذهاب ثم عودة' : M.DIRS[m] + (m === 'out' ? ` — من ${S.boarding} إلى ${S.destination}` : ' — إلى مجمع الوزارات');
    if (!L) return base + ' · اضغط «تتبّع الرحلة» لمعاينة توضيحية';
    const r = M.runAt(L.dir, L.d), nm = r && r.ar; return `${M.DIRS[L.dir]} · ${nm ? 'على ' + nm : 'في الطريق'} · ${Math.round(L.d / ctx.LEN[L.dir] * 100)}٪ (معاينة توضيحية)`;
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
        <text x="${W / 2 + 2}" y="${-(Hh - 26)}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffcb05" font-family="'Reem Kufi','IBM Plex Sans Arabic',sans-serif">محطة</text>
        <text x="${W / 2 + 2}" y="${-(Hh - 41)}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ffcb05" font-family="'Reem Kufi','IBM Plex Sans Arabic',sans-serif">المهرجان</text>
        <path d="M8 ${-26}H${W - 4}" stroke="#ffcb05" stroke-width="1.2" opacity=".7"/></g></g>`;
  };
  // بطاقة توضيحية: مشهد صغير لشارع ورصيف وراية وحافلة، مع علامة «لا للمواقف الداخلية»
  M.stopCard = function (ctx, cls) {
    const S = window.MUB_SERVICE, d = M.html('div', 'mub-stopcard ' + (cls || ''), '');
    d.innerHTML = `<svg viewBox="0 0 220 96" role="img" aria-label="محطة وقوف الباص على الشارع وليست داخل المواقف" class="sc-art">
      <rect width="220" height="96" rx="14" fill="#0b2233"/>
      <g class="sc-lot"><rect x="124" y="10" width="86" height="40" rx="6" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.28)" stroke-dasharray="4 4"/><text x="167" y="37" text-anchor="middle" font-size="24" font-weight="800" fill="rgba(255,255,255,.55)" font-family="'IBM Plex Sans Arabic',sans-serif">P</text><path d="M128 12L206 48" stroke="#ff5c5c" stroke-width="3.6" stroke-linecap="round"/><circle cx="167" cy="30" r="22" fill="none" stroke="#ff5c5c" stroke-width="3"/></g>
      <rect x="0" y="62" width="220" height="34" fill="#16384f"/><path d="M0 62H220" stroke="#6fd8ff" stroke-width="2" opacity=".6"/>
      <path d="M0 80H220" stroke="#ffcb05" stroke-width="2.4" stroke-dasharray="14 10" opacity=".85"/>
      <rect x="0" y="54" width="220" height="8" fill="#294a63"/>
      <g class="sc-bus"><rect x="10" y="62" width="60" height="24" rx="6" fill="#35378f"/><rect x="10" y="74" width="60" height="4" fill="#ffcb05"/><rect x="15" y="66" width="11" height="8" rx="2" fill="#cfe6ff"/><rect x="30" y="66" width="11" height="8" rx="2" fill="#cfe6ff"/><rect x="45" y="66" width="11" height="8" rx="2" fill="#cfe6ff"/><circle cx="24" cy="87" r="5" fill="#0b1226"/><circle cx="56" cy="87" r="5" fill="#0b1226"/></g>
      <g transform="translate(96 56)">${M.flagG(0, 0, .62).replace('class="mub-flag"', 'class="mub-flag sc-flag"')}</g>
      <circle cx="96" cy="56" r="4.5" fill="#ffcb05" stroke="#0b2233" stroke-width="1.6"/></svg>
      <div class="sc-t"><b>الركوب من الشارع</b><span>${M.esc(S.boardingNote)}</span></div>`;
    return d;
  };
})();
