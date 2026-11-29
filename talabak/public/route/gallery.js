(function () {
  'use strict';
  const M = window.MUB, LABELS = { pulse: ['١', 'نبض المدينة', 'ليلية سينمائية'], darb: ['٢', 'درب الحكاية', 'روح المباركية'], paper: ['٣', 'مدينة من ورق', 'مجسّمة بطبقات'], atlas: ['٤', 'أطلس الرحلة', 'تحريري فاخر'], orbit: ['٥', 'مدار المهرجان', 'عدسة مضيئة'] };
  const tabs = document.getElementById('tabs'), stage = document.getElementById('stage'); let cur = null;
  const names = Object.keys(LABELS).filter(n => M.designs[n]);
  function show(n) { if (!M.designs[n]) n = names[0]; cur = n; history.replaceState(null, '', '#' + n); stage.innerHTML = ''; const host = document.createElement('div'); host.dataset.mub = n; stage.appendChild(host); M.mount(host, n);
    tabs.querySelectorAll('button').forEach(b => { const on = b.dataset.n === n; b.setAttribute('aria-selected', String(on)); b.classList.toggle('on', on); }); document.body.dataset.design = n; }
  names.forEach(n => { const b = document.createElement('button'); b.type = 'button'; b.dataset.n = n; b.setAttribute('role', 'tab'); b.innerHTML = `<b>${LABELS[n][0]}</b><span>${LABELS[n][1]}<small>${LABELS[n][2]}</small></span>`; b.onclick = () => show(n); tabs.appendChild(b); });
  tabs.setAttribute('role', 'tablist');
  show((location.hash || '').slice(1));
})();
