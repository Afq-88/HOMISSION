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
