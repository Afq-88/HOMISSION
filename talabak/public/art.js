/* رسوم «محطة الجناح»: أفق الكويت بحسب وقت اليوم، حافلة KPTC، وأيقونات الخدمات. كلها SVG مضمَّن — لا صور خارجية. */
(function () {
  'use strict';
  const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // وقت اليوم بتوقيت الكويت (يمكن فرضه للتجربة: ?tod=night)
  function tod() {
    try { const f = new URLSearchParams(location.search).get('tod'); if (['day', 'dusk', 'night'].includes(f)) return f; } catch { /* */ }
    const d = new Date(Date.now() + 3 * 3600e3), h = d.getUTCHours() + d.getUTCMinutes() / 60;
    if (h >= 18 || h < 5.5) return 'night';
    if (h >= 16.25) return 'dusk';
    return 'day';
  }

  function skyline(seed, base, minH, maxH, wMin, wMax, lit) {
    const r = rng(seed); let x = -30, out = '';
    while (x < 1480) {
      const w = wMin + r() * (wMax - wMin), h = minH + r() * (maxH - minH);
      out += `<rect x="${x | 0}" y="${(base - h) | 0}" width="${w | 0}" height="${(h + 60) | 0}"/>`;
      if (lit) for (let k = 0; k < Math.floor(w / 14); k++) for (let j = 0; j < Math.floor(h / 22); j++) if (r() > 0.62) out += `<rect class="win" x="${(x + 5 + k * 13) | 0}" y="${(base - h + 8 + j * 20) | 0}" width="5" height="7"/>`;
      x += w + r() * 10;
    }
    return out;
  }

  // ---------- مشهد الأفق (٣ طبقات + أبراج الكويت + برج الحمراء + سحب + نجوم) ----------
  function scene(t) {
    const night = t === 'night', r = rng(7);
    let stars = '';
    if (night) for (let i = 0; i < 46; i++) stars += `<circle class="star s${i % 3}" cx="${(r() * 1440) | 0}" cy="${(r() * 190) | 0}" r="${(0.8 + r() * 1.5).toFixed(1)}"/>`;
    const orb = t === 'day' ? { x: 340, y: 84, r: 34 } : t === 'dusk' ? { x: 350, y: 232, r: 50 } : { x: 340, y: 80, r: 26 };
    const cloud = (x, y, s, c) => `<g class="cloud ${c}"><g transform="translate(${x} ${y}) scale(${s})"><circle cx="30" cy="30" r="22"/><circle cx="58" cy="22" r="28"/><circle cx="92" cy="30" r="20"/><rect x="14" y="30" width="96" height="22" rx="11"/></g></g>`;
    return `<svg class="scene" viewBox="0 0 1440 420" preserveAspectRatio="xMinYMax slice" aria-hidden="true" focusable="false">
      <defs><radialGradient id="glow"><stop offset="0" stop-color="var(--orb)" stop-opacity=".75"/><stop offset="1" stop-color="var(--orb)" stop-opacity="0"/></radialGradient><linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--fog)" stop-opacity="0"/><stop offset="1" stop-color="var(--fog)" stop-opacity=".55"/></linearGradient></defs>
      <g class="stars">${stars}</g>
      <circle class="orbglow" cx="${orb.x}" cy="${orb.y}" r="${orb.r * 3.2}" fill="url(#glow)"/>
      <circle class="orb" cx="${orb.x}" cy="${orb.y}" r="${orb.r}"/>
      ${t === 'night' ? `<circle cx="${orb.x - 12}" cy="${orb.y - 6}" r="${orb.r * 0.8}" fill="var(--sky-1)"/>` : ''}
      ${t !== 'night' ? cloud(120, 60, 1.1, 'c1') + cloud(700, 36, 0.8, 'c2') + cloud(1100, 120, 0.9, 'c3') : ''}
      <g class="far">${skyline(11, 360, 40, 150, 22, 54, false)}</g>
      <g class="mid">${skyline(23, 372, 70, 190, 26, 64, night)}
        <path d="M40 372V150L94 112V372Z"/><path class="band" d="M40 190H94M40 230H94M40 270H94" />
      </g>
      <g class="towers">
        <path d="M185 380 L190 152 L194 152 L199 380Z"/><line x1="192" y1="152" x2="192" y2="34" stroke="var(--tower)" stroke-width="2.4"/>
        <circle cx="192" cy="140" r="25"/><ellipse class="tband" cx="192" cy="140" rx="25" ry="7"/>
        <circle cx="192" cy="232" r="14"/><ellipse class="tband" cx="192" cy="232" rx="14" ry="4"/>
        <path d="M236 380 L240 192 L244 192 L248 380Z"/><circle cx="242" cy="182" r="13"/><ellipse class="tband" cx="242" cy="182" rx="13" ry="3.6"/><line x1="242" y1="170" x2="242" y2="112" stroke="var(--tower)" stroke-width="2"/>
        <path d="M276 380 L279.6 214 L281.4 214 L285 380Z"/><line x1="280.5" y1="214" x2="280.5" y2="170" stroke="var(--tower)" stroke-width="1.6"/>
      </g>
      <rect class="fog" x="0" y="170" width="1440" height="250" fill="url(#fog)"/>
      <g class="near">${skyline(41, 400, 24, 100, 34, 80, false)}</g>
    </svg>`;
  }

  // ---------- حافلة KPTC (تواجه اليسار) ----------
  function bus(cls = '') {
    let dia = ''; for (let i = 0; i < 9; i++) dia += `<path d="M${46 + i * 22} 58l11-11 11 11-11 11z" />`;
    return `<svg class="bus ${cls}" viewBox="0 0 270 108" aria-hidden="true" focusable="false">
      <ellipse cx="135" cy="101" rx="118" ry="5" fill="#000" opacity=".22"/>
      <rect x="6" y="12" width="258" height="72" rx="16" fill="#fff"/>
      <path d="M6 62h258v8a14 14 0 0 1-14 14H20a14 14 0 0 1-14-14z" fill="#2e6fd8"/>
      <g fill="#fff" opacity=".9">${dia}</g>
      <rect x="14" y="20" width="36" height="32" rx="7" fill="#9fd0ff"/><path d="M18 24h16l-9 24h-7z" fill="#fff" opacity=".35"/>
      <rect x="58" y="22" width="34" height="24" rx="4" fill="#9fd0ff"/><rect x="98" y="22" width="34" height="24" rx="4" fill="#9fd0ff"/><rect x="138" y="22" width="34" height="24" rx="4" fill="#9fd0ff"/>
      <rect x="178" y="22" width="34" height="24" rx="4" fill="#9fd0ff"/><rect x="218" y="22" width="34" height="24" rx="4" fill="#9fd0ff"/>
      <rect x="6" y="52" width="20" height="9" rx="4" fill="#ffcb05"/><rect x="236" y="50" width="22" height="8" rx="4" fill="#e23b3b"/>
      <text x="136" y="12" text-anchor="middle" font-size="9" font-weight="700" fill="#2e6fd8" font-family="Reem Kufi, sans-serif" letter-spacing="2">KPTC</text>
      <g class="wheel"><circle cx="60" cy="86" r="15" fill="#14173f"/><circle cx="60" cy="86" r="6" fill="#d7d6ee"/><path d="M60 74v24M48 86h24" stroke="#d7d6ee" stroke-width="2"/></g>
      <g class="wheel"><circle cx="206" cy="86" r="15" fill="#14173f"/><circle cx="206" cy="86" r="6" fill="#d7d6ee"/><path d="M206 74v24M194 86h24" stroke="#d7d6ee" stroke-width="2"/></g>
    </svg>`;
  }

  // ---------- أيقونات الخدمات (مرسومة على لوحة ملوّنة؛ currentColor = لون الخط) ----------
  // ---------- أيقونات الخدمات: شارة كلاسيكية كريمية بإطار ذهبي مزدوج ----------
  const NV = '#14173f', CR = '#f6efd9', GD = '#d9a82b';
  const sk = (w, f = 'none') => `fill="${f}" stroke="${NV}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const starP = (cx, cy, r) => { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? r * .45 : r; p += (i ? 'L' : 'M') + (cx + R * Math.cos(a)).toFixed(1) + ' ' + (cy + R * Math.sin(a)).toFixed(1); } return p + 'Z'; };
  const glyph = {
    subscriptions: `<path d="M42 22L50 6l8 16" ${sk(4)}/><rect x="27" y="22" width="46" height="64" rx="8" ${sk(4.4)}/><rect x="41" y="28" width="18" height="5" rx="2.5" fill="${NV}"/><circle cx="50" cy="51" r="9" ${sk(3.6, GD)}/><path d="M35 69h30M38 77h24" ${sk(4)}/>`,
    charter: `<path d="M8 66V40a9 9 0 0 1 9-9h46q9 0 15 8l11 15v12a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" ${sk(4.4)}/><path d="M15 38h22v14H15zM41 38h22v14H41zM69 38l11 14H69z" ${sk(3.4)}/><path d="M8 59h84" ${sk(4)}/><circle cx="28" cy="70" r="8.5" fill="${NV}"/><circle cx="74" cy="70" r="8.5" fill="${NV}"/><path d="${starP(50, 24, 7)}" ${sk(3.6, GD)}/>`,
    ads: `<path d="M8 28h84l-9 20 9 20H8l9-20z" ${sk(4.4)}/><path d="${starP(50, 48, 13)}" ${sk(3.6, GD)}/><path d="M24 78h52" ${sk(4)}/><path d="M88 14l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2z" ${sk(2.4, GD)}/>`,
    towing: `<path d="M6 66L58 46l4 9L10 76z" ${sk(4.4)}/><path d="M62 42h16l14 16v14H62z" ${sk(4.4)}/><path d="M67 46h9l10 12H67z" ${sk(3.4)}/><g transform="rotate(-20 34 48)"><rect x="16" y="38" width="42" height="13" rx="6" ${sk(3.6, GD)}/><path d="M26 38q5-8 14-8h5q6 0 9 8z" ${sk(3.6, GD)}/><circle cx="26" cy="53" r="4" fill="${NV}"/><circle cx="48" cy="53" r="4" fill="${NV}"/></g><circle cx="30" cy="78" r="7.5" fill="${NV}"/><circle cx="56" cy="78" r="7.5" fill="${NV}"/><circle cx="82" cy="78" r="7.5" fill="${NV}"/>`,
    workshop: `<path d="M6 70v-9q0-5 5-6l11-3 10-14h30l14 14 12 3q5 1 5 6v9z" ${sk(4.4)}/><path d="M36 42h17v11H28zM58 42h10l9 11H58z" ${sk(3.4)}/><circle cx="26" cy="72" r="9" fill="${NV}"/><circle cx="74" cy="72" r="9" fill="${NV}"/><g transform="translate(78 22) rotate(40)"><rect x="-5" y="2" width="10" height="44" rx="5" ${sk(3.6, GD)}/><circle cx="0" cy="-6" r="13" ${sk(3.6, GD)}/><rect x="-5" y="-25" width="10" height="16" fill="${CR}"/></g>`,
    other: `<path d="M50 14a36 36 0 1 0 0 72a36 36 0 1 0 0-72zM50 32a18 18 0 1 1 0 36a18 18 0 1 1 0-36z" fill-rule="evenodd" ${sk(4.4)}/><path d="M42 14h16v18H42zM42 68h16v18H42zM14 42h18v16H14zM68 42h18v16H68z" ${sk(3.6, GD)}/>`,
  };
  const badge = inner => `<svg viewBox="0 0 120 90" aria-hidden="true" class="kbadge"><circle cx="60" cy="45" r="39" fill="${CR}" stroke="${GD}" stroke-width="3"/><circle cx="60" cy="45" r="34" fill="none" stroke="${NV}" stroke-width="1.2"/><circle cx="60" cy="45" r="31.5" fill="none" stroke="${GD}" stroke-width=".8" stroke-dasharray="1.6 2.4"/>${inner}</svg>`;
  const icons = Object.fromEntries(Object.entries(glyph).map(([k, g]) => [k, badge(`<g transform="translate(60 45) scale(.47) translate(-50 -50)">${g}</g>`)]));
  // ألوان بطاقات الخدمات: درجات رصينة تنتهي بالكحلي
  const lines = {
    subscriptions: ['#2b4fa8', '#14173f'], charter: ['#4b3a96', '#14173f'], ads: ['#a8671b', '#2a1a0a'],
    towing: ['#a63a33', '#2a0f12'], workshop: ['#1c7a5c', '#0c2a2a'], other: ['#33368a', '#14173f'],
  };
  const PAL = [['#1f7f8c', '#0c2b3a'], ['#9a3269', '#2a1030'], ['#6b7d12', '#1f2a0a'], ['#2a6db8', '#0e1f4a'], ['#97561a', '#2a1708'], ['#5646c4', '#1a1550'], ['#1f8a4e', '#0c2a1c']];
  const lineOf = id => lines[id] || PAL[[...String(id)].reduce((a, c) => a + c.charCodeAt(0), 0) % PAL.length];
  const DEF_ICON = { subscriptions: '🎫', charter: '🚌', ads: '📢', towing: '🚛', workshop: '🔧', other: '💬' };
  // أيقونة اختارها المدير (إيموجي) داخل نفس الشارة
  const emo = e => badge(`<text x="60" y="58" text-anchor="middle" font-size="34" style="font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${String(e).replace(/[<>&"']/g, '')}</text>`);
  // رسمة الخدمة: شارة الخدمة الأصلية، أو الإيموجي الذي اختاره المدير (للخدمات الجديدة أو إن غيّر أيقونة أصلية)
  const icon = (id, sv) => { const e = sv && sv.icon; if (e && (sv.custom || !icons[id] || e !== DEF_ICON[id])) return emo(e); return icons[id] || icons.other; };
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const num = n => String(n).replace(/\d/g, d => AR[d]);


  // ---------- خط أفق خفيف لرأس الصفحة (خطوط بيضاء شفافة: أبراج الكويت وأبنية) ----------
  function bandArt() {
    return `<svg class="band-art" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#fff" fill-opacity=".05" stroke="#fff" stroke-opacity=".22" stroke-width="2" stroke-linejoin="round">
      <rect x="40" y="200" width="70" height="120"/><rect x="120" y="150" width="54" height="170"/><rect x="186" y="215" width="86" height="105"/><rect x="290" y="240" width="60" height="80"/>
      <path d="M560 320V92h10v228z"/><ellipse cx="565" cy="116" rx="26" ry="14"/><ellipse cx="565" cy="176" rx="20" ry="11"/><path d="M565 40V92"/>
      <path d="M642 320V150h8v170z"/><circle cx="646" cy="168" r="13"/><path d="M646 118v32"/>
      <path d="M712 320V120h6v200z"/><path d="M715 70v50"/>
      <rect x="830" y="190" width="64" height="130"/><rect x="904" y="130" width="46" height="190"/><path d="M962 320V150l22-24 22 24v170z"/><rect x="1030" y="215" width="90" height="105"/><rect x="1130" y="170" width="60" height="150"/></g>
      <circle cx="880" cy="74" r="24" fill="#ffcb05"/></svg>`;
  }

  window.KArt = { tod, scene, bus, icon, lineOf, num, bandArt };
})();
