/* لافتة الإعلان: بطاقة عائمة بأيقونة نابضة وطريق متحرك. تُستخدم في صفحة الزوار وصفحة الموظفين. */
(function () {
  'use strict';
  const ICON = { info: 'M12 8h.01M11 12h1v5h1', warn: 'M12 4 3 20h18L12 4zm0 6v5m0 3h.01', urgent: 'M6 16V11a6 6 0 1 1 12 0v5l2 2H4l2-2zm4 4a2 2 0 0 0 4 0' };
  const seen = k => { try { return sessionStorage.getItem('kn_' + k) === '1'; } catch { return false; } };
  const mark = k => { try { sessionStorage.setItem('kn_' + k, '1'); } catch { /* */ } };
  const key = n => (n.id || '') + '|' + n.text.length + '|' + n.text.slice(0, 20);
  function set(n, opt) {
    opt = opt || {}; const hid = opt.host || 'knote'; let el = document.getElementById(hid);
    if (!n || !n.text || seen(key(n))) { if (el) { el.classList.add('kn-out'); setTimeout(() => el.remove(), 350); } if (opt.on) opt.on(false); return; }
    const lv = /^(info|warn|urgent)$/.test(n.level) ? n.level : 'info', k = key(n);
    if (el && el.dataset.k === k) return;
    if (el) el.remove();
    el = document.createElement('aside'); el.id = hid; el.dataset.k = k; el.className = `kn kn-${lv} ${opt.mode === 'flow' ? 'kn-flow' : 'kn-fixed'}`; el.setAttribute('role', lv === 'urgent' ? 'alert' : 'status');
    el.innerHTML = `<span class="kn-ic" aria-hidden="true"><i></i><i></i><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[lv]}"/></svg></span><p class="kn-tx"></p><button type="button" class="kn-x" aria-label="${(opt.closeLabel || 'إغلاق').replace(/"/g, '')}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button><span class="kn-road" aria-hidden="true"><b>🚌</b></span>`;
    el.querySelector('.kn-tx').textContent = n.text;
    el.querySelector('.kn-x').onclick = () => { mark(k); if (opt.on) opt.on(false); el.classList.add('kn-out'); setTimeout(() => el.remove(), 350); };
    if (opt.on) opt.on(true);
    if (opt.after && opt.after.parentNode) opt.after.after(el); else document.body.prepend(el);
  }
  window.KNotice = { set };
})();
