/* خط المباركية — النواة المشتركة للنماذج الخمسة: الإسقاط، رسم الخريطة، مواضع التسميات، التحكم بالاتجاه، ومعاينة الرحلة.
   كل نموذج يسجّل نفسه بـ MUB.register(name, {title, build}) ثم يُركَّب في أي عنصر: <div data-mub="pulse"></div> أو MUB.mount(el, 'pulse').
   لا يعتمد على مكتبات خارجية، ولا يفرض قائمة تنقل أو واجهة موقع. */
(function () {
  'use strict';
  const D = window.MUB_DATA, NS = 'http://www.w3.org/2000/svg';
  const LAT0 = 29.37, LON0 = 47.978, KX = Math.cos(LAT0 * Math.PI / 180) * 111320, KY = 110574; // متر لكل درجة
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ترجمة: تعتمد على I18N الموقع إن وُجد (نص عربي = المفتاح)، وإلا يبقى النص كما هو (صفحة النماذج المستقلة)
  const T = (s, p) => (window.I18N ? I18N.t(s, p) : (p ? String(s).replace(/\{(\w+)\}/g, (m, k) => (p[k] != null ? p[k] : m)) : s));
  const isAr = () => !window.I18N || I18N.lang() === 'ar';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); if (attrs) for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const html = (tag, cls, inner, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (inner != null) e.innerHTML = inner; if (parent) parent.appendChild(e); return e; };
  const toM = c => [(c[0] - LON0) * KX, -(c[1] - LAT0) * KY]; // متر محلي، y للأسفل (شمال للأعلى)

  // ---------- بيانات المسار ----------
  const R = { out: D.out.map(toM), back: D.back.map(toM) };
  const cum = pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return c; };
  const C = { out: cum(R.out), back: cum(R.back) };
  const LEN = { out: C.out[C.out.length - 1], back: C.back[C.back.length - 1] };
  const START = toM(D.start), DROP = toM(D.drop);
  function pointAt(dir, d) {
    const pts = R[dir], c = C[dir]; d = Math.max(0, Math.min(LEN[dir], d)); let i = 1; while (i < c.length - 1 && c[i] < d) i++;
    const t = (d - c[i - 1]) / ((c[i] - c[i - 1]) || 1), a = pts[i - 1], b = pts[i];
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }
  const runAt = (dir, d) => D.runs[dir].find(r => d >= r.from && d <= r.to) || D.runs[dir][D.runs[dir].length - 1];
  const streetName = r => r && (isAr() ? (r.ar || '') : (r.en || r.ar || ''));

  // ---------- الإسقاط على لوح عرض ----------
  // pts: نقاط (متر) يجب أن تتسع داخل اللوح مع هامش؛ opts.pad = {t,r,b,l}
  function fit(pts, W, H, pad) {
    const p = Object.assign({ t: 40, r: 40, b: 40, l: 40 }, pad || {});
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const aw = W - p.l - p.r, ah = H - p.t - p.b, k = Math.min(aw / (x1 - x0), ah / (y1 - y0));
    const ox = p.l + (aw - (x1 - x0) * k) / 2 - x0 * k, oy = p.t + (ah - (y1 - y0) * k) / 2 - y0 * k;
    const f = m => [m[0] * k + ox, m[1] * k + oy]; f.k = k; f.W = W; f.H = H; f.ox = ox; f.oy = oy;
    f.visible = (m, slack = 0) => { const q = f(m); return q[0] > -slack && q[0] < W + slack && q[1] > -slack && q[1] < H + slack; };
    return f;
  }
  const routePts = () => R.out.concat(R.back);
  const pathD = (pts, proj, close) => { let s = ''; for (let i = 0; i < pts.length; i++) { const q = proj(pts[i]); s += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } return s + (close ? 'Z' : ''); };
  const ROADS = D.roads.map(r => ({ m: r.c.map(toM), k: r.k, n: r.n })), BLD = D.buildings.map(b => b.map(toM));
  const MAJOR = { motorway: 1, primary: 1, secondary: 1, tertiary: 1, motorway_link: 1, primary_link: 1, secondary_link: 1, tertiary_link: 1 };

  // ---------- رسم الأساس بحسب سمة ----------
  // theme: {road:(k)=>({stroke,w,dash,op,casing}), roadOrder:[classes], building:(i)=>({fill,stroke,sw,op}), skip:(k)=>bool}
  const ORDER = ['footway', 'steps', 'pedestrian', 'track', 'service', 'unclassified', 'residential', 'tertiary_link', 'tertiary', 'secondary_link', 'secondary', 'primary_link', 'primary', 'motorway_link', 'motorway'];
  function drawBase(parent, proj, theme) {
    const g = el('g', { class: 'mub-base' }, parent), gb = el('g', { class: 'mub-buildings' }, g), gr = el('g', { class: 'mub-roads' }, g);
    BLD.forEach((b, i) => { const s = theme.building(i, b); if (!s) return; el('path', { d: pathD(b, proj, true), fill: s.fill, stroke: s.stroke || 'none', 'stroke-width': s.sw || 0, opacity: s.op == null ? 1 : s.op }, gb); });
    const byK = {}; ROADS.forEach(r => (byK[r.k] = byK[r.k] || []).push(r));
    const cas = theme.casing ? el('g', {}, gr) : null, body = el('g', {}, gr);
    for (const k of ORDER) for (const r of (byK[k] || [])) {
      const s = theme.road(k, r); if (!s) continue; const d = pathD(r.m, proj);
      if (s.casing && cas) el('path', { d, fill: 'none', stroke: s.casing, 'stroke-width': (s.w || 1) + (s.cw || 2), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: s.op == null ? 1 : s.op }, cas);
      el('path', { d, fill: 'none', stroke: s.stroke, 'stroke-width': s.w || 1, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': s.dash || null, opacity: s.op == null ? 1 : s.op }, body);
    }
    return g;
  }

  // ---------- تسميات بلا تداخل ----------
  const measureCtx = document.createElement('canvas').getContext('2d');
  const measure = (text, size, weight, family) => { measureCtx.font = `${weight || 600} ${size}px ${family || '"IBM Plex Sans Arabic", "Segoe UI", Tahoma, sans-serif'}`; return measureCtx.measureText(text).width; };
  // مستطيل مُدار: {cx,cy,w,h,a}؛ تقاطع بالـSAT
  const corners = r => { const c = Math.cos(r.a), s = Math.sin(r.a), hw = r.w / 2, hh = r.h / 2; return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(p => [r.cx + p[0] * c - p[1] * s, r.cy + p[0] * s + p[1] * c]); };
  function overlap(A, B) {
    const pa = corners(A), pb = corners(B);
    for (const poly of [pa, pb]) for (let i = 0; i < 4; i++) {
      const p = poly[i], q = poly[(i + 1) % 4], nx = -(q[1] - p[1]), ny = q[0] - p[0];
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (const v of pa) { const t = v[0] * nx + v[1] * ny; a0 = Math.min(a0, t); a1 = Math.max(a1, t); }
      for (const v of pb) { const t = v[0] * nx + v[1] * ny; b0 = Math.min(b0, t); b1 = Math.max(b1, t); }
      if (a1 < b0 || b1 < a0) return false;
    }
    return true;
  }
  function hitsPoints(r, pts, pad) { const c = Math.cos(-r.a), s = Math.sin(-r.a); for (const p of pts) { const dx = p[0] - r.cx, dy = p[1] - r.cy, x = dx * c - dy * s, y = dx * s + dy * c; if (Math.abs(x) < r.w / 2 + pad && Math.abs(y) < r.h / 2 + pad) return true; } return false; }
  const sample = (pts, step) => { const out = []; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / step)); for (let j = 0; j <= n; j++) out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } return out; };
  const inBounds = (r, W, H, m) => corners(r).every(p => p[0] > m && p[0] < W - m && p[1] > m && p[1] < H - m);

  // يضع تسميات على امتداد شوارع (مع دوران) وتسميات نقاط (أفقية) دون تداخل مع المسار ولا مع بعضها
  function placeLabels(o) {
    const { proj, W, H, streets = [], points = [], obstacles = [], size = 13, weight = 600, margin = 6, pad = 5, blocked = [], accept = null } = o;
    const placed = blocked.map(b => ({ cx: b[0] + b[2] / 2, cy: b[1] + b[3] / 2, w: b[2], h: b[3], a: 0 })), out = [];
    for (const p of points) { // نقاط: مواضع مرشّحة حول المرساة بحسب التفضيل
      const ln = String(p.text).split('\n'), w = Math.max(...ln.map(t => measure(t, p.size || size + 1, 800))) + 18, h = ln.length * ((p.size || size + 1) + 3) + 11, a = p.anchor, base = p.gap == null ? 16 : p.gap;
      const dirs = p.prefer || [[0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]];
      let best = null;
      for (const dist of [base, base + 12, base + 26, base + 44]) { for (const d of dirs) {
        const n = Math.hypot(d[0], d[1]), r = { cx: a[0] + d[0] / n * (dist + (Math.abs(d[0]) * w / 2)), cy: a[1] + d[1] / n * (dist + (Math.abs(d[1]) * h / 2)), w, h, a: 0 };
        if (!inBounds(r, W, H, margin) || (accept && !corners(r).every(accept)) || placed.some(q => overlap(r, q)) || hitsPoints(r, obstacles, 2)) continue; best = r; break; } if (best) break; }
      if (!best) best = { cx: Math.min(W - w / 2 - margin, Math.max(w / 2 + margin, a[0])), cy: Math.max(h / 2 + margin, a[1] - base - h / 2), w, h, a: 0, forced: true };
      placed.push(best); out.push(Object.assign({ kind: 'point', box: best, anchor: a }, p));
    }
    for (const s of streets) { // شوارع: دوران بمحاذاة الشارع، وإزاحة عمودية
      const px = s.pts.map(m => proj(m)), samp = sample(px, 6), w = measure(s.text, size, weight) + 8, h = size + 6; let best = null;
      const idx = [0.5, 0.38, 0.62, 0.26, 0.74, 0.14, 0.86].map(t => Math.floor(t * (samp.length - 1)));
      outer: for (const i of idx) { const a = samp[Math.max(0, i - 4)], b = samp[Math.min(samp.length - 1, i + 4)]; let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
        for (const off of [0, 1, -1]) { const nx = -Math.sin(ang), ny = Math.cos(ang), d = off * (h / 2 + (s.clear || 6)), r = { cx: samp[i][0] + nx * d, cy: samp[i][1] + ny * d, w, h, a: ang };
          if (!inBounds(r, W, H, margin) || (accept && !corners(r).every(accept)) || placed.some(q => overlap(r, q)) || hitsPoints(r, obstacles, 1)) continue; best = r; break outer; } }
      if (best) { placed.push(best); out.push({ kind: 'street', text: s.text, box: best, major: s.major }); }
    }
    return out;
  }
  // يرسم نتائج placeLabels: لكل تسمية خلفية هالة (halo) ونص
  function drawLabels(parent, labels, st) {
    const g = el('g', { class: 'mub-labels', 'font-family': '"IBM Plex Sans Arabic","Segoe UI",Tahoma,sans-serif' }, parent);
    for (const L of labels) {
      const b = L.box, deg = b.a * 180 / Math.PI, isP = L.kind === 'point', s = isP ? (L.style || st.point) : st.street;
      const grp = el('g', { transform: `translate(${b.cx.toFixed(1)} ${b.cy.toFixed(1)}) rotate(${deg.toFixed(1)})`, class: isP ? 'mub-lbl pt' : 'mub-lbl st' }, g);
      if (isP && s.plate) el('rect', { x: -b.w / 2, y: -b.h / 2, width: b.w, height: b.h, rx: s.rx == null ? b.h / 2 : s.rx, fill: s.plate, stroke: s.plateStroke || 'none', 'stroke-width': s.plateSw || 0 }, grp);
      const t = el('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', y: 1, 'font-size': isP ? (L.size || 14) : st.size, 'font-weight': s.weight || 600, fill: s.fill, direction: 'rtl' }, grp);
      if (!(isP && s.plate) && s.halo) { t.setAttribute('stroke', s.halo); t.setAttribute('stroke-width', s.haloW || 3.5); t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke-linejoin', 'round'); }
      const lines = String(L.text).split('\n'); if (lines.length > 1 && isP) { const fs = L.size || 14; t.removeAttribute('dominant-baseline'); t.setAttribute('y', 0); lines.forEach((ln, i) => { const ts = el('tspan', { x: 0, y: ((i - (lines.length - 1) / 2) * (fs + 3) + fs * .36).toFixed(1) }, t); ts.textContent = ln; }); } else t.textContent = L.text;
    }
    return g;
  }

  // أسماء الشوارع الخلفية المعروفة + شوارع المسار
  function streetLabelItems(proj, W, H, extraMajor) {
    const byName = {}; ROADS.forEach(r => { if (!r.n || !D.names_ar[r.n] || !MAJOR[r.k] && r.k !== 'residential') return; const vis = r.m.filter(p => proj.visible(p, -10)).length; if (vis < 2) return; const len = cum(r.m); const L = len[len.length - 1]; (byName[r.n] = byName[r.n] || []).push({ r, L, vis }); });
    const onRoute = new Set([].concat(D.runs.out, D.runs.back).map(r => r.en)), items = [];
    for (const n in byName) { const best = byName[n].sort((a, b) => b.vis * b.L - a.vis * a.L)[0]; items.push({ text: isAr() ? D.names_ar[n].replace('شارع ', '') : n.replace(/ (Street|Road|Avenue)$/, ''), pts: best.r.m, major: onRoute.has(n), n }); }
    items.sort((a, b) => (b.major - a.major) || (b.pts.length - a.pts.length));
    return items.slice(0, extraMajor == null ? 14 : extraMajor);
  }

  // ---------- المعلومات القابلة للتحديث ----------
  const S = window.MUB_SERVICE;
  const FACTS = () => [
    { k: 'free', ic: '🆓', t: S.free ? T('خدمة مجانية') : T('برسوم') },
    { k: 'stop', ic: '🚏', t: T(S.boardingNote), strong: true },
    { k: 'dur', ic: '⏱', t: T('مدة الرحلة {n} دقائق', { n: T(S.durationMin) }), src: true },
    { k: 'freq', ic: '🔁', t: T('رحلة كل {n} دقيقة', { n: T(S.everyMin) }), src: true },
    { k: 'first', ic: '🌤', t: T('أول رحلة {t} من {f}', { t: T(S.first.time), f: T(S.first.from) }), src: true },
    { k: 'last', ic: '🌙', t: T('آخر رحلة {t}', { t: T(S.last.time) }), note: S.last.note ? T(S.last.note) : S.last.note, src: true },
    { k: 'bus', ic: '🚌', t: S.bus.map(x => T(x)).join(' · ') },
  ];
  const DIRS = { get out() { return T('الذهاب'); }, get back() { return T('العودة'); }, get both() { return T('الرحلة كاملة'); } };
  const pct = n => n + (isAr() ? '٪' : '%');
  const fmtKm = m => (m < 1000 ? Math.round(m / 10) * 10 + ' ' + T('م') : (m / 1000).toFixed(1).replace('.', isAr() ? '٫' : '.') + ' ' + T('كم'));

  // ---------- التسجيل والتركيب ----------
  const designs = {};
  function register(name, def) { designs[name] = def; }

  // ---------- مدخل العرض: يبدأ عند ظهور الخريطة على الشاشة (مرة واحدة) ----------
  let uid = 0;
  function whenVisible(host, cb) {
    let done = false, io = null; const go = () => { if (done) return; done = true; io && io.disconnect(); host.classList.add('mub-in'); cb && cb(); };
    if (reduced() || !window.IntersectionObserver) return go();
    // نراقب لوح الخريطة نفسه (لا القسم كله): على الهاتف يكون القسم أطول من الشاشة فلا يبلغ نسبة الظهور المطلوبة أبدًا
    const target = host.querySelector('svg') || host;
    io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) setTimeout(go, 80); }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }); io.observe(target);
    const r = target.getBoundingClientRect(); if (r.top < innerHeight * .9 && r.bottom > 0) setTimeout(go, 120); // ظاهر أصلًا
    setTimeout(go, 5000);
  }
  // يكشف مسارًا تدريجيًا بقناع يُرسم على امتداد الخط، ويُحرَّك برمجيًا (rAF) لا بـCSS: أنيميشن CSS داخل <mask> لا يعمل في Safari/iOS
  function revealPath(svg, target, d, o) {
    if (reduced()) return null;
    const vb = svg.viewBox.baseVal, id = 'mubm' + (++uid), defs = svg.querySelector('defs') || el('defs', {}, svg);
    const m = el('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: vb.width, height: vb.height }, defs);
    const p = el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': (o && o.w) || 36, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1000, 'stroke-dasharray': '1000 1000', 'stroke-dashoffset': 1000 }, m);
    target.setAttribute('mask', `url(#${id})`);
    (svg.__rev = svg.__rev || []).push({ p, target, m, dur: ((o && o.dur) || 2.2) * 1000, delay: ((o && o.delay) || 0.5) * 1000 });
    return p;
  }
  function playReveals(host) {
    host.querySelectorAll('svg').forEach(svg => (svg.__rev || []).forEach(r => {
      const t0 = performance.now() + r.delay, ease = t => 1 - Math.pow(1 - t, 3);
      const step = now => { const t = Math.max(0, Math.min(1, (now - t0) / r.dur)); r.p.setAttribute('stroke-dashoffset', (1000 * (1 - ease(t))).toFixed(1)); if (t < 1) requestAnimationFrame(step); else { r.target.removeAttribute('mask'); r.m.remove(); } };
      requestAnimationFrame(step);
    })); }
  const rv = (node, delay, cls) => { if (node) { node.classList.add(cls || 'rv'); node.style.setProperty('--rd', (delay || 0) + 's'); } return node; };

  function mount(host, name, opts) {
    const def = designs[name]; if (!def) { host.textContent = 'تصميم غير معروف: ' + name; return null; }
    host.classList.add('mub', 'mub-' + name); host.setAttribute('dir', window.I18N ? I18N.dir() : 'rtl'); host.setAttribute('lang', window.I18N ? I18N.lang() : 'ar'); host.innerHTML = '';
    const ctx = makeCtx(host, name, opts || {}); host.__mub = ctx;
    const ready = (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]) : Promise.resolve());
    ready.then(() => { def.build(ctx); ctx.emit('mode'); wire(ctx); watchSize(ctx, def); host.classList.remove('mub-in'); whenVisible(host, () => { ctx.emit('intro'); playReveals(host); }); });
    return ctx;
  }

  function makeCtx(host, name, opts) {
    const ctx = {
      host, name, opts, data: D, service: S, R, C, LEN, START, DROP, fit, routePts, pathD, el, html, esc, toM, pointAt, runAt, drawBase, revealPath, rv, placeLabels, drawLabels, streetLabelItems, sample, measure, FACTS, DIRS, fmtKm, reduced, ROADS, BLD, MAJOR, cum,
      state: { mode: opts.mode || 'both', tracking: false, prog: 0, dir: null }, subs: {},
      on(ev, fn) { (this.subs[ev] = this.subs[ev] || []).push(fn); return this; }, emit(ev, a) { (this.subs[ev] || []).forEach(f => f(a)); },
      setMode(m) { if (!DIRS[m]) return; this.stopTrack(); this.state.mode = m; this.state.prog = 0; this.state.dir = null; this.emit('mode', m); this.emit('progress', null); },
      seq() { return this.state.mode === 'both' ? ['out', 'back'] : [this.state.mode]; },
      total() { return this.seq().reduce((s, d) => s + LEN[d], 0); },
      locate(p) { let rem = p; for (const d of this.seq()) { if (rem <= LEN[d] + 1e-6) return { dir: d, d: Math.max(0, rem) }; rem -= LEN[d]; } const d = this.seq().slice(-1)[0]; return { dir: d, d: LEN[d] }; },
      stopTrack() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = null; if (this.state.tracking) { this.state.tracking = false; this.emit('tracking', false); } },
      startTrack() {
        if (this.state.tracking) return this.stopTrack();
        const total = this.total();
        if (reduced()) { // بلا حركة: كل ضغطة تقفز إلى نهاية المقطع (الشارع) التالي
          const stops = []; let off = 0; for (const d of this.seq()) { for (const r of D.runs[d]) stops.push(off + r.to); off += LEN[d]; }
          const nx = stops.find(s => s > this.state.prog + 1) ; this.state.prog = nx == null ? 0 : nx; const L = this.locate(this.state.prog); this.state.dir = L.dir; this.emit('progress', L); return;
        }
        this.state.tracking = true; if (this.state.prog >= total - 1) this.state.prog = 0; this.emit('tracking', true);
        const speed = total / (this.seq().length * (S.previewSeconds || 13)), self = this; let last = performance.now();
        const tick = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; self.state.prog = Math.min(total, self.state.prog + speed * dt); const L = self.locate(self.state.prog); self.state.dir = L.dir; self.emit('progress', L);
          if (self.state.prog >= total) { self.state.tracking = false; self.raf = null; self.emit('tracking', false); self.emit('done'); return; } self.raf = requestAnimationFrame(tick); };
        this.raf = requestAnimationFrame(tick);
      },
    };
    return ctx;
  }

  // أزرار الاتجاه والتتبّع: كل نموذج يستدعي ctx.controls() ويضع العنصر أينما شاء
  function controls(ctx, cls) {
    const w = html('div', 'mub-ctl ' + (cls || ''), '', null); w.setAttribute('role', 'group'); w.setAttribute('aria-label', T('عرض اتجاه الرحلة'));
    const icon = { out: '↖', back: '↘', both: '⇄' }; // أسهم تُميّز الاتجاه بجانب اللون
    for (const m of ['out', 'back', 'both']) { const b = html('button', 'mub-btn mode-' + m, `<i aria-hidden="true">${icon[m]}</i><span>${DIRS[m]}</span>`, w); b.type = 'button'; b.dataset.mubMode = m; }
    const t = html('button', 'mub-btn track', `<i aria-hidden="true">▶</i><span>${esc(T('تتبّع الرحلة'))}</span>`, w); t.type = 'button'; t.dataset.mubTrack = '1';
    return w;
  }
  function wire(ctx) {
    const h = ctx.host;
    h.addEventListener('click', e => { const b = e.target.closest('[data-mub-mode],[data-mub-track]'); if (!b || !h.contains(b)) return; if (b.dataset.mubMode) ctx.setMode(b.dataset.mubMode); else ctx.startTrack(); });
    const sync = () => { h.querySelectorAll('[data-mub-mode]').forEach(b => { const on = b.dataset.mubMode === ctx.state.mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      h.querySelectorAll('[data-mub-track]').forEach(b => { const on = ctx.state.tracking; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.querySelector('span').textContent = on ? T('إيقاف التتبّع') : (reduced() ? T('الشارع التالي') : T('تتبّع الرحلة')); b.querySelector('i').textContent = on ? '■' : '▶'; }); };
    ctx.on('mode', sync).on('tracking', sync); sync();
    // نص حيّ لقارئات الشاشة + سطر الحالة
    ctx.on('progress', L => { const live = h.querySelector('[data-mub-live]'); if (!live) return; if (!L) { live.textContent = ''; return; } const r = runAt(L.dir, L.d); const nm = streetName(r) || '';
      live.textContent = `${DIRS[L.dir]} · ${nm ? T('على {s}', { s: nm }) : T('في الطريق')} · ${T('{p} من الاتجاه', { p: pct(Math.round(L.d / LEN[L.dir] * 100)) })}`; });
  }
  function watchSize(ctx, def) {
    if (!def.rebuild || !window.ResizeObserver) return; let cls = null, t = null;
    const ro = new ResizeObserver(() => { const w = ctx.host.clientWidth, c = w < 640 ? 'sm' : w < 980 ? 'md' : 'lg'; if (cls === null) { cls = c; return; } if (c === cls) return; cls = c; clearTimeout(t); t = setTimeout(() => { ctx.stopTrack(); ctx.subs = {}; ctx.host.innerHTML = ''; def.build(ctx); ctx.emit('mode'); wire(ctx); ctx.host.classList.add('mub-in'); ctx.host.querySelectorAll('svg').forEach(svg => (svg.__rev || []).forEach(r => { r.target.removeAttribute('mask'); r.m.remove(); })); }, 150); });
    ro.observe(ctx.host);
  }
  const sizeClass = host => { const w = host.clientWidth || 800; return w < 640 ? 'sm' : w < 980 ? 'md' : 'lg'; };

  // نقاط موزّعة بانتظام على اتجاه (بالبكسل) مع زاويته: لرسم الأسهم
  function along(proj, dir, spacing, start) { const out = []; for (let d = start == null ? spacing / 2 : start; d < LEN[dir] - 8; d += spacing / proj.k) { const p = pointAt(dir, d), q = proj([p.x, p.y]); out.push({ x: q[0], y: q[1], ang: p.ang * 180 / Math.PI, d }); } return out; }
  // يبقي مخطط الأسطر المعروضة موحّدًا: شارع بالترتيب لكل اتجاه (مع دمج التعرّج المتناوب بين شارعين)
  function streetSummary(dir) { const rs = D.runs[dir].filter(r => r.ar), out = []; for (let i = 0; i < rs.length; i++) { const r = rs[i], last = out[out.length - 1];
      if (last && last.names.includes(r.ar)) { last.to = r.to; continue; }
      if (last && rs[i + 1] && rs[i + 1].ar === last.names[0] && last.names.length === 1 && i + 1 < rs.length) { last.names.push(r.ar); last.to = r.to; continue; }
      if (last && last.names.length === 2 && last.names.includes(r.ar)) { last.to = r.to; continue; }
      out.push({ names: [r.ar], from: r.from, to: r.to }); } return out.map(o => ({ text: o.names.join(' / '), from: o.from, to: o.to })); }
  const API = { T, isAr, pct, along, streetSummary, register, mount, controls, designs, data: D, el, html, esc, reduced, fit, sizeClass, FACTS, DIRS, fmtKm, streetName, runAt, pointAt };
  window.MUB = API;
  // تركيب تلقائي لكل عنصر data-mub
  const auto = () => document.querySelectorAll('[data-mub]').forEach(h => { if (!h.__mub) mount(h, h.dataset.mub, { mode: h.dataset.mubMode }); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else setTimeout(auto, 0);
})();
