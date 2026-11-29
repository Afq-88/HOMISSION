/* ٤ — أطلس الرحلة: عرض تحريري فاخر. الخريطة بطل الصفحة، وثلاثة عناصر فقط: الركوب، المسار، النزول. */
(function () {
  'use strict';
  const M = window.MUB, S = window.MUB_SERVICE, NAVY = '#35378f', YEL = '#ffcb05', INK = '#16182e';
  M.register('atlas', {
    title: 'أطلس الرحلة', rebuild: true,
    build(ctx) {
      const sc = M.sizeClass(ctx.host), W = sc === 'sm' ? 420 : 1000, H = sc === 'sm' ? 520 : sc === 'md' ? 520 : 560;
      const root = M.html('section', 'a-card sc-' + sc, '', ctx.host);
      const top = M.html('header', 'a-top', `<div class="a-kicker"><span>${M.esc(S.title)}</span><i></i><span>رحلة ٠١ · ${M.esc(S.destination)}</span></div><h2>اركن هنا.<br><em>واكتشف صناعتنا هناك.</em></h2>`, root);
      const side = M.html('div', 'a-side', '', top); side.appendChild(M.controls(ctx, 'a-ctl')); const cap = M.html('div', 'mub-caption a-cap', '', side); M.bindCaption(ctx, cap);
      const mapw = M.html('figure', 'a-fig', '', root);
      const proj = M.fit(ctx.routePts(), W, H, sc === 'sm' ? { l: 24, r: 24, t: 76, b: 90 } : { l: 190, r: 190, t: 72, b: 78 });
      const svg = M.el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'خريطة تحريرية لمسار ' + M.mapName(ctx), class: 'a-svg' }, mapw);
      M.el('rect', { width: W, height: H, fill: '#fcfbf7' }, svg);
      const frame = M.el('rect', { x: 0, y: 0, width: W, height: H, fill: 'none', stroke: INK, 'stroke-width': 0 }, svg);
      // حدود وتدريج تحريري
      const gt = M.el('g', { stroke: '#d9d5c8', 'stroke-width': 1 }, svg);
      for (let x = 0; x <= W; x += 100) { M.el('line', { x1: x, y1: 0, x2: x, y2: H, opacity: .35 }, gt); M.el('line', { x1: x, y1: 0, x2: x, y2: 10 }, gt); }
      for (let y = 0; y <= H; y += 100) { M.el('line', { x1: 0, y1: y, x2: W, y2: y, opacity: .35 }, gt); M.el('line', { x1: 0, y1: y, x2: 10, y2: y }, gt); }
      const baseG = ctx.drawBase(svg, proj, {
        building: () => ({ fill: '#efece3', stroke: '#e1dccd', sw: .6 }),
        road: k => k === 'footway' || k === 'steps' || k === 'pedestrian' || k === 'track' ? { stroke: '#e6e2d6', w: .5 } : k === 'service' ? { stroke: '#e2ded1', w: .8 } : ctx.MAJOR[k] ? { stroke: '#d3cfc0', w: k === 'motorway' ? 5 : 2.8 } : { stroke: '#dcd8cb', w: 1.5 },
      });
      ctx.rv(baseG, .2);
      const gOut = M.el('g', { class: 'a-out' }, svg), gBack = M.el('g', { class: 'a-back' }, svg), dO = ctx.pathD(ctx.R.out, proj), dB = ctx.pathD(ctx.R.back, proj);
      M.el('path', { d: dO, fill: 'none', stroke: '#fff', 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gOut);
      M.el('path', { d: dO, fill: 'none', stroke: NAVY, 'stroke-width': 6.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gOut);
      M.el('path', { d: dO, fill: 'none', stroke: YEL, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-dasharray': '1 9' }, gOut);
      M.along(proj, 'out', 60).forEach(a => M.el('path', { d: 'M-4.5 -5L3.5 0L-4.5 5Z', transform: `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${a.ang.toFixed(1)})`, fill: '#fff' }, gOut));
      M.el('path', { d: dB, fill: 'none', stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gBack);
      M.el('path', { d: dB, fill: 'none', stroke: NAVY, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '2 7' }, gBack);
      M.along(proj, 'back', 56, 24).forEach(a => M.el('path', { d: 'M4 -4.6L-3.6 0L4 4.6', transform: `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${a.ang.toFixed(1)})`, fill: 'none', stroke: NAVY, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gBack));
      ctx.revealPath(svg, gOut, dO, { w: 26, dur: 2.2, delay: .9 }); ctx.revealPath(svg, gBack, dB, { w: 22, dur: 2.0, delay: 2.4 });
      const s = proj(ctx.START), d = proj(ctx.DROP), obst = ctx.sample(ctx.R.out.concat(ctx.R.back).map(proj), 5).concat([s, d]);
      const labs = ctx.placeLabels({ proj, W, H, obstacles: obst, size: 11.5, blocked: [[0, H - 60, 150, 60], [W - 130, 0, 130, 60]],
        points: [{ text: 'الركوب: ' + S.boarding, anchor: s, size: 14, prefer: sc === 'sm' ? [[0, 1], [1, 1], [-1, 1]] : [[1, 0.35], [1, 1], [1, -0.2], [0, 1]], gap: sc === 'sm' ? 26 : 60, style: { plate: '#fff', plateStroke: INK, plateSw: 1.2, fill: INK, weight: 700, rx: 2 } },
          { text: 'النزول: ' + S.destination, anchor: d, size: 14, prefer: sc === 'sm' ? [[0, -1], [1, -1], [-1, -1]] : [[-1, 0], [-1, -0.6], [0, -1], [-1, 0.6]], gap: sc === 'sm' ? 26 : 60, style: { plate: '#fff', plateStroke: INK, plateSw: 1.2, fill: INK, weight: 700, rx: 2 } }],
        streets: ctx.streetLabelItems(proj, W, H, sc === 'sm' ? 4 : 7).filter(x => x.major).map(i => ({ text: i.text, pts: i.pts, clear: 8 })) });
      // خطوط توضيحية من النقطة إلى بطاقتها
      const gl = ctx.rv(M.el('g', { stroke: INK, 'stroke-width': 1.2, fill: 'none' }, svg), 3.0);
      labs.filter(l => l.kind === 'point').forEach(l => { const b = l.box, px = Math.max(b.cx - b.w / 2, Math.min(b.cx + b.w / 2, l.anchor[0])), py = Math.max(b.cy - b.h / 2, Math.min(b.cy + b.h / 2, l.anchor[1])); M.el('line', { x1: l.anchor[0], y1: l.anchor[1], x2: px, y2: py }, gl); });
      ctx.rv(ctx.drawLabels(svg, labs, { point: {}, street: { fill: '#8d887a', halo: '#fcfbf7', haloW: 3.2, size: 11, weight: 600 } }), 3.0);
      // نقطتا الركوب والنزول: دائرة صفراء بحدّ حبري ورقم
      [[s, '١'], [d, '٢']].forEach(([p, n], i) => { const g = ctx.rv(M.el('g', { transform: `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})` }, svg), 1.0 + i * 2.0); M.el('circle', { r: 14, fill: YEL, stroke: INK, 'stroke-width': 2.2 }, g); const t = M.el('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', y: 1, 'font-size': 15, 'font-weight': 800, fill: INK, 'font-family': '"Reem Kufi","IBM Plex Sans Arabic",sans-serif' }, g); t.textContent = n; });
      // مقياس رسم وسهم الشمال
      const bar = 200 * proj.k, gs = M.el('g', { transform: `translate(${sc === 'sm' ? 22 : 28} ${H - 34})` }, svg);
      M.el('rect', { width: bar, height: 5, fill: INK }, gs); M.el('rect', { x: bar / 2, width: bar / 2, height: 5, fill: '#fff', stroke: INK, 'stroke-width': 1 }, gs); const tt = M.el('text', { y: -7, 'font-size': 11.5, fill: INK, 'font-weight': 600 }, gs); tt.textContent = '٢٠٠ م'; tt.setAttribute('direction', 'rtl');
      const gn = M.el('g', { transform: `translate(${W - 34} 36)` }, svg); M.el('path', { d: 'M0 -18L8 10L0 4L-8 10Z', fill: INK }, gn); const nt = M.el('text', { y: 26, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: INK }, gn); nt.textContent = 'ش';
      const mv = M.el('g', { opacity: 0 }, svg); M.el('circle', { r: 9, fill: '#fff', stroke: NAVY, 'stroke-width': 3.5 }, mv); const tri = M.el('path', { d: 'M-3 -4L5 0L-3 4Z', fill: NAVY }, mv);
      const strip = M.html('div', 'a-strip', '', root); strip.appendChild(M.factsEl(ctx, 'a-facts'));
      const ft = M.html('div', 'a-foot', '', root); ft.appendChild(M.legendEl('a-leg', { out: NAVY, back: NAVY, ow: 5, bw: 3 })); ft.appendChild(M.notesEl(ctx, 'a-notes', { short: sc === 'sm' })); root.appendChild(M.liveEl());
      ctx.on('mode', () => { const m = ctx.state.mode; gOut.style.opacity = m === 'back' ? .15 : 1; gBack.style.opacity = m === 'out' ? .15 : 1; mv.setAttribute('opacity', 0); });
      ctx.on('progress', L => { if (!L) return; const p = ctx.pointAt(L.dir, L.d), q = proj([p.x, p.y]); mv.setAttribute('transform', `translate(${q[0].toFixed(1)} ${q[1].toFixed(1)})`); tri.setAttribute('transform', `rotate(${(p.ang * 180 / Math.PI).toFixed(1)})`); mv.setAttribute('opacity', 1); });
    },
  });
})();
