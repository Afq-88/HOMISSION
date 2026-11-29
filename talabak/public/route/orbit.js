/* ٥ — مدار المهرجان: عدسة مضيئة على المدينة. الاتجاه المختار يبرز ويخفّ الآخر. */
(function () {
  'use strict';
  const M = window.MUB, S = window.MUB_SERVICE, SKY = '#6fd8ff', GOLD = '#ffcb05';
  M.register('orbit', {
    title: 'مدار المهرجان', rebuild: true,
    build(ctx) {
      const sc = M.sizeClass(ctx.host), V = 640, R = 288, C = V / 2, fz = sc === 'sm' ? 1.5 : sc === 'md' ? 1.2 : 1, nl = sc === 'sm' ? '\n' : ' · '; // خطوط أكبر على الشاشات الصغيرة لأن اللوح يُصغَّر
      const root = M.html('section', 'o-card sc-' + sc, '', ctx.host);
      const info = M.html('div', 'o-info', `<span class="o-eyebrow">${M.esc(S.title)}</span><h2><small>وجهتك هذا المساء…</small>فخر الصناعات الوطنية</h2><p>رحلة مجانية من «${M.esc(S.boarding)}» إلى «${M.esc(S.destination)}».</p>`, root);
      info.appendChild(M.controls(ctx, 'o-ctl')); const cap = M.html('div', 'mub-caption o-cap', '', info); M.bindCaption(ctx, cap); info.appendChild(M.legendEl('o-leg', { out: SKY, back: GOLD, ow: 5, bw: 4 }));
      const sum = M.html('div', 'o-sum', '', info); ['out', 'back'].forEach(dir => M.html('div', 'o-row ' + dir, `<b>${M.DIRS[dir]}</b><span>${M.streetSummary(dir).map(s => M.esc(s.text)).join(' ← ')}</span>`, sum));
      const lens = M.html('div', 'o-lens', '', root);
      const svg = M.el('svg', { viewBox: `0 0 ${V} ${V}`, role: 'img', 'aria-label': 'عدسة دائرية على مسار ' + M.mapName(ctx), class: 'o-svg' }, lens);
      const defs = M.el('defs', {}, svg);
      const bg = M.el('radialGradient', { id: 'o-bg', cx: '50%', cy: '50%', r: '60%' }, defs); M.el('stop', { offset: 0, 'stop-color': '#12306f' }, bg); M.el('stop', { offset: 1, 'stop-color': '#050c2a' }, bg);
      const sp = M.el('radialGradient', { id: 'o-spot', cx: '50%', cy: '50%', r: '50%' }, defs); M.el('stop', { offset: 0, 'stop-color': '#6fd8ff', 'stop-opacity': .16 }, sp); M.el('stop', { offset: 1, 'stop-color': '#6fd8ff', 'stop-opacity': 0 }, sp);
      const gl = M.el('filter', { id: 'o-glow', x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs); M.el('feGaussianBlur', { stdDeviation: 5 }, gl);
      M.el('clipPath', { id: 'o-clip' }, defs).appendChild(M.el('circle', { cx: C, cy: C, r: R, class: 'o-iris' }));
      // خلفية: نجوم ومدارات
      let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      const sg = M.el('g', {}, svg); for (let i = 0; i < 60; i++) { const a = rnd() * 6.283, r = R + 22 + rnd() * (C - R - 18); M.el('circle', { cx: C + Math.cos(a) * r, cy: C + Math.sin(a) * r, r: .6 + rnd() * 1.3, fill: '#fff', opacity: .25 + rnd() * .6, class: i % 4 ? '' : 'o-tw' }, sg); }
      const orb = M.el('g', { class: 'o-orbit' }, svg);
      [R + 14, R + 30].forEach((r, i) => M.el('circle', { cx: C, cy: C, r, fill: 'none', stroke: SKY, 'stroke-width': .8, opacity: .35, 'stroke-dasharray': i ? '2 7' : '' }, orb));
      [[0.4, R + 30, SKY, 5], [3.6, R + 14, GOLD, 4.2]].forEach(([a, r, col, rr]) => M.el('circle', { cx: C + Math.cos(a) * r, cy: C + Math.sin(a) * r, r: rr, fill: col }, orb));
      M.el('circle', { cx: C, cy: C, r: R + 4, fill: '#050c2a' }, svg);
      // الإسقاط: العدسة تتسع للمسار كاملًا
      const pts = ctx.routePts(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, half = Math.max(...pts.map(p => Math.hypot(p[0] - mx, p[1] - my))), k = R * .78 / half;
      const proj = Object.assign(m => [C + (m[0] - mx) * k, C + (m[1] - my) * k], { k, visible: (m, sl) => Math.hypot(C + (m[0] - mx) * k - C, C + (m[1] - my) * k - C) < R + (sl || 0) });
      const clip = M.el('g', { 'clip-path': 'url(#o-clip)' }, svg); M.el('rect', { width: V, height: V, fill: 'url(#o-bg)' }, clip);
      const base = ctx.drawBase(clip, proj, {
        building: () => ({ fill: 'rgba(48,100,200,.20)', stroke: 'rgba(111,216,255,.32)', sw: .7 }),
        road: kk => kk === 'footway' || kk === 'steps' || kk === 'pedestrian' || kk === 'track' ? { stroke: 'rgba(111,216,255,.12)', w: .6 } : kk === 'service' ? { stroke: 'rgba(111,216,255,.2)', w: .8 } : ctx.MAJOR[kk] ? { stroke: 'rgba(111,216,255,.5)', w: kk === 'motorway' ? 4.4 : 2.6 } : { stroke: 'rgba(111,216,255,.3)', w: 1.5 },
      }); base.setAttribute('class', 'o-basemap');
      M.el('circle', { cx: C, cy: C, r: R, fill: 'url(#o-spot)' }, clip);
      ctx.rv(base, 0.3);
      const gOut = M.el('g', { class: 'o-out' }, clip), gBack = M.el('g', { class: 'o-back' }, clip), dO = ctx.pathD(ctx.R.out, proj), dB = ctx.pathD(ctx.R.back, proj);
      M.el('path', { d: dO, fill: 'none', stroke: SKY, 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .5, filter: 'url(#o-glow)' }, gOut);
      M.el('path', { d: dO, fill: 'none', stroke: SKY, 'stroke-width': 5.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gOut);
      M.el('path', { d: dO, fill: 'none', stroke: '#fff', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gOut);
      M.along(proj, 'out', 62).forEach(a => M.el('path', { d: 'M-4.6 -5L3.6 0L-4.6 5', transform: `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${a.ang.toFixed(1)})`, fill: 'none', stroke: '#06204a', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gOut));
      ctx.revealPath(svg, gOut, dO, { w: 30, dur: 2.2, delay: 1.2 }); ctx.revealPath(svg, gBack, dB, { w: 28, dur: 2.0, delay: 2.9 });
      M.el('path', { d: dB, fill: 'none', stroke: GOLD, 'stroke-width': 9, 'stroke-linecap': 'round', opacity: .32, filter: 'url(#o-glow)' }, gBack);
      M.el('path', { d: dB, fill: 'none', stroke: GOLD, 'stroke-width': 3.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '10 7' }, gBack);
      M.along(proj, 'back', 58, 26).forEach(a => M.el('path', { d: 'M4 -5L-4 0L4 5', transform: `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${a.ang.toFixed(1)})`, fill: 'none', stroke: '#fff3b0', 'stroke-width': 2.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gBack));
      const s = proj(ctx.START), d = proj(ctx.DROP);
      [[s, 'start'], [d, 'drop']].forEach(([p, kk]) => { const g = ctx.rv(M.el('g', { transform: `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`, class: 'o-stop' }, clip), 1.4); M.el('circle', { r: 17, fill: 'none', stroke: GOLD, 'stroke-width': 1.8, class: 'o-ring' }, g); M.el('circle', { r: 10, fill: GOLD, stroke: '#061232', 'stroke-width': 2.6 }, g); if (kk === 'drop') M.el('path', { d: 'M0 -4.2l1.3 2.9 3.1.4-2.3 2.1.6 3.1L0 2.7l-2.7 1.6.6-3.1-2.3-2.1 3.1-.4z', fill: '#061232', transform: 'translate(0 .4) scale(1.1)' }, g); else M.el('circle', { r: 3, fill: '#061232' }, g); });
      const obst = ctx.sample(ctx.R.out.concat(ctx.R.back).map(proj), 5).concat([s, d]);
      const inCirc = q => Math.hypot(q[0] - C, q[1] - C) < R - 8;
      const labs = ctx.placeLabels({ proj, W: V, H: V, obstacles: obst, size: 12.5 * fz, accept: inCirc,
        points: [{ text: 'الركوب' + nl + S.boarding, anchor: s, size: 13 * fz, prefer: [[-1, 0.6], [0, 1], [-1, 1], [-1, 0]], gap: 20, style: { plate: 'rgba(6,18,50,.94)', plateStroke: GOLD, plateSw: 1.4, fill: '#fff', weight: 700 } },
          { text: 'النزول' + nl + S.destination, anchor: d, size: 13.5 * fz, prefer: [[1, 0.2], [0, -1], [1, -0.6], [0, 1]], gap: 20, style: { plate: GOLD, fill: '#061232', weight: 800 } }],
        streets: ctx.streetLabelItems(proj, V, V, sc === 'sm' ? 5 : 9).map(i => ({ text: i.text, pts: i.pts, clear: 7 })) });
      const labG = ctx.rv(ctx.drawLabels(clip, labs.map(l => l), { point: {}, street: { fill: '#8fd9ff', halo: '#071640', haloW: 3.4, size: 11.5 * fz, weight: 600 } }), 3.2);
      // حلقة العدسة: ذهب مع تدريج وانعكاس زجاجي
      M.el('circle', { cx: C, cy: C, r: R + 3, fill: 'none', stroke: GOLD, 'stroke-width': 5 }, svg); M.el('circle', { cx: C, cy: C, r: R + 9, fill: 'none', stroke: 'rgba(255,203,5,.4)', 'stroke-width': 1 }, svg);
      const tk = ctx.rv(M.el('g', { stroke: GOLD, opacity: .7 }, svg), .4, 'rv-ticks'); for (let a = 0; a < 360; a += 6) { const r1 = R + 9, r2 = R + (a % 30 ? 13 : 18), t = a * Math.PI / 180; M.el('line', { x1: C + Math.cos(t) * r1, y1: C + Math.sin(t) * r1, x2: C + Math.cos(t) * r2, y2: C + Math.sin(t) * r2, 'stroke-width': a % 30 ? 1 : 2 }, tk); }
      M.el('path', { d: `M${C - R * .78} ${C - R * .42} A${R * .88} ${R * .88} 0 0 1 ${C - R * .1} ${C - R * .86}`, fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .1 }, svg);
      const mv = M.el('g', { opacity: 0, 'clip-path': 'url(#o-clip)' }, svg); M.el('circle', { r: 16, fill: '#fff', opacity: .2 }, mv); M.el('circle', { r: 8.5, fill: '#fff', stroke: SKY, 'stroke-width': 4 }, mv); const tri = M.el('path', { d: 'M-3 -4L5 0L-3 4Z', fill: '#06204a' }, mv);
      const foot = M.html('div', 'o-foot', '', root); foot.appendChild(M.factsEl(ctx, 'o-facts')); foot.appendChild(M.notesEl(ctx, 'o-notes', { short: sc === 'sm' })); root.appendChild(M.liveEl());
      ctx.on('mode', () => { const m = ctx.state.mode; gOut.style.opacity = m === 'back' ? .13 : 1; gBack.style.opacity = m === 'out' ? .13 : 1; base.style.opacity = m === 'both' ? 1 : .55; svg.dataset.mode = m; mv.setAttribute('opacity', 0); });
      ctx.on('progress', L => { if (!L) return; const p = ctx.pointAt(L.dir, L.d), q = proj([p.x, p.y]); mv.setAttribute('transform', `translate(${q[0].toFixed(1)} ${q[1].toFixed(1)})`); tri.setAttribute('transform', `rotate(${(p.ang * 180 / Math.PI).toFixed(1)})`); mv.firstChild.nextSibling.setAttribute('stroke', L.dir === 'out' ? SKY : GOLD); mv.setAttribute('opacity', 1); });
    },
  });
})();
