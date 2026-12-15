/* KPTC — الإعلان على الحافلات: معاينة «مشهد الشارع» ومخطط الطباعة على باص K-BUS بالتناسب الحقيقي.
   تُضاف فوق المعاينة الثلاثية الأبعاد ولا تلغيها، وتقرأ نفس الاختيارات والصور المرفوعة (window.kpAdImages).
   مقاسات المساحات مأخوذة من نموذج الحافلة نفسه (busgl.js) بالأمتار. */
(function(){
  'use strict';
  var host = null, SC = {tab: 'street', face: 'rear', night: false, dist: 14, view: 'mirror', guides: {bleed: true, safe: true, cut: true}};
  var NAMES = {rear: 'الخلف', right: 'الجانب الأيمن', left: 'الجانب الأيسر', front: 'المقدمة'};
  var ORDER = ['rear', 'right', 'left', 'front'];
  var uid = 0, PXCM = 2.5;

  function $(s, r){ return (r || document).querySelector(s); }
  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  function val(id){ var e = document.getElementById(id); return e ? e.value.trim() : ''; }

  /* ---------- campaign state (same rules as the 3D view) ---------- */
  function picks(){ var s = []; try { s = selectedPositions.map(function(p){ return p.id; }); } catch (x) {} return s; }
  function state(){
    var sel = picks(), has = function(k){ return sel.indexOf(k) > -1; }, wrap = has('wrap'), side = wrap || has('side-full') || has('side-half');
    var IMG = window.kpAdImages || {}, f = {right: side, left: side, rear: wrap || has('rear'), front: wrap || has('front')};
    Object.keys(IMG).forEach(function(k){ if (IMG[k]) f[k] = true; });
    var any = f.right || f.left || f.rear || f.front, demo = !any;
    if (demo) f[SC.face] = true;
    var col = '#2E2C78'; try { col = adColor; } catch (x) {}
    return {faces: f, demo: demo, wrap: wrap, mode: wrap ? 'wrap' : has('side-full') ? 'full' : has('side-half') ? 'half' : (IMG.right || IMG.left) ? 'full' : 'half', color: col,
            brand: val('brandName') || 'علامتك التجارية', message: val('adMessage') || 'رسالتك الإعلانية هنا', contact: val('adContact'), img: IMG};
  }
  /* real sizes, in cm, from the 3D model */
  function zoneCm(face, st){
    if (face === 'rear') return {w: 240, h: 228};
    if (face === 'front') return {w: 136, h: 39};
    return {w: st.mode === 'half' ? 610 : 1160, h: st.wrap ? 196 : 86};
  }

  /* ---------- drawing ---------- */
  function hat(){ return '<defs><pattern id="sc-hat" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#C2352E" stroke-width="1.6"/></pattern></defs>'; }
  function dimH(x1, x2, y, t, fs){ return '<g><path class="sc-dim" d="M' + x1 + ' ' + y + 'H' + x2 + 'M' + x1 + ' ' + (y - 4) + 'V' + (y + 4) + 'M' + x2 + ' ' + (y - 4) + 'V' + (y + 4) + '"/><text class="sc-dt" style="font-size:' + fs + 'px" x="' + ((x1 + x2) / 2) + '" y="' + (y - 6) + '" text-anchor="middle">' + t + '</text></g>'; }
  function dimV(x, y1, y2, t, fs){ var cy = (y1 + y2) / 2; return '<g><path class="sc-dim" d="M' + x + ' ' + y1 + 'V' + y2 + 'M' + (x - 4) + ' ' + y1 + 'H' + (x + 4) + 'M' + (x - 4) + ' ' + y2 + 'H' + (x + 4) + '"/><text class="sc-dt" style="font-size:' + fs + 'px" transform="translate(' + (x - 8) + ' ' + cy + ') rotate(-90)" text-anchor="middle">' + t + '</text></g>'; }
  function lum(c){ var m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m) return 0; var n = parseInt(m[1], 16); return ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) / 255; }
  function dataUrl(im){ if (!im._u){ try { im._u = im.el.toDataURL('image/jpeg', .85); } catch (x) { im._u = ''; } } return im._u; }

  /* the ad itself, painted into the zone rect z (svg units) */
  function art(face, z, st, fs){
    var id = 'sca' + (++uid), im = st.img[face], r = '<clipPath id="' + id + '"><rect x="' + z.x + '" y="' + z.y + '" width="' + z.w + '" height="' + z.h + '" rx="3"/></clipPath>', col = st.color || '#2E2C78', g = '';
    var bg = /^linear/.test(col) ? 'url(#' + id + 'g)' : col;
    if (/^linear/.test(col)) g = '<defs><linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2E2C78"/><stop offset="1" stop-color="#FFC93C"/></linearGradient></defs>';
    var out = r + g + '<g clip-path="url(#' + id + ')"><rect x="' + z.x + '" y="' + z.y + '" width="' + z.w + '" height="' + z.h + '" fill="' + bg + '"/>';
    if (im && im.el && dataUrl(im)){
      var iw = im.el.width, ih = im.el.height, c = im.fit === 'contain', s = c ? Math.min(z.w / iw, z.h / ih) : Math.max(z.w / iw, z.h / ih), dw = iw * s, dh = ih * s;
      var ox = im.ox == null ? .5 : im.ox, oy = im.oy == null ? .5 : im.oy, x = z.x + (z.w - dw) * (c ? .5 : ox), y = z.y + (z.h - dh) * (c ? .5 : oy);
      out += '<image href="' + dataUrl(im) + '" x="' + x + '" y="' + y + '" width="' + dw + '" height="' + dh + '" preserveAspectRatio="none"/>';
    } else {
      var ink = lum(col) > .6 || /^linear/.test(col) && false ? '#14133A' : '#fff', cx = z.x + z.w / 2, wide = z.w / z.h > 3;
      out += '<text x="' + cx + '" y="' + (z.y + z.h * (wide ? .46 : .38)) + '" text-anchor="middle" fill="' + ink + '" style="font:700 ' + fs + 'px var(--f-display,sans-serif)">' + esc(st.brand) + '</text>' +
        '<text x="' + cx + '" y="' + (z.y + z.h * (wide ? .78 : .52)) + '" text-anchor="middle" fill="' + ink + '" opacity=".85" style="font:500 ' + (fs * .55) + 'px var(--f-body,sans-serif)">' + esc(st.message) + '</text>' +
        (st.contact && !wide ? '<text x="' + cx + '" y="' + (z.y + z.h * .64) + '" text-anchor="middle" fill="' + ink + '" opacity=".8" style="font:600 ' + (fs * .5) + 'px var(--f-body,sans-serif)">' + esc(st.contact) + '</text>' : '') +
        '<rect x="' + z.x + '" y="' + (z.y + z.h - Math.max(4, z.h * .06)) + '" width="' + z.w + '" height="' + Math.max(4, z.h * .06) + '" fill="#FFC93C"/>';
    }
    return out + '</g>';
  }

  function overlays(z, cuts, o){
    var s = '';
    if (o.guides.bleed) s += '<rect class="sc-bleed" x="' + (z.x - 3) + '" y="' + (z.y - 3) + '" width="' + (z.w + 6) + '" height="' + (z.h + 6) + '"/>';
    if (o.guides.safe){ var m = Math.max(5, Math.min(z.w, z.h) * .06); s += '<rect class="sc-safe" x="' + (z.x + m) + '" y="' + (z.y + m) + '" width="' + (z.w - 2 * m) + '" height="' + (z.h - 2 * m) + '"/>'; }
    if (o.guides.cut) cuts.forEach(function(c){ s += c.r ? '<rect class="sc-cut" x="' + c.r[0] + '" y="' + c.r[1] + '" width="' + c.r[2] + '" height="' + c.r[3] + '"/>' : '<circle class="sc-cut" cx="' + c.c[0] + '" cy="' + c.c[1] + '" r="' + c.c[2] + '"/>'; });
    return s;
  }

  function person(x, g){ var top = g - 175; return '<g class="sc-ppl"><circle cx="' + x + '" cy="' + (top + 11) + '" r="10.5"/><path d="M' + (x - 17) + ' ' + (top + 30) + 'q0-9 9-9h16q9 0 9 9v62h-6v62h-9v-60h-4v60h-9v-62h-6z"/></g><text class="sc-dt" style="font-size:11px" x="' + x + '" y="' + (g + 14) + '" text-anchor="middle">175 سم</text>'; }

  function build(face, st, o){
    var ad = !!st.faces[face], real = zoneCm(face, st), s = '', z, cuts = [], vb, g;
    if (face === 'rear'){
      g = 300; z = {x: 12, y: 36, w: 226, h: 208}; cuts = [{r: [16, 165, 15, 70]}, {r: [219, 165, 15, 70]}, {r: [98, 248, 54, 16]}, {r: [66, 182, 118, 36]}];
      s += '<ellipse class="sc-sh" cx="125" cy="' + g + '" rx="140" ry="9"/><rect class="sc-tyre" x="28" y="266" width="32" height="34" rx="5"/><rect class="sc-tyre" x="190" y="266" width="32" height="34" rx="5"/>';
      s += '<rect class="sc-white" x="86" y="12" width="78" height="18" rx="7"/><rect class="sc-white" x="24" y="24" width="202" height="12" rx="6"/>';
      s += '<rect class="sc-blue" x="10" y="30" width="230" height="250" rx="16"/><path class="sc-graph" d="M10 46q0-16 16-16h198q16 0 16 16V150H10z"/>';
      s += '<g class="sc-lime"><path d="M80 102q0-11 9-11t9 11q0 8-9 18-9-10-9-18z" style="fill:none;stroke:var(--sc-lime);stroke-width:3"/><text x="150" y="112" text-anchor="middle" style="font:700 28px var(--f-display,sans-serif)">K-BUS</text></g>';
      if (ad) s += art(face, z, st, 22);
      for (var i = 0; i < 6; i++) for (var j = 0; j < 4; j++) s += '<rect class="sc-slot" x="' + (70 + i * 19) + '" y="' + (184 + j * 8) + '" width="12" height="4" rx="2"/>';
      s += '<rect class="sc-tail" x="16" y="165" width="15" height="70" rx="7"/><rect class="sc-tail" x="219" y="165" width="15" height="70" rx="7"/><rect class="sc-plate" x="98" y="248" width="54" height="16" rx="2"/>';
      s += '<rect class="sc-blue2" x="10" y="272" width="230" height="20" rx="7"/><path d="M40 275h60M150 275h60" stroke="#B3262D" stroke-width="4"/>';
      vb = o.person ? '-100 0 400 332' : '-10 0 285 332';
    } else if (face === 'front'){
      g = 300; z = {x: 57, y: 196, w: 136, h: 39};
      s += '<ellipse class="sc-sh" cx="125" cy="' + g + '" rx="140" ry="9"/><rect class="sc-tyre" x="28" y="266" width="32" height="34" rx="5"/><rect class="sc-tyre" x="190" y="266" width="32" height="34" rx="5"/>';
      s += '<rect class="sc-white" x="86" y="10" width="78" height="18" rx="7"/><rect class="sc-white" x="24" y="22" width="202" height="12" rx="6"/>';
      s += '<rect class="sc-blue" x="10" y="30" width="230" height="250" rx="16"/><path class="sc-graph" d="M10 46q0-16 16-16h198q16 0 16 16V84H10z"/>';
      s += '<rect class="sc-glass" x="26" y="90" width="198" height="100" rx="10"/><path d="M125 90V190" stroke="var(--sc-blue)" stroke-width="3"/>';
      if (ad) s += art(face, z, st, 12);
      s += '<rect class="sc-plate" x="98" y="244" width="54" height="16" rx="2"/><circle cx="34" cy="216" r="10" fill="#F4F4D8"/><circle cx="216" cy="216" r="10" fill="#F4F4D8"/><rect class="sc-blue2" x="10" y="268" width="230" height="22" rx="8"/>';
      vb = o.person ? '-100 0 400 332' : '-10 0 285 332';
    } else {
      var fl = face === 'right', X = function(x, w){ return fl ? 1200 - x - (w || 0) : x; }; g = 316;
      var full = st.mode !== 'half', x0 = full ? 20 : 290, x1 = full ? 1180 : 900, y0 = st.wrap ? 72 : 174;
      z = {x: X(x0, x1 - x0), y: y0, w: x1 - x0, h: 260 - y0}; var arches = [220, 971].map(function(c){ return fl ? 1200 - c : c; });
      cuts = arches.map(function(c){ return {c: [c, 260, 66]}; });
      if (fl) cuts.push({r: [X(45, 112), 88, 112, 196]});
      s += '<ellipse class="sc-sh" cx="600" cy="' + g + '" rx="610" ry="9"/><rect class="sc-white" x="' + X(60, 1080) + '" y="42" width="1080" height="16" rx="8"/><rect class="sc-white" x="' + X(760, 150) + '" y="30" width="150" height="16" rx="7"/>';
      s += '<rect class="sc-blue" x="0" y="54" width="1200" height="24" rx="10"/><rect class="sc-graph" x="0" y="66" width="1200" height="224" rx="22"/>';
      var wx = [130, 330, 520, 690, 850, 1010], ww = [170, 170, 140, 140, 140, 150];
      for (var k = 0; k < 6; k++) s += '<rect class="sc-glass" x="' + X(wx[k], ww[k]) + '" y="88" width="' + ww[k] + '" height="84" rx="6"/>';
      s += '<rect class="sc-glass" x="' + X(12, 100) + '" y="88" width="100" height="84" rx="6"/>';
      s += '<g class="sc-lime"><circle cx="' + X(330, 0) + '" cy="225" r="26" style="fill:none;stroke:var(--sc-lime);stroke-width:5"/><text x="' + (fl ? 560 : 640) + '" y="246" text-anchor="middle" style="font:700 80px var(--f-display,sans-serif)">K-BUS</text></g>';
      if (ad) s += art(face, z, st, 30);
      if (fl) s += '<rect class="sc-glass" x="' + X(45, 112) + '" y="88" width="112" height="196" rx="6"/><rect x="' + X(45, 112) + '" y="88" width="112" height="196" rx="6" fill="none" stroke="var(--sc-blue)" stroke-width="3"/>';
      arches.forEach(function(c){ s += '<circle class="sc-graph" cx="' + c + '" cy="260" r="66"/><circle class="sc-tyre" cx="' + c + '" cy="268" r="50"/><circle class="sc-rim" cx="' + c + '" cy="268" r="25"/>'; });
      s += '<rect class="sc-blue2" x="0" y="282" width="1200" height="10" rx="5"/>';
      vb = o.person ? '-110 20 1440 335' : '-50 20 1300 335';
    }
    s += o.guides ? overlays(z, cuts, o) : '';
    s += '<rect class="sc-zone" x="' + z.x + '" y="' + z.y + '" width="' + z.w + '" height="' + z.h + '" rx="3"/>';
    if (o.dims){
      var fs = face === 'left' || face === 'right' ? 22 : 11, t1 = Math.round(real.w) + ' سم', t2 = Math.round(real.h) + ' سم';
      s += dimH(z.x, z.x + z.w, g + 26, t1, fs);
      s += dimV(face === 'left' || face === 'right' ? (face === 'right' ? -26 : 1226) : 262, z.y, z.y + z.h, t2, fs);
    }
    if (o.person) s += person(face === 'right' ? 1260 : face === 'left' ? -60 : -48, g);
    return {svg: '<svg viewBox="' + vb + '" role="img" aria-label="' + NAMES[face] + '">' + hat() + s + '</svg>', real: real, ad: ad};
  }

  /* ---------- scene pieces ---------- */
  function mirrorSVG(){ return '<svg viewBox="0 0 400 100" aria-hidden="true"><path d="M20 50q0-36 40-40h280q40 4 40 40t-40 40H60q-40-4-40-40z" fill="#15161C"/><path d="M200 0v10" stroke="#15161C" stroke-width="14"/></svg>'; }
  function dashSVG(){ return '<svg viewBox="0 0 800 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200V90q140-60 400-60T800 90v110z" fill="#1B1C22"/><path d="M0 200V150q200-40 400-40t400 40v50z" fill="#0F1014"/><rect x="330" y="96" width="140" height="10" rx="5" fill="#2B2D36"/></svg>'; }
  function shelterSVG(){ return '<svg viewBox="0 0 300 200" aria-hidden="true"><rect x="10" y="30" width="280" height="10" fill="#3A3C5C"/><rect x="20" y="30" width="8" height="170" fill="#3A3C5C"/><rect x="272" y="30" width="8" height="170" fill="#3A3C5C"/><rect x="34" y="44" width="236" height="110" fill="rgba(255,255,255,.25)"/><g class="sc-ppl"><circle cx="110" cy="112" r="9"/><path d="M96 126q0-8 14-8t14 8v40h-8v34h-12v-34h-8z"/><circle cx="170" cy="118" r="8"/><path d="M158 132q0-7 12-7t12 7v34h-7v34h-10v-34h-7z"/></g></svg>'; }

  function streetHTML(st){
    var face = SC.face, isRear = face === 'rear' || face === 'front', b = build(face, st, {dims: false, person: false, guides: null}), d = SC.dist;
    var sw = (host && host.querySelector('.sc-stage').clientWidth) || 780, k = Math.max(.15, Math.min(1.1, (isRear ? 11 : 24) / d)) * Math.min(1, sw / 780), inner;
    if (isRear && SC.view === 'mirror'){
      inner = '<div class="sc-lanes"></div><div class="sc-bw" style="transform:translateX(-50%) scale(' + k.toFixed(3) + ')">' + b.svg + '</div>' +
        '<div class="sc-glow" style="left:calc(50% - ' + (k * 215) + 'px);bottom:calc(27% + ' + (k * 70) + 'px);width:' + (k * 90) + 'px;height:' + (k * 90) + 'px"></div><div class="sc-glow" style="left:calc(50% + ' + (k * 125) + 'px);bottom:calc(27% + ' + (k * 70) + 'px);width:' + (k * 90) + 'px;height:' + (k * 90) + 'px"></div>' +
        '<div class="sc-dash">' + dashSVG() + '</div><div class="sc-mirror">' + mirrorSVG() + '</div>';
    } else {
      var w = isRear ? 520 : 760;
      inner = '<div class="sc-kerb"></div><div class="sc-bw" style="bottom:20%;transform:translateX(-50%) scale(' + (k * .8).toFixed(3) + ')"><div style="width:' + w + 'px">' + b.svg.replace('<svg', '<svg style="width:' + w + 'px"') + '</div></div><div class="sc-shelter">' + shelterSVG() + '</div>';
    }
    return '<div class="sc-scene' + (SC.night ? ' night' : '') + '">' + inner + '</div>';
  }
  function printHTML(st){
    var b = build(SC.face, st, {dims: true, person: false, guides: SC.guides});
    return '<div class="sc-paper">' + b.svg + '</div>';
  }

  /* ---------- panel ---------- */
  function render(){
    if (!host) return;
    var st = state(), b = build(SC.face, st, {dims: false, guides: null}), real = b.real, px = Math.round(real.w * PXCM) + ' × ' + Math.round(real.h * PXCM);
    var stage = SC.tab === 'print' ? printHTML(st) : streetHTML(st);
    var isRear = SC.face === 'rear' || SC.face === 'front';
    host.querySelector('.sc-stage').innerHTML = stage;
    host.querySelectorAll('[data-sc-tab]').forEach(function(x){ x.setAttribute('aria-pressed', x.getAttribute('data-sc-tab') === SC.tab); });
    host.querySelectorAll('[data-sc-face]').forEach(function(x){ x.setAttribute('aria-pressed', x.getAttribute('data-sc-face') === SC.face); });
    host.querySelectorAll('[data-sc-view]').forEach(function(x){ x.setAttribute('aria-pressed', x.getAttribute('data-sc-view') === SC.view); });
    host.querySelectorAll('[data-sc-n]').forEach(function(x){ x.setAttribute('aria-pressed', (x.getAttribute('data-sc-n') === '1') === SC.night); });
    host.querySelectorAll('[data-sc-g]').forEach(function(x){ x.checked = !!SC.guides[x.getAttribute('data-sc-g')]; });
    host.querySelector('.sc-street-ctl').hidden = SC.tab !== 'street';
    host.querySelector('.sc-print-ctl').hidden = SC.tab !== 'print';
    host.querySelector('.sc-view').hidden = !(isRear);
    host.querySelector('.sc-cap').innerHTML = '<span class="sc-chip y">' + NAMES[SC.face] + ': ' + Math.round(real.w) + ' × ' + Math.round(real.h) + ' سم</span><span class="sc-chip">أقل دقة للصور النقطية ' + px + ' بكسل</span>' +
      (st.demo ? '<span class="sc-chip">معاينة تجريبية: اختر مواضع الإعلان من البطاقات أعلاه</span>' : (b.ad ? '' : '<span class="sc-chip">لم تختر هذه الجهة، فتظهر بألوان K-BUS الأصلية</span>')) +
      (SC.tab === 'print' ? '<span class="sc-chip e">هامش الطباعة 3 سم والمنطقة الآمنة 6%: مقترحان، ويحتاجان اعتماد قسم الإنتاج</span>' : '');
  }

  function mount(){
    var lp = $('#previewCard .live-preview'); if (!lp || $('.kp-sc')) return;
    host = document.createElement('div'); host.className = 'kp-sc';
    host.innerHTML =
      '<div class="sc-tabs" role="group" aria-label="نمط المعاينة"><button type="button" data-sc-tab="street" aria-pressed="true">مشهد الشارع</button><button type="button" data-sc-tab="print" aria-pressed="false">مخطط الطباعة</button><button type="button" data-sc-tab="3d" aria-pressed="false">ثلاثي الأبعاد</button></div>' +
      '<div class="sc-bar"><div class="sc-seg" role="group" aria-label="الجهة">' + ORDER.map(function(f){ return '<button type="button" data-sc-face="' + f + '" aria-pressed="' + (f === SC.face) + '">' + NAMES[f] + '</button>'; }).join('') + '</div>' +
      '<div class="sc-street-ctl"><div class="sc-seg sc-view" role="group"><button type="button" data-sc-view="mirror" aria-pressed="true">من خلف المقود</button><button type="button" data-sc-view="curb" aria-pressed="false">من الرصيف</button></div>' +
      '<div class="sc-seg" role="group"><button type="button" data-sc-n="0" aria-pressed="true">نهار</button><button type="button" data-sc-n="1" aria-pressed="false">مساء</button></div>' +
      '<label class="sc-rng">المسافة <b id="scD">' + SC.dist + '</b> م<input type="range" id="scDist" min="5" max="40" value="' + SC.dist + '" aria-label="المسافة بالمتر"></label></div>' +
      '<div class="sc-print-ctl" hidden><label><input type="checkbox" data-sc-g="safe" checked> المنطقة الآمنة</label><label><input type="checkbox" data-sc-g="bleed" checked> هامش الطباعة</label><label><input type="checkbox" data-sc-g="cut" checked> أجزاء يغطيها الباص</label></div></div>' +
      '<div class="sc-frame"><div class="sc-fh"><i></i><b>معاينة إعلانك على باص K-BUS</b><span>رسم تقريبي بالتناسب الحقيقي</span></div><div class="sc-stage"></div></div><div class="sc-cap"></div>';
    lp.parentNode.insertBefore(host, lp);
    var pc = $('#previewCard'); pc.classList.add('sc-on');
    host.addEventListener('click', function(e){
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-sc-tab')){ var t = b.getAttribute('data-sc-tab'); if (t === '3d'){ pc.classList.add('sc-3d'); host.classList.add('off'); } else { pc.classList.remove('sc-3d'); host.classList.remove('off'); SC.tab = t; } }
      else if (b.hasAttribute('data-sc-face')){ SC.face = b.getAttribute('data-sc-face'); if (SC.face !== 'rear' && SC.face !== 'front') SC.view = 'curb'; var s = host.querySelector('.sc-stage'); s.classList.remove('turn'); void s.offsetWidth; s.classList.add('turn'); }
      else if (b.hasAttribute('data-sc-view')) SC.view = b.getAttribute('data-sc-view');
      else if (b.hasAttribute('data-sc-n')) SC.night = b.getAttribute('data-sc-n') === '1';
      render();
    });
    host.addEventListener('change', function(e){ var g = e.target.getAttribute && e.target.getAttribute('data-sc-g'); if (g){ SC.guides[g] = e.target.checked; render(); } });
    host.addEventListener('input', function(e){ if (e.target.id === 'scDist'){ SC.dist = +e.target.value; $('#scD').textContent = SC.dist; render(); } });
    /* a "back to street view" chip is shown in 3D mode by the stylesheet */
    var back = document.createElement('button'); back.type = 'button'; back.className = 'sc-back'; back.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>العودة إلى مشهد الشارع';
    back.onclick = function(){ pc.classList.remove('sc-3d'); host.classList.remove('off'); SC.tab = 'street'; render(); };
    lp.parentNode.insertBefore(back, lp);
    ['updatePreview', 'togglePosition'].forEach(function(n){ var f = window[n]; if (typeof f === 'function') window[n] = function(){ var r = f.apply(this, arguments); try { render(); } catch (x) {} return r; }; });
    var tick = 0; new MutationObserver(function(ms){ if (ms.every(function(m){ return host.contains(m.target); })) return; clearTimeout(tick); tick = setTimeout(render, 60); }).observe(pc, {childList: true, subtree: true, attributes: false});
    render();
  }

  var tries = 0, t = setInterval(function(){ if ($('#previewCard .live-preview')){ clearInterval(t); mount(); } else if (++tries > 60) clearInterval(t); }, 250);
})();
