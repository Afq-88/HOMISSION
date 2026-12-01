/* منتقي الأيقونات: يُستخدم عند إضافة خدمة أو إدارة (أو تعديلهما) وفي الإعلانات. حقل مخفي + زر معاينة + لوحة تصنيفات وبحث وإدخال حر. */
(function () {
  'use strict';
  const ST = window.ST, esc = ST.esc;
  const SETS = [
    ['النقل', '🚌🚍🚎🚐🚕🚗🚙🚛🚚🚜🏎️🛵🚲🚏🛣️🚦⛽🛞🚉🚆✈️🚢🛻🚑🚒🚓'],
    ['الخدمات', '🔧🔨🛠️⚙️🔩🧰🪛🔌💡🔋🧹🧽🛢️🪣🧯🔑🔐🗜️📐🧪'],
    ['الأعمال', '📋📝📄📁🗂️📊📈📉💼🏢🏭🏗️🏦📣📢🎯💰💳🎫🧾🔖🏷️📦📮🖨️'],
    ['التواصل', '💬🗨️📞☎️📱✉️📧📨🌐📡🔔📻🎙️📺🤳💌🔍'],
    ['أشخاص', '👤👥🧑‍💼🧑‍🔧🧑‍🎓👨‍👩‍👧🧑‍✈️🧑‍🏭🤝🎓🏆🎁🥇👋🙋♿🧓👶'],
    ['أماكن ومناسبات', '📍🗺️🧭🏛️🕌🏪🏨🎉🎪🎡🎆🌴🏖️🌙☀️⭐🔥✨❤️🕓📅⏳'],
    ['رموز', '✅❌⚠️❓❗ℹ️🛡️🔒♻️🆓🆕🔝➕➡️⬆️🔶🔷🟡🟢🔴'],
  ];
  const all = SETS.flatMap(([, s]) => [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(s)].map(x => x.segment));
  // حقل منتقٍ: name للقيمة، attrs سمات إضافية للحقل المخفي (مثل data-p="icon")
  ST.iconField = ({ name = 'icon', value = '', attrs = '', label = '' } = {}) => `<div class="ipk" data-ipk>${label ? `<label class="ipk-l">${esc(label)}</label>` : ''}<input type="hidden" name="${esc(name)}" value="${esc(value)}" ${attrs}><button type="button" class="ipk-cur" aria-haspopup="dialog" aria-expanded="false" title="اختر أيقونة"><span class="ipk-e">${esc(value || '➕')}</span><i>اختر</i></button></div>`;
  let pop = null;
  function close() { if (!pop) return; pop.el.remove(); pop.btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('keydown', pop.key, true); document.removeEventListener('pointerdown', pop.out, true); window.removeEventListener('resize', close); pop = null; }
  function open(root) {
    close(); const btn = root.querySelector('.ipk-cur'), inp = root.querySelector('input[type=hidden]');
    const el = document.createElement('div'); el.className = 'ipk-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'اختيار أيقونة');
    el.innerHTML = `<div class="ipk-s"><input type="search" placeholder="الصق أي إيموجي أو اختر من القائمة" maxlength="8" aria-label="إيموجي مخصّص"><button type="button" class="btn btn-primary btn-sm" data-use>استخدم</button></div>
      <div class="ipk-tabs" role="tablist">${SETS.map(([n], i) => `<button type="button" role="tab" data-t="${i}" class="${i ? '' : 'on'}">${n}</button>`).join('')}</div>
      <div class="ipk-g" role="listbox" aria-label="الأيقونات"></div><div class="ipk-ft"><button type="button" class="linkish" data-clear>بلا أيقونة</button></div>`;
    document.body.appendChild(el);
    const g = el.querySelector('.ipk-g'), cur = () => inp.value;
    const paint = i => { const set = [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(SETS[i][1])].map(x => x.segment); g.innerHTML = set.map(e => `<button type="button" role="option" aria-selected="${e === cur()}" class="${e === cur() ? 'on' : ''}" data-e="${esc(e)}">${e}</button>`).join(''); };
    paint(0);
    const pick = e => { inp.value = e; btn.querySelector('.ipk-e').textContent = e || '➕'; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); close(); btn.focus(); };
    el.addEventListener('click', ev => { const t = ev.target.closest('[data-t]'); if (t) { el.querySelectorAll('.ipk-tabs button').forEach(x => x.classList.toggle('on', x === t)); paint(+t.dataset.t); return; } const e = ev.target.closest('[data-e]'); if (e) return pick(e.dataset.e); if (ev.target.closest('[data-clear]')) return pick(''); if (ev.target.closest('[data-use]')) { const v = [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(el.querySelector('input').value.trim())].slice(0, 2).map(x => x.segment).join(''); if (v) pick(v); } });
    el.querySelector('input').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.querySelector('[data-use]').click(); } });
    // التموضع تحت الزر داخل الشاشة
    const r = btn.getBoundingClientRect(), W = Math.min(340, innerWidth - 16); el.style.width = W + 'px'; let left = Math.min(Math.max(8, r.right - W), innerWidth - W - 8), top = r.bottom + 6; if (top + 380 > innerHeight && r.top > 380) top = r.top - 6 - 380; el.style.left = left + 'px'; el.style.top = Math.max(8, top) + 'px';
    pop = { el, btn, key: e => { if (e.key === 'Escape') { e.stopPropagation(); close(); btn.focus(); } }, out: e => { if (!el.contains(e.target) && !root.contains(e.target)) close(); } };
    document.addEventListener('keydown', pop.key, true); document.addEventListener('pointerdown', pop.out, true); window.addEventListener('resize', close);
    btn.setAttribute('aria-expanded', 'true'); setTimeout(() => el.querySelector('input').focus({ preventScroll: true }), 30);
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-ipk] .ipk-cur'); if (!b) return; e.preventDefault(); const root = b.closest('[data-ipk]'); if (pop && pop.btn === b) close(); else open(root); });
  ST.ICON_SET = all;
})();
