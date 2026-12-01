/* البصمة (WebAuthn) في المتصفح: Face ID / Touch ID / Windows Hello / بصمة أندرويد. البصمة لا تغادر الجهاز؛ يصل الخادم توقيع فقط. */
(function () {
  'use strict';
  const toB = s => { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)); return Uint8Array.from(b, c => c.charCodeAt(0)).buffer; };
  const toS = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const ua = navigator.userAgent || '', touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const os = /iPhone/.test(ua) ? 'iphone' : (/iPad/.test(ua) || touchMac) ? 'ipad' : /Android/.test(ua) ? 'android' : /Macintosh|Mac OS X/.test(ua) ? 'mac' : /Windows/.test(ua) ? 'windows' : 'other';
  const LABEL = { iphone: 'Face ID', ipad: 'Face ID / Touch ID', mac: 'Touch ID', windows: 'Windows Hello', android: 'بصمة الجهاز', other: 'قفل الجهاز' };
  const DEVICE = { iphone: 'iPhone', ipad: 'iPad', mac: 'Mac', windows: 'Windows', android: 'Android', other: 'جهاز' };
  const KIND = { iphone: 'face', ipad: 'face', mac: 'finger', windows: 'face', android: 'finger', other: 'lock' };
  const browser = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Brave/.test(ua) ? 'Brave' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : '';
  let avail = null;
  const latin = /^[A-Za-z]/.test(LABEL[os]);
  const KP = {
    label: LABEL[os], by: (latin ? 'بـ ' : 'ب') + LABEL[os], kind: KIND[os], deviceName: DEVICE[os] + (browser ? ' · ' + browser : ''),
    basic: () => !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext),
    async available() {
      if (avail !== null) return avail; if (!KP.basic()) return (avail = false);
      try { avail = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch { avail = false; }
      return avail;
    },
    async create(o) {
      const pk = { ...o, challenge: toB(o.challenge), user: { ...o.user, id: toB(o.user.id) }, excludeCredentials: (o.excludeCredentials || []).map(c => ({ ...c, id: toB(c.id) })) };
      const c = await navigator.credentials.create({ publicKey: pk });
      return { id: c.id, clientDataJSON: toS(c.response.clientDataJSON), attestationObject: toS(c.response.attestationObject), transports: c.response.getTransports ? c.response.getTransports() : [] };
    },
    async get(o) {
      const pk = { ...o, challenge: toB(o.challenge), allowCredentials: (o.allowCredentials || []).map(c => ({ ...c, id: toB(c.id) })) };
      const c = await navigator.credentials.get({ publicKey: pk });
      return { id: c.id, clientDataJSON: toS(c.response.clientDataJSON), authenticatorData: toS(c.response.authenticatorData), signature: toS(c.response.signature), userHandle: c.response.userHandle && c.response.userHandle.byteLength ? toS(c.response.userHandle) : null };
    },
    // رسالة مفهومة لأخطاء المتصفح
    why(e) {
      const n = e && e.name;
      if (n === 'NotAllowedError') return 'أُلغيت العملية أو انتهى وقتها.';
      if (n === 'InvalidStateError') return 'هذا الجهاز مسجّل مسبقًا.';
      if (n === 'SecurityError') return 'البصمة تعمل فقط على الرابط الآمن (https) للموقع.';
      if (n === 'NotSupportedError') return 'هذا الجهاز لا يدعم البصمة.';
      return (e && e.message) || 'تعذّر التحقق بالبصمة.';
    },
    // رسم فني للبصمة: وجه بخط مسح، أو بصمة إصبع
    art(kind) {
      kind = kind || KP.kind;
      if (kind === 'face') return '<svg class="bio bio-face" viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"><path d="M14 40V26a12 12 0 0 1 12-12h14M80 14h14a12 12 0 0 1 12 12v14M106 80v14a12 12 0 0 1-12 12H80M40 106H26a12 12 0 0 1-12-12V80"/><path class="bio-f" d="M44 46v6M76 46v6M60 46v20h-6M46 80c8 7 20 7 28 0"/></g><rect class="bio-scan" x="18" y="18" width="84" height="5" rx="2.5"/></svg>';
      if (kind === 'finger') return '<svg class="bio bio-finger" viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M34 38a34 34 0 0 1 52 0"/><path d="M28 62c0-18 14-32 32-32s32 14 32 32v4"/><path d="M40 92c-3-8-4-16-4-26a24 24 0 0 1 48 0c0 8-1 14-3 20"/><path d="M52 98c-3-10-4-20-4-32a12 12 0 0 1 24 0c0 14-2 24-6 34"/><path d="M60 66c0 14-2 26-7 38"/></g><rect class="bio-scan" x="20" y="22" width="80" height="5" rx="2.5"/></svg>';
      return '<svg class="bio" viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"><rect x="28" y="52" width="64" height="48" rx="10"/><path d="M42 52V40a18 18 0 0 1 36 0v12"/><path d="M60 70v12"/></g></svg>';
    },
  };
  window.KP = KP;
})();
