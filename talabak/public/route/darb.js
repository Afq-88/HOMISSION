/* ٢ — درب الحكاية: بوابة سوق مقوّسة، ورق عاجي ورملي، والمسار خيط مطرَّز نحاسي. */
(function () {
  'use strict';
  const M = window.MUB, S = window.MUB_SERVICE, COPPER = '#b4602f', GREEN = '#2f6b4f', INK = '#3b2a1a', SAND = '#e6d3a8';
  const star = (r, ri) => { let d = ''; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, rr = i % 2 ? ri : r; d += (i ? 'L' : 'M') + (Math.cos(a) * rr).toFixed(1) + ' ' + (Math.sin(a) * rr).toFixed(1); } return d + 'Z'; };
  M.register('darb', {
    title: 'درب الحكاية', rebuild: true,
    build(ctx) {
      const sc = M.sizeClass(ctx.host), W = sc === 'sm' ? 400 : 640, H = sc === 'sm' ? 500 : 640;
      const root = M.html('section', 'd-card sc-' + sc, '', ctx.host);
      const info = M.html('div', 'd-info', `<span class="d-eyebrow">${M.esc(S.title)}</span><h2>درب يوصلك… <em>لفخر صناعتنا</em></h2><p>رحلة مجانية قصيرة تحملك من «${M.esc(S.boarding)}» إلى «${M.esc(S.destination)}»، عبر شوارع قلب المدينة.</p>`, root);
      info.appendChild(M.controls(ctx, 'd-ctl'));
      const cap = M.html('div', 'mub-caption d-cap', '', info); M.bindCaption(ctx, cap);
      info.appendChild(M.legendEl('d-leg', { out: COPPER, back: GREEN, ow: 4, bw: 4 }));
      const sum = M.html('div', 'd-streets', '<h3>الشوارع التي يمر بها الخط</h3>', info);
      ['out', 'back'].forEach(dir => { const row = M.html('div', 'd-sum ' + dir, `<b>${M.DIRS[dir]}</b><ol>${M.streetSummary(dir).map(s => `<li>${M.esc(s.text)}</li>`).join('')}</ol>`, sum); });
      info.appendChild(M.factsEl(ctx, 'd-facts'));
      const mapw = M.html('div', 'd-map', '', root);
      const aw = M.fit ? 0 : 0, topPad = 118, pad = { t: topPad, b: 78, l: 46, r: 46 };
      const proj = M.fit(ctx.routePts(), W, H, pad);
      const svg = M.el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'd-svg d-open', role: 'img', 'aria-label': 'خريطة بوابة السوق لمسار ' + M.mapName(ctx) }, mapw);
      const defs = M.el('defs', {}, svg);
      // شكل البوابة (قوس مدبّب)
      const ay = 170, gate = `M0 ${H} L0 ${ay} C0 ${ay - 80} ${W * .30} 46 ${W / 2} 0 C${W * .70} 46 ${W} ${ay - 80} ${W} ${ay} L${W} ${H} Z`;
      M.el('clipPath', { id: 'd-clip' }, defs).appendChild(M.el('path', { d: gate }));
      const grain = M.el('filter', { id: 'd-grain', x: 0, y: 0, width: '100%', height: '100%' }, defs); M.el('feTurbulence', { type: 'fractalNoise', baseFrequency: '.9', numOctaves: 2, seed: 4 }, grain); M.el('feColorMatrix', { values: '0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .1  0 0 0 .13 0' }, grain);
      const pat = M.el('pattern', { id: 'd-pat', width: 36, height: 36, patternUnits: 'userSpaceOnUse' }, defs); M.el('path', { d: star(12, 6), transform: 'translate(18 18)', fill: 'none', stroke: COPPER, 'stroke-width': 1.1, opacity: .55 }, pat); M.el('path', { d: 'M0 0L36 36M36 0L0 36', stroke: COPPER, 'stroke-width': .5, opacity: .22 }, pat);
      M.el('path', { d: gate, fill: '#f7efdc' }, svg);
      const gm = M.el('g', { 'clip-path': 'url(#d-clip)' }, svg);
      const baseG = ctx.drawBase(gm, proj, {
        casing: true,
        building: i => ({ fill: i % 3 ? '#ecdcb7' : '#e4d0a4', stroke: '#c7ae7b', sw: .8 }),
        road: (k) => k === 'footway' || k === 'steps' || k === 'pedestrian' || k === 'track' ? { stroke: '#dcc79a', w: .7, dash: '2 3', op: .8 } : k === 'service' ? { stroke: '#dcc79a', w: 1.2 } : ctx.MAJOR[k] ? { stroke: '#fbf4e2', casing: '#cdb381', cw: 2.4, w: k === 'motorway' ? 8 : 5 } : { stroke: '#fbf4e2', casing: '#d6bf8c', cw: 2, w: 3 },
      });
      ctx.rv(baseG, .35, 'rv-paper');
      const gOut = M.el('g', { class: 'd-out' }, gm), gBack = M.el('g', { class: 'd-back' }, gm), dO = ctx.pathD(ctx.R.out, proj), dB = ctx.pathD(ctx.R.back, proj);
      M.el('path', { d: dO, fill: 'none', stroke: '#fff9ea', 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .9 }, gOut);
      M.el('path', { d: dO, fill: 'none', stroke: COPPER, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .28 }, gOut);
      M.el('path', { d: dO, fill: 'none', stroke: COPPER, 'stroke-width': 4.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '9 5' }, gOut);
      M.along(proj, 'out', 64).forEach(a => M.el('path', { d: 'M-5 -5.5L3.5 0L-5 5.5', transform: `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${a.ang.toFixed(1)})`, fill: 'none', stroke: '#fff7e2', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gOut));
      M.el('path', { d: dB, fill: 'none', stroke: '#fff9ea', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .9 }, gBack);
      M.el('path', { d: dB, fill: 'none', stroke: GREEN, 'stroke-width': 4.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '.1 8' }, gBack);
      M.el('path', { d: dB, fill: 'none', stroke: GREEN, 'stroke-width': 1.4, 'stroke-linecap': 'round', opacity: .5 }, gBack);
      M.along(proj, 'back', 58, 26).forEach(a => M.el('path', { d: 'M4 -5L-4 0L4 5', transform: `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${a.ang.toFixed(1)})`, fill: 'none', stroke: GREEN, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gBack));
      ctx.revealPath(svg, gOut, dO, { w: 30, dur: 2.6, delay: 1.0 }); ctx.revealPath(svg, gBack, dB, { w: 30, dur: 2.4, delay: 2.9 });
      M.el('rect', { width: W, height: H, filter: 'url(#d-grain)', opacity: 1, 'pointer-events': 'none' }, gm);
      // الإطار: خطان نحاسيان وحزام هندسي
      M.el('path', { d: gate, fill: 'none', stroke: COPPER, 'stroke-width': 5 }, svg);
      const band = M.el('g', { 'clip-path': 'url(#d-clip)' }, svg); M.el('path', { d: gate, fill: 'none', stroke: 'url(#d-pat)', 'stroke-width': 34, opacity: 1 }, band);
      M.el('path', { d: gate, fill: 'none', stroke: '#8a4521', 'stroke-width': 2, transform: `translate(${W / 2} ${H / 2}) scale(.955 .955) translate(${-W / 2} ${-H / 2})`, opacity: .55 }, band);
      [[W / 2, 18]].forEach(([x, y]) => { const g = M.el('g', { transform: `translate(${x} ${y})` }, svg); M.el('path', { d: star(15, 7), fill: '#f7efdc', stroke: COPPER, 'stroke-width': 2 }, g); M.el('circle', { r: 3.2, fill: COPPER }, g); });
      // علامات الركوب والنزول (صفراء) مميّزة عن المعالم
      const s = proj(ctx.START), d = proj(ctx.DROP), gS = M.el('g', {}, svg);
      [[s, 'start'], [d, 'drop']].forEach(([p, k]) => { const g = M.el('g', { transform: `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})` }, gS); M.el('circle', { r: 15, fill: '#fff9ea', stroke: COPPER, 'stroke-width': 2.4 }, g); M.el('circle', { r: 9, fill: '#ffcb05', stroke: INK, 'stroke-width': 2 }, g); if (k === 'drop') M.el('path', { d: star(5, 2.4), fill: INK }, g); else M.el('circle', { r: 2.5, fill: INK }, g); });
      const obst = ctx.sample(ctx.R.out.concat(ctx.R.back).map(proj), 5).concat([s, d]);
      const labs = ctx.placeLabels({ proj, W, H, obstacles: obst, size: 12, blocked: [[0, 0, W, 64]],
        points: [{ text: 'الركوب: ' + S.boarding, anchor: s, size: 13, prefer: [[1, 1], [0, 1], [-1, 1], [1, 0]], gap: 22, style: { plate: GREEN, fill: '#fff', weight: 700, rx: 6 } },
          { text: S.destination, anchor: d, size: 14, prefer: [[0, -1], [1, -1], [-1, -1], [1, 0], [-1, 0]], gap: 24, style: { plate: COPPER, fill: '#fff8e8', weight: 800, rx: 6, plateStroke: '#7a3b17', plateSw: 1.5 } }],
        streets: ctx.streetLabelItems(proj, W, H, sc === 'sm' ? 6 : 11).map(i => ({ text: i.text, pts: i.pts, clear: 7 })) });
      ctx.rv(ctx.drawLabels(svg, labs.map(l => { if (l.kind === 'point' && l.text === S.destination) l.text = '★ ' + l.text; return l; }), { point: {}, street: { fill: '#6b5233', halo: '#f7efdc', haloW: 3.4, size: sc === 'sm' ? 11 : 12.5, weight: 600 } }), 3.4);
      const mv = M.el('g', { opacity: 0 }, svg); M.el('circle', { r: 14, fill: '#fff', stroke: COPPER, 'stroke-width': 3 }, mv); const tri = M.el('path', { d: 'M-4 -5L6 0L-4 5Z', fill: COPPER }, mv);
      const note = M.html('div', 'd-notes', '', mapw); note.appendChild(M.notesEl(ctx, '', { short: true }));
      root.appendChild(M.liveEl());
      ctx.on('mode', () => { const m = ctx.state.mode; gOut.style.opacity = m === 'back' ? .16 : 1; gBack.style.opacity = m === 'out' ? .16 : 1; mv.setAttribute('opacity', 0); });
      ctx.on('progress', L => { if (!L) return; const p = ctx.pointAt(L.dir, L.d), q = proj([p.x, p.y]); mv.setAttribute('transform', `translate(${q[0].toFixed(1)} ${q[1].toFixed(1)})`); tri.setAttribute('transform', `rotate(${(p.ang * 180 / Math.PI).toFixed(1)})`); tri.setAttribute('fill', L.dir === 'out' ? COPPER : GREEN); mv.firstChild.setAttribute('stroke', L.dir === 'out' ? COPPER : GREEN); mv.setAttribute('opacity', 1); });
    },
  });
})();
