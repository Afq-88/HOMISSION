/* KPTC — رفع ملف التصميم: شروط الجهة، قالب بالنسبة الصحيحة، وفحص مباشر للملف بعد رفعه.
   الفحص يتم على جهاز العميل ولا يُرسل الملف إلى أي جهة. */
(function(){
  'use strict';
  var PX = 2.5, MAXMB = 50, EXT = ['ai', 'pdf', 'png', 'jpg', 'jpeg', 'psd'];
  var NAMES = {rear: 'الخلف', right: 'الجانب الأيمن', left: 'الجانب الأيسر', front: 'المقدمة', roof: 'السقف'};
  var KEYS = ['rear', 'right', 'left', 'front', 'roof'], face = 'rear', host, res, resBox;
  var I = {ck: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', ex: '<svg viewBox="0 0 24 24"><path d="M12 6v7M12 17.5v.5"/></svg>', dl: '<svg viewBox="0 0 24 24"><path d="M12 4v12M7 11l5 5 5-5M4 20h16"/></svg>'};

  function sel(){ var s = []; try { s = selectedPositions.map(function(p){ return p.id; }); } catch (e) {} return s; }
  function mode(){ var s = sel(), h = function(k){ return s.indexOf(k) > -1; }, im = window.kpAdImages || {}; return h('wrap') ? 'wrap' : h('side-full') ? 'full' : h('side-half') ? 'half' : (im.right || im.left) ? 'full' : 'half'; }
  /* sizes in cm: the same figures the 3D model uses, so the template, the preview and the checks never disagree */
  function sizes(){
    var m = window.__kpGLM, z = m && m.zones ? m.zones(mode()) : null, c = function(v){ return Math.round(v * 100); };
    if (z) return {rear: {w: c(z.rear.w), h: c(z.rear.h)}, right: {w: c(z.right.w), h: c(z.right.h)}, left: {w: c(z.left.w), h: c(z.left.h)}, front: {w: c(z.front.w), h: c(z.front.h)}, roof: {w: c(z.roof.w), h: c(z.roof.h)}};
    return {rear: {w: 240, h: 228}, right: {w: 610, h: 86}, left: {w: 610, h: 86}, front: {w: 136, h: 39}, roof: {w: 520, h: 220}};
  }
  function cur(){ return sizes()[face]; }
  function bpx(z){ return Math.round(z.w * PX) + '×' + Math.round(z.h * PX); }

  function paintTemplate(canvas, z, full){
    var k = full ? PX : Math.min(1, 560 / (z.w * PX), 300 / (z.h * PX)) * PX, W = Math.round(z.w * k), H = Math.round(z.h * k);
    canvas.width = W; canvas.height = H; var g = canvas.getContext('2d'), b = 3 * k, s = Math.min(W, H) * .06;
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(194,53,46,.13)'; g.fillRect(0, 0, W, b); g.fillRect(0, H - b, W, b); g.fillRect(0, 0, b, H); g.fillRect(W - b, 0, b, H);
    g.strokeStyle = '#C2352E'; g.lineWidth = Math.max(1, W / 600); g.setLineDash([8 * g.lineWidth, 5 * g.lineWidth]); g.strokeRect(b, b, W - 2 * b, H - 2 * b);
    g.setLineDash([]); g.strokeStyle = '#1F7A4D'; g.strokeRect(b + s, b + s, W - 2 * (b + s), H - 2 * (b + s));
    g.strokeStyle = 'rgba(20,19,58,.12)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke();
    var fs = Math.max(11, Math.min(W, H) * .06); g.textAlign = 'center'; g.fillStyle = '#14133A'; g.font = '700 ' + fs + 'px sans-serif';
    g.fillText(face.toUpperCase() + '   ' + z.w + ' x ' + z.h + ' cm', W / 2, H / 2 - fs * .3); g.font = '500 ' + fs * .75 + 'px sans-serif'; g.fillText('best ' + bpx(z) + ' px   (2.5 px per cm)', W / 2, H / 2 + fs * .9);
    g.fillStyle = '#1F7A4D'; g.fillText('safe area', W / 2, b + s + fs); g.textAlign = 'left'; g.fillStyle = '#C2352E'; g.fillText('bleed 3 cm: extend the background here', b + 6, H - b - 6);
  }

  function checks(F){
    var z = cur(), o = [], ext = (F.name.split('.').pop() || '').toLowerCase(), mb = F.size / 1048576;
    o.push(EXT.indexOf(ext) > -1 ? {s: 'ok', t: 'نوع الملف مقبول', d: ext.toUpperCase()} : {s: 'er', t: 'نوع الملف غير مقبول', d: 'المقبول: AI أو PDF أو PNG أو JPG أو PSD'});
    o.push(mb <= MAXMB ? {s: 'ok', t: 'الحجم مناسب', d: mb.toFixed(1) + ' من 50 ميغابايت'} : {s: 'er', t: 'الملف أكبر من 50 ميغابايت', d: mb.toFixed(1) + ' ميغابايت'});
    if (F.w){
      var r = F.w / F.h, fr = z.w / z.h, d = Math.abs(r - fr) / fr;
      o.push(d <= .05 ? {s: 'ok', t: 'النسبة مطابقة', d: r.toFixed(2) + ' : 1'} : d <= .15 ? {s: 'wn', t: 'النسبة تقريبية', d: 'صورتك ' + r.toFixed(2) + ' والمطلوب ' + fr.toFixed(2) + '، وسيُقص جزء بسيط'} : {s: 'er', t: 'النسبة تختلف كثيراً', d: 'صورتك ' + r.toFixed(2) + ' والمطلوب ' + fr.toFixed(2) + '، وسيُقص جزء كبير'});
      var q = F.w / (z.w * PX);
      o.push(q >= .98 ? {s: 'ok', t: 'الدقة كافية', d: F.w + '×' + F.h + ' بكسل، والمطلوب ' + bpx(z)} : q >= .6 ? {s: 'wn', t: 'الدقة أقل من الموصى بها', d: F.w + '×' + F.h + ' والأفضل ' + bpx(z) + '، وقد تقل الحدّة قليلاً'} : {s: 'er', t: 'الدقة منخفضة', d: F.w + '×' + F.h + ' والمطلوب ' + bpx(z) + '، وهي أقل من 60% من المطلوب'});
    } else o.push({s: 'wn', t: 'الأبعاد تُراجَع من الفريق', d: 'الملفات من هذا النوع لا يقرؤها المتصفح'});
    o.push({s: 'wn', t: 'نظام الألوان CMYK', d: 'يراجعه فريق الإنتاج، فالمتصفح لا يقرأه من الملف'});
    return o;
  }
  function verdict(c){ var e = c.filter(function(x){ return x.s === 'er'; }).length, w = c.filter(function(x){ return x.s === 'wn'; }).length - 1; return e ? '<div class="rq-v er">يحتاج تعديلاً قبل الإرسال (' + e + ')</div>' : w > 0 ? '<div class="rq-v wn">مقبول مع ملاحظات يراجعها الفريق معك</div>' : '<div class="rq-v ok">الملف مطابق للشروط</div>'; }

  function head(){
    var Z = sizes(), z = Z[face];
    host.querySelector('.rq-seg').innerHTML = KEYS.map(function(k){ return '<button type="button" data-f="' + k + '" aria-pressed="' + (k === face) + '">' + NAMES[k] + '</button>'; }).join('');
    host.querySelector('.rq-facts').innerHTML = '<div><small>المقاس الفعلي</small><b>' + z.w + ' × ' + z.h + ' سم</b></div><div><small>الأفضل بالبكسل</small><b>' + bpx(z) + '</b></div><div><small>النسبة</small><b>' + (z.w / z.h).toFixed(1) + ' : 1</b></div><div><small>الملفات</small><b>AI · PDF · PNG</b></div>';
    paintTemplate(host.querySelector('.rq-prev'), z, false);
    if (res) show();
  }
  function show(){ var b = resBox; if (!b) return; if (!res){ b.innerHTML = ''; return; } var c = checks(res); b.innerHTML = '<div class="rq-h">نتيجة فحص «' + esc(res.name) + '» على جهة ' + NAMES[face] + '</div>' + verdict(c) + '<ul class="rq-l">' + c.map(function(x){ return '<li class="' + x.s + '"><span class="st">' + (x.s === 'ok' ? I.ck : x.s === 'er' ? I.x : I.ex) + '</span><span><b>' + x.t + '</b><small>' + x.d + '</small></span></li>'; }).join('') + '</ul>'; }
  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }

  function download(){
    var z = cur(), c = document.createElement('canvas'); paintTemplate(c, z, true);
    var done = function(blob){ var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kptc-template-' + face + '-' + z.w + 'x' + z.h + 'cm.png'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500); };
    if (c.toBlob) c.toBlob(function(b){ if (b) done(b); }, 'image/png');
  }
  function analyse(file){
    res = {name: file.name, size: file.size};
    if (/^image\/(png|jpe?g)/.test(file.type)){ var u = URL.createObjectURL(file), im = new Image(); im.onload = function(){ res.w = im.naturalWidth; res.h = im.naturalHeight; URL.revokeObjectURL(u); show(); }; im.onerror = function(){ show(); }; im.src = u; }
    else show();
  }

  function mount(){
    var area = document.getElementById('uploadArea'); if (!area || document.querySelector('.kp-req')) return;
    host = document.createElement('div'); host.className = 'kp-req';
    host.innerHTML = '<div class="rq-top"><b>اختر الجهة التي ستُطبع عليها</b><div class="rq-seg" role="group" aria-label="الجهة"></div></div><div class="rq-facts"></div>' +
      '<div class="rq-tpl"><canvas class="rq-prev" aria-label="قالب التصميم بالنسبة الصحيحة"></canvas><div class="rq-side"><b>قالب جاهز بالمقاس</b><p>صمّم فوقه ثم احذف طبقة الإرشادات. الأحمر هامش القص 3 سم، والأخضر المنطقة الآمنة للنصوص والشعار.</p><button type="button" class="rq-dl">' + I.dl + '<span>تنزيل القالب PNG</span></button></div></div>';
    area.parentNode.insertBefore(host, area);
    var out = resBox = document.createElement('div'); out.className = 'kp-req rq-res'; var fp = document.getElementById('filePreview'); fp.parentNode.insertBefore(out, fp.nextSibling);
    host.addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-f')){ face = b.getAttribute('data-f'); head(); } else if (b.classList.contains('rq-dl')) download(); });
    var hf = window.handleFile, rf = window.removeFile;
    window.handleFile = function(input){ var r = hf.apply(this, arguments); if (input && input.files && input.files[0]) analyse(input.files[0]); return r; };
    window.removeFile = function(){ var r = rf.apply(this, arguments); res = null; show(); return r; };
    var spec = document.querySelectorAll('.upload-specs .spec-tag'); spec.forEach(function(t){ if (/300/.test(t.textContent)) t.textContent = '2.5 بكسل لكل سم'; });
    head();
    ['togglePosition', 'updatePreview'].forEach(function(n){ var f = window[n]; if (typeof f === 'function') window[n] = function(){ var r = f.apply(this, arguments); try { head(); } catch (e) {} return r; }; });
    var t = 0; setInterval(function(){ if (!document.hidden){ var m = window.__kpGLM; if (m && !t){ t = 1; head(); } } }, 800);
  }
  if (document.readyState !== 'loading') mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
