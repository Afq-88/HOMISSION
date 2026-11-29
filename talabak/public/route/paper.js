/* ٣ — مدينة من ورق: مباني حقيقية مُصعَّدة كطبقات ورقية بمنظور مائل، والرحلة شريط ملوّن فوق السطح. زر «عرض علوي» يبسّط القراءة. */
(function () {
  'use strict';
  const M = window.MUB, S = window.MUB_SERVICE, RED = '#e5472b', TEAL = '#15907e', INK = '#2b2540';
  const PAL = [['#fbd9c4', '#e9b89d', '#f4c8ae'], ['#cfe9e4', '#a5cfc7', '#bcded8'], ['#f7e8b8', '#dcc785', '#ecd9a0'], ['#e3dcf4', '#bfb3e0', '#d2c8ec'], ['#fff6ea', '#e0d3bd', '#f0e5d1']];
  const hash = i => { let x = (i + 1) * 2654435761 >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; return (x ^ (x >>> 13)) >>> 0; };
  const lerp = (a, b, t) => a + (b - a) * t, ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  M.register('paper', {
    title: 'مدينة من ورق', rebuild: true,
    build(ctx) {
      const sc = M.sizeClass(ctx.host), W = sc === 'sm' ? 420 : sc === 'md' ? 760 : 1000, H = sc === 'sm' ? 560 : sc === 'md' ? 560 : 620;
      const root = M.html('section', 'pp-card sc-' + sc, '', ctx.host);
      const head = M.html('div', 'pp-head', `<div><span class="pp-eyebrow">${M.esc(S.title)}</span><h2>رحلة صغيرة… إلى فخر كبير</h2><p>من «${M.esc(S.boarding)}» إلى «${M.esc(S.destination)}» — مدينة مصنوعة من ورق، وطريق قصير يصلك.</p></div>`, root);
      const bar = M.html('div', 'pp-bar', '', root); bar.appendChild(M.controls(ctx, 'pp-ctl'));
      const view = M.html('button', 'mub-btn pp-view', '<i aria-hidden="true">⬒</i><span>عرض علوي</span>', bar); view.type = 'button'; const startTop = sc === 'sm' && ctx.opts.tilt !== true; view.setAttribute('aria-pressed', String(startTop)); if (startTop) view.querySelector('span').textContent = 'عرض مجسّم';
      const stage = M.html('div', 'pp-stage', '', root);
      const svg = M.el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'مجسم ورقي لمسار ' + M.mapName(ctx), class: 'pp-svg' }, stage);
      const defs = M.el('defs', {}, svg), gr = M.el('linearGradient', { id: 'pp-bg', x1: 0, y1: 0, x2: 0, y2: 1 }, defs); M.el('stop', { offset: 0, 'stop-color': '#eef3f0' }, gr); M.el('stop', { offset: 1, 'stop-color': '#dfe7e2' }, gr);
      const sh = M.el('filter', { id: 'pp-sh', x: '-20%', y: '-20%', width: '140%', height: '150%' }, defs); M.el('feGaussianBlur', { stdDeviation: 5 }, sh);
      const sh2 = M.el('filter', { id: 'pp-sh2', x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs); M.el('feGaussianBlur', { stdDeviation: 2 }, sh2);
      const grain = M.el('filter', { id: 'pp-grain', x: 0, y: 0, width: '100%', height: '100%' }, defs); M.el('feTurbulence', { type: 'fractalNoise', baseFrequency: '.8', numOctaves: 2, seed: 9 }, grain); M.el('feColorMatrix', { values: '0 0 0 0 .3  0 0 0 0 .3  0 0 0 0 .3  0 0 0 .09 0' }, grain);
      M.el('rect', { width: W, height: H, fill: 'url(#pp-bg)' }, svg);
      const top = M.fit(ctx.routePts(), W, H, { l: 10, r: 10, t: 10, b: 10 });
      const CX = W / 2, CY = H / 2, TH = -0.36, KY = 0.56; // دوران وانضغاط المنظور
      let u = sc === 'sm' && ctx.opts.tilt !== true ? 1 : 0, sf = 1, ox = 0, oy = 0, kpx = top.k; // الهاتف: يبدأ بالعرض العلوي لسهولة القراءة
      const raw = m => { const q = top(m), x = q[0] - CX, y = q[1] - CY, th = TH * (1 - u), c = Math.cos(th), s = Math.sin(th), ky = lerp(KY, 1, u); return [x * c - y * s, (x * s + y * c) * ky]; };
      const tilt = (m, hgt) => { const r = raw(m); return [r[0] * sf + ox, r[1] * sf + oy - (hgt || 0) * (1 - u * .85)]; };
      const proj = Object.assign(m => tilt(m, 0), { k: top.k, visible: (m, sl) => { const q = tilt(m, 0); return q[0] > -sl && q[0] < W + sl && q[1] > -sl && q[1] < H + sl; } });
      function setView() { // يضبط القياس والإزاحة ليتسع اللوح كاملًا (مهما كان الدوران) داخل اللوحة
        const cs = sheet.map(raw), lift = 44 * (1 - u), xs = cs.map(c => c[0]), ys = cs.map(c => c[1]), minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
        const mx = sc === 'sm' ? 12 : 16, pt = sc === 'sm' ? 112 : 70, pb = sc === 'sm' ? 96 : 54, bw = maxx - minx, bh = maxy - miny + lift + 14;
        sf = Math.min((W - 2 * mx) / bw, (H - pt - pb) / bh); ox = W / 2 - (minx + maxx) / 2 * sf; oy = pt + (H - pt - pb) / 2 - ((miny - lift) + maxy + 14) / 2 * sf; kpx = top.k * sf;
      }
      // سطح اللوح الورقي: مستطيل بالمتر حول المسار
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; ctx.routePts().forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
      const mg = sc === 'sm' ? 55 : 80; x0 -= mg; y0 -= mg; x1 += mg; y1 += mg;
      const sheet = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], inSheet = (p, e = 0) => p[0] > x0 + e && p[0] < x1 - e && p[1] > y0 + e && p[1] < y1 - e;
      const bl = ctx.BLD.map((b, i) => { let cx = 0, cy = 0; b.forEach(p => { cx += p[0]; cy += p[1]; }); cx /= b.length; cy /= b.length; const hh = hash(i); return { b, cx, cy, h: 5 + (hh % 17) * 1.15, pal: PAL[(hh >>> 5) % PAL.length], i }; }).filter(o => inSheet([o.cx, o.cy], 6));
      const g = M.el('g', {}, svg), gGround = M.el('g', {}, g), gRoute = M.el('g', {}, g), gLab = M.el('g', {}, g), gMove = M.el('g', {}, g);
      let grow = (M.reduced() || ctx.host.classList.contains('mub-in')) ? 1 : 0, rp = grow; // مدخل العرض: نمو المباني ثم رسم الشريط
      const backOut = t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
      const f1 = n => n.toFixed(1), pts = a => a.map(q => f1(q[0]) + ',' + f1(q[1])).join(' ');
      function drawGround() {
        let s = '';
        const T = sheet.map(p => tilt(p, 0)), thick = 14 * (1 - u) + 3;
        s += `<polygon points="${pts(T.map(q => [q[0] + 6 * (1 - u), q[1] + 26 * (1 - u) + 8]))}" fill="#27413a" opacity=".28" filter="url(#pp-sh)"/>`;
        for (let i = 0; i < 4; i++) { const a = T[i], b = T[(i + 1) % 4]; if ((b[0] - a[0]) * 0 + 1) s += `<polygon points="${pts([a, b, [b[0], b[1] + thick], [a[0], a[1] + thick]])}" fill="${i % 2 ? '#c9bfa9' : '#b6ab92'}"/>`; }
        s += `<polygon points="${pts(T)}" fill="#f6efe0"/>`;
        s += `<clipPath id="pp-clip"><polygon points="${pts(T)}"/></clipPath><g clip-path="url(#pp-clip)">`;
        const cut = (k) => k === 'footway' || k === 'steps' || k === 'pedestrian' || k === 'track' ? null : k === 'service' ? [1.6, '#e4e0d6'] : ctx.MAJOR[k] ? [k === 'motorway' ? 11 : 7.5, '#dfe5e8'] : [4.4, '#e6eaea'];
        ctx.ROADS.forEach(r => { const c = cut(r.k); if (!c) return; const d = ctx.pathD(r.m, proj); s += `<path d="${d}" fill="none" stroke="#bfb7a3" stroke-width="${f1(c[0] + 1.6)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 ${f1(1.6 * (1 - u))})"/><path d="${d}" fill="none" stroke="${c[1]}" stroke-width="${f1(c[0])}" stroke-linecap="round" stroke-linejoin="round"/>`; });
        s += '</g>';
        // مباني: من الخلف للأمام
        const arr = bl.map(o => ({ o, y: tilt([o.cx, o.cy], 0)[1] })).sort((a, b) => a.y - b.y);
        for (let ai = 0; ai < arr.length; ai++) { const o = arr[ai].o;
          const gt = Math.max(0, Math.min(1, grow * 1.9 - (ai / arr.length) * 0.9)), hg = gt <= 0 ? 0 : backOut(gt);
          if (grow <= 0) continue;
          const hpx = o.h * kpx * 0.55 * hg, base = o.b.map(p => tilt(p, 0)), roof = o.b.map(p => tilt(p, hpx)), n = o.b.length;
          if (u < .98) { s += `<polygon points="${pts(base.map(q => [q[0] + 3 * (1 - u), q[1] + 2.5 * (1 - u)]))}" fill="#3c4b44" opacity=".16"/>`;
            for (let i = 0; i < n - 1; i++) { const a = base[i], b = base[i + 1], ra = roof[i], rb = roof[i + 1]; const face = (b[0] - a[0]) * 1 + 0; s += `<polygon points="${pts([a, b, rb, ra])}" fill="${(b[0] > a[0]) ? o.pal[1] : o.pal[2]}" stroke="${o.pal[1]}" stroke-width=".4"/>`; } }
          s += `<polygon points="${pts(roof)}" fill="${o.pal[0]}" stroke="${o.pal[1]}" stroke-width="${u < .98 ? .6 : .8}"/>`;
        }
        s += `<polygon points="${pts(T)}" fill="url(#pp-grainfill)" opacity="0"/>`;
        gGround.innerHTML = s;
      }
      function ribbon(dir, col, dashed) {
        const frac = dir === 'out' ? Math.min(1, rp * 1.6) : Math.max(0, Math.min(1, (rp - .55) * 2.2)); if (frac <= 0) return '';
        const src = [], tot = frac * ctx.LEN[dir]; for (let i = 0; i < ctx.R[dir].length; i++) { if (ctx.C[dir][i] <= tot) src.push(ctx.R[dir][i]); else { const q = ctx.pointAt(dir, tot); src.push([q.x, q.y]); break; } }
        if (src.length < 2) return '';
        const P = src.map(m => tilt(m, 7 * kpx * 0.55)), d = 'M' + P.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L'), lift = (1 - u);
        let s = `<path d="${d}" fill="none" stroke="#1d3a33" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity=".25" filter="url(#pp-sh2)" transform="translate(0 ${f1(14 * lift + 3)})"/>`;
        s += `<path d="${d}" fill="none" stroke="#fff" stroke-width="${dashed ? 9 : 12}" stroke-linecap="round" stroke-linejoin="round"/>`;
        s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${dashed ? 5.4 : 8}" stroke-linecap="round" stroke-linejoin="round" ${dashed ? 'stroke-dasharray="12 7"' : ''}/>`;
        M.along(top, dir, dashed ? 58 : 66, dashed ? 24 : 30).filter(a => a.d <= tot).forEach(a => { const m = [ctx.pointAt(dir, a.d).x, ctx.pointAt(dir, a.d).y], q = tilt(m, 7 * kpx * 0.55), p2 = ctx.pointAt(dir, Math.min(ctx.LEN[dir], a.d + 4)), q2 = tilt([p2.x, p2.y], 7 * kpx * 0.55), ang = Math.atan2(q2[1] - q[1], q2[0] - q[0]) * 180 / Math.PI;
          s += `<path d="${dashed ? 'M4 -4.6L-3.4 0L4 4.6' : 'M-4.6 -5L3.4 0L-4.6 5'}" transform="translate(${f1(q[0])} ${f1(q[1])}) rotate(${f1(ang)})" fill="none" stroke="${dashed ? '#fff' : '#fff'}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`; });
        return s;
      }
      function pin(m, col, label, lab) { const q0 = tilt(m, 0), q1 = tilt(m, 26 * (1 - u) + 6), R = 13;
        return `<ellipse cx="${f1(q0[0])}" cy="${f1(q0[1] + 2)}" rx="9" ry="${f1(4 + 3 * u)}" fill="#1d3a33" opacity=".35"/><path d="M${f1(q0[0])} ${f1(q0[1])}L${f1(q1[0])} ${f1(q1[1])}" stroke="${INK}" stroke-width="2.6"/>` +
          `<g transform="translate(${f1(q1[0])} ${f1(q1[1] - R)})"><path d="M0 ${R + 8}C-${R * 1.7} ${R * .2} -${R} -${R} 0 -${R}S${R * 1.7} ${R * .2} 0 ${R + 8}Z" transform="translate(0 -${R * .05}) scale(.9)" fill="${col}" stroke="${INK}" stroke-width="2.4"/><circle r="5" cy="2" fill="${INK}"/>${lab === 'drop' ? '<path d="M0 -3.6l1.1 2.4 2.6.3-1.9 1.8.5 2.6L0 3.1l-2.3 1.3.5-2.6-1.9-1.8 2.6-.3z" transform="translate(0 2) scale(.8)" fill="#ffcb05"/>' : ''}</g>`; }
      function drawRoute() { const m = ctx.state.mode; gRoute.innerHTML = `<g style="opacity:${m === 'back' ? .18 : 1};transition:opacity .4s">${ribbon('out', RED, false)}</g><g style="opacity:${m === 'out' ? .18 : 1};transition:opacity .4s">${ribbon('back', TEAL, true)}</g>` + (grow > .5 ? pin(ctx.START, '#ffcb05', '', 'start') : '') + (rp > .97 ? pin(ctx.DROP, '#ffcb05', '', 'drop') : ''); }
      function labels() {
        gLab.innerHTML = ''; const s = proj(ctx.START), d = proj(ctx.DROP), s1 = tilt(ctx.START, 38 * (1 - u)), d1 = tilt(ctx.DROP, 38 * (1 - u));
        const obst = ctx.sample(ctx.R.out.concat(ctx.R.back).map(m => tilt(m, 7 * kpx * .55)), 5).concat([s1, d1]);
        const polyT = sheet.map(q => tilt(q, 0)), inPoly = pt => { let c = false; for (let i = 0, j = 3; i < 4; j = i++) { const a = polyT[i], b = polyT[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
        const labs = ctx.placeLabels({ proj: Object.assign(proj, { k: top.k }), W, H, accept: inPoly, obstacles: obst, size: 12, blocked: [[0, 0, W, 8]],
          points: [{ text: 'الركوب: ' + S.boarding, anchor: s1, size: 13, prefer: [[1, 1], [0, 1], [-1, 1], [1, 0]], gap: 14, style: { plate: '#fff', plateStroke: INK, plateSw: 2, fill: INK, weight: 700, rx: 7 } },
            { text: S.destination, anchor: d1, size: 14, prefer: [[0, -1], [1, -1], [-1, -1], [1, 0], [-1, 0]], gap: 16, style: { plate: '#ffcb05', plateStroke: INK, plateSw: 2, fill: INK, weight: 800, rx: 7 } }],
          streets: ctx.streetLabelItems(Object.assign(proj, { visible: m => inSheet(m, 6) }), W, H, sc === 'sm' ? 5 : 9).map(i => ({ text: i.text, pts: i.pts, clear: 8 })) });
        ctx.drawLabels(gLab, labs, { point: {}, street: { fill: '#4a5b57', halo: '#f6efe0', haloW: 3.6, size: sc === 'sm' ? 10.5 : 12, weight: 600 } });
      }
      const redraw = (withLabels) => { setView(); drawGround(); drawRoute(); if (withLabels) labels(); else gLab.innerHTML = ''; place(); };
      // العلامة المتحركة
      const mvG = M.el('g', { opacity: 0 }, gMove); let lastL = null;
      function place() { if (!lastL) { mvG.setAttribute('opacity', 0); return; } const p = ctx.pointAt(lastL.dir, lastL.d), q = tilt([p.x, p.y], 7 * kpx * .55 + 8); mvG.innerHTML = `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="13" fill="#fff" stroke="${lastL.dir === 'out' ? RED : TEAL}" stroke-width="4"/><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="4.5" fill="${INK}"/>`; mvG.setAttribute('opacity', 1); }
      redraw(grow >= 1);
      const foot = M.html('div', 'pp-foot', '', root); const cap = M.html('div', 'mub-caption pp-cap', '', foot); M.bindCaption(ctx, cap); foot.appendChild(M.legendEl('pp-leg', { out: RED, back: TEAL, ow: 5, bw: 4 }));
      foot.appendChild(M.factsEl(ctx, 'pp-facts')); foot.appendChild(M.notesEl(ctx, 'pp-notes', { short: sc === 'sm' })); root.appendChild(M.liveEl());
      // تبديل العرض
      let anim = null; const setTop = on => { const to = on ? 1 : 0, from = u; view.setAttribute('aria-pressed', String(on)); view.querySelector('span').textContent = on ? 'عرض مجسّم' : 'عرض علوي'; if (anim) cancelAnimationFrame(anim);
        if (M.reduced()) { u = to; redraw(true); return; } const t0 = performance.now(); gLab.innerHTML = ''; const step = now => { const t = Math.min(1, (now - t0) / 750); u = lerp(from, to, ease(t)); redraw(false); if (t < 1) anim = requestAnimationFrame(step); else { anim = null; redraw(true); } }; anim = requestAnimationFrame(step); };
      view.onclick = () => setTop(u < .5);
      ctx.on('intro', () => { if (grow >= 1) return; const t0 = performance.now(); gLab.innerHTML = ''; const step = now => { const t = now - t0; grow = Math.min(1, t / 1900); rp = Math.max(0, Math.min(1, (t - 1100) / 2600)); redraw(false); if (rp < 1 || grow < 1) requestAnimationFrame(step); else { grow = rp = 1; redraw(true); gLab.style.animation = 'mub-fade .8s both'; } }; requestAnimationFrame(step); });
      if (sc === 'sm' && ctx.opts.top !== false) { /* الهاتف: يبدأ مجسّمًا ويتيح العرض العلوي بزر واضح */ }
      ctx.on('mode', () => { drawRoute(); lastL = null; place(); });
      ctx.on('progress', L => { lastL = L; place(); });
    },
  });
})();
