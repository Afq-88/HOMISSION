/* ١ — نبض المدينة: خريطة ليلية سينمائية. الذهاب خيط ضوء أخضر، والعودة ذهبي متقطع. */
(function () {
  'use strict';
  const M = window.MUB, S = window.MUB_SERVICE, GREEN = '#3dffb0', GOLD = '#ffcb05';
  const host_dir = () => (window.I18N ? I18N.dir() : 'rtl');
  M.register('pulse', {
    title: 'نبض المدينة', rebuild: true,
    build(ctx) {
      const sc = M.sizeClass(ctx.host), dims = { lg: [1000, 600], md: [760, 560], sm: [420, 580] }[sc], W = dims[0], H = dims[1];
      const root = M.html('section', 'p-card sc-' + sc, '', ctx.host);
      const head = M.html('div', 'p-head', `<span class="p-eyebrow"><i></i>${M.esc(M.T(S.title))}</span><h2>${M.esc(M.T('المدينة تنبض… والمهرجان يناديك'))}</h2><p>${M.T('من «{a}» إلى «{b}» في رحلة مجانية قصيرة.', { a: M.esc(M.T(S.boarding)), b: M.esc(M.T(S.destination)) })}</p>`, root);
      const ctl = M.controls(ctx, 'p-ctl'); if (sc !== 'sm') head.appendChild(ctl);
      root.appendChild(M.guideEl(ctx, 'p-guide gd-top', { top: true }));
      const stage = M.html('div', 'p-stage', '', root); if (sc === 'lg' || sc === 'md') stage.appendChild(head); if (sc === 'sm') stage.appendChild(ctl); // الهاتف: أزرار عائمة أسفل الخريطة نفسها
      const pad = sc === 'lg' ? { l: 40, r: 340, t: 112, b: 70 } : sc === 'md' ? { l: 30, r: 240, t: 108, b: 70 } : { l: 22, r: 22, t: 104, b: 104 };
      if (host_dir() === 'ltr' && sc !== 'sm') { const x = pad.l; pad.l = pad.r; pad.r = x; } // اللغات من اليسار لليمين: الرأس يسار الخريطة فنفسح له الهامش الأيسر
      const proj = M.fit(ctx.routePts(), W, H, pad);
      const svg = M.el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': M.T('خريطة ليلية لمسار {n}', { n: M.mapName(ctx) }), class: 'p-svg' }, stage);
      const defs = M.el('defs', {}, svg);
      const bg = M.el('radialGradient', { id: 'pg-bg', cx: '38%', cy: '48%', r: '75%' }, defs); M.el('stop', { offset: '0', 'stop-color': '#0b3a44' }, bg); M.el('stop', { offset: '.55', 'stop-color': '#08202f' }, bg); M.el('stop', { offset: '1', 'stop-color': '#050b1f' }, bg);
      const f1 = M.el('filter', { id: 'pg-glow', x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs); M.el('feGaussianBlur', { stdDeviation: '6' }, f1);
      const f2 = M.el('filter', { id: 'pg-glow2', x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs); M.el('feGaussianBlur', { stdDeviation: '2.4' }, f2);
      M.el('rect', { width: W, height: H, fill: 'url(#pg-bg)' }, svg);
      const baseG = ctx.drawBase(svg, proj, {
        building: i => ({ fill: 'rgba(40,132,142,.16)', stroke: 'rgba(110,220,225,.30)', sw: .7 }),
        road: (k) => k === 'footway' || k === 'steps' || k === 'pedestrian' || k === 'track' ? { stroke: 'rgba(80,170,180,.12)', w: .6 } : k === 'service' ? { stroke: 'rgba(80,170,180,.2)', w: .8 } : ctx.MAJOR[k] ? { stroke: 'rgba(90,200,205,.5)', w: k === 'motorway' ? 4 : 2.6 } : { stroke: 'rgba(90,200,205,.32)', w: 1.5 },
      });
      const blockR = sc === 'lg' ? [W - 345, 0, 345, 330] : sc === 'md' ? [W - 250, 0, 250, 300] : [0, H - 98, W, 98];
      if (blockR && sc !== 'sm') { const sg = M.el('linearGradient', { id: 'pg-scrim', x1: '1', x2: '0' }, defs); M.el('stop', { offset: '0', 'stop-color': '#050b1f', 'stop-opacity': .88 }, sg); M.el('stop', { offset: '1', 'stop-color': '#050b1f', 'stop-opacity': 0 }, sg); M.el('rect', { x: W - blockR[2] - 40, y: 0, width: blockR[2] + 40, height: H, fill: 'url(#pg-scrim)' }, svg); }
      ctx.rv(baseG, 0);
      const obst = ctx.sample(ctx.R.out.concat(ctx.R.back).map(proj), 5);
      const gOut = M.el('g', { class: 'p-out' }, svg), gBack = M.el('g', { class: 'p-back' }, svg);
      const dOut = ctx.pathD(ctx.R.out, proj), dBack = ctx.pathD(ctx.R.back, proj);
      M.el('path', { d: dOut, fill: 'none', stroke: GREEN, 'stroke-width': 14, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .55, filter: 'url(#pg-glow)' }, gOut);
      M.el('path', { d: dOut, fill: 'none', stroke: GREEN, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .95, filter: 'url(#pg-glow2)' }, gOut);
      M.el('path', { d: dOut, fill: 'none', stroke: '#eafff6', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gOut);
      M.el('path', { d: dOut, fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-dasharray': '1 26', class: 'p-flow' }, gOut);
      M.along(proj, 'out', 70).forEach(a => M.el('path', { d: 'M-5 -5L3 0L-5 5', transform: `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${a.ang.toFixed(1)})`, fill: 'none', stroke: '#06323a', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gOut));
      M.el('path', { d: dBack, fill: 'none', stroke: GOLD, 'stroke-width': 8, 'stroke-linecap': 'round', opacity: .35, filter: 'url(#pg-glow2)' }, gBack);
      M.el('path', { d: dBack, fill: 'none', stroke: GOLD, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '11 8' }, gBack);
      M.along(proj, 'back', 62, 30).forEach(a => M.el('path', { d: 'M4 -5L-4 0L4 5', transform: `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${a.ang.toFixed(1)})`, fill: 'none', stroke: '#fff3b0', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gBack));
      // مدخل العرض: المدينة تُضاء، ثم يُرسم خيط الضوء، ثم تظهر المحطات والتسميات
      ctx.revealPath(svg, gOut, dOut, { w: 34, dur: 2.4, delay: .8 }); ctx.revealPath(svg, gBack, dBack, { w: 30, dur: 2.2, delay: 2.5 });
      const sweep = M.el('circle', { cx: proj(ctx.START)[0], cy: proj(ctx.START)[1], r: 90, fill: 'none', stroke: GREEN, 'stroke-width': 2.2, class: 'p-sweep' }, svg);
      // محطات الركوب والنزول (صفراء) — مميّزة عن أسماء الشوارع
      const s = proj(ctx.START), d = proj(ctx.DROP), gM = ctx.rv(M.el('g', { class: 'p-stops' }, svg), 2.9);
      [[s, 'start'], [d, 'drop']].forEach(([p, k]) => { const g = M.el('g', { transform: `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`, class: 'p-stop ' + k }, gM);
        M.el('circle', { r: 16, fill: 'none', stroke: GOLD, 'stroke-width': 2, class: 'p-ring' }, g); M.el('circle', { r: 11, fill: GOLD, opacity: .28 }, g); M.el('circle', { r: 7.5, fill: GOLD, stroke: '#06202a', 'stroke-width': 2.5 }, g);
        if (k === 'drop') M.el('path', { d: 'M0 -3.4l1.1 2.4 2.6.3-1.9 1.8.5 2.6L0 2.4l-2.3 1.3.5-2.6-1.9-1.8 2.6-.3z', fill: '#06202a', transform: 'translate(0 .3) scale(1.2)' }, g); else M.el('circle', { r: 2.4, fill: '#06202a' }, g); });
      // رايات محطات الباص على الشارع (كما في اللافتات الفعلية)
      const fs = sc === 'sm' ? .82 : 1, gF = ctx.rv(M.el('g', { class: 'p-flags' }, svg), 3.0);
      gF.innerHTML = M.flagG(s[0], s[1], fs) + M.flagG(d[0], d[1], fs);
      const flagBox = q => [q[0] - 26 * fs, q[1] - 90 * fs, 52 * fs, 92 * fs];
      const labs = ctx.placeLabels({ proj, W, H, blocked: (blockR ? [blockR] : []).concat([flagBox(s), flagBox(d)]), obstacles: obst.concat([s, d]), size: 12.5,
        points: [{ text: M.T('الركوب · محطة الباص {b}', { b: M.T(S.boarding) }), anchor: s, size: 13, prefer: [[0, 1], [1, 1], [-1, 1], [1, 0], [-1, 0]], gap: 20, style: { plate: 'rgba(6,32,42,.92)', plateStroke: GOLD, plateSw: 1.5, fill: '#fff', weight: 700 } },
          { text: M.T('النزول · {d}', { d: M.T(S.destination) }), anchor: d, size: 13.5, prefer: [[0, -1], [-1, -1], [1, -1], [-1, 0], [1, 0]], gap: 20, style: { plate: GOLD, fill: '#06202a', weight: 800 } }],
        streets: ctx.streetLabelItems(proj, W, H, sc === 'sm' ? 7 : 12).map(i => ({ text: i.text, pts: i.pts, major: i.major, clear: 7 })) });
      ctx.rv(ctx.drawLabels(svg, labs, { point: {}, street: { fill: '#9fe3e6', halo: '#06202a', haloW: 3.6, size: sc === 'sm' ? 11 : 12.5, weight: 600 } }), 3.1);
      // علامة المعاينة
      const mv = M.el('g', { class: 'p-mover', opacity: 0 }, svg); M.el('circle', { r: 17, fill: '#fff', opacity: .22 }, mv); M.el('circle', { r: 9, fill: '#fff', stroke: GREEN, 'stroke-width': 4 }, mv); const tri = M.el('path', { d: 'M-3 -4L5 0L-3 4Z', fill: '#06323a' }, mv);
      const trail = M.el('path', { d: dOut, fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0, pathLength: ctx.LEN.out, class: 'p-trail' }, gOut), trailB = M.el('path', { d: dBack, fill: 'none', stroke: '#fff', 'stroke-width': 3.4, 'stroke-linecap': 'round', opacity: 0, pathLength: ctx.LEN.back }, gBack);
      const foot = M.html('div', 'p-foot', '', root);
      const bar = M.html('div', 'p-bar', '', foot); const cap = M.html('div', 'mub-caption p-cap', '', bar); M.bindCaption(ctx, cap); bar.appendChild(M.legendEl('p-leg', { out: GREEN, back: GOLD }));
      foot.appendChild(M.guideNotes(ctx, 'p-notes')); root.appendChild(M.liveEl());
      if (sc === 'sm') { /* الرأس قبل الخريطة */ }
      ctx.on('mode', () => { const m = ctx.state.mode; gOut.style.opacity = m === 'back' ? .14 : 1; gBack.style.opacity = m === 'out' ? .14 : 1; trail.setAttribute('opacity', 0); trailB.setAttribute('opacity', 0); mv.setAttribute('opacity', 0); });
      ctx.on('progress', L => { if (!L) return; const p = ctx.pointAt(L.dir, L.d), q = proj([p.x, p.y]); mv.setAttribute('transform', `translate(${q[0].toFixed(1)} ${q[1].toFixed(1)})`); tri.setAttribute('transform', `rotate(${(p.ang * 180 / Math.PI).toFixed(1)})`); mv.setAttribute('opacity', 1);
        const T = L.dir === 'out' ? trail : trailB; (L.dir === 'out' ? trailB : trail).setAttribute('opacity', 0); T.setAttribute('opacity', .9); T.setAttribute('stroke-dasharray', `${L.d.toFixed(1)} ${ctx.LEN[L.dir]}`); T.setAttribute('stroke', L.dir === 'out' ? '#eafff6' : '#fff3b0'); });
    },
  });
})();
