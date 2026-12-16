/* KPTC — عناصر البوابة الداخلية القائمة: التعاميم، أوقات الصلاة، القرارات، الروابط، الصحف، التقويم، الدعم الفني، مركز المعلومات */
(function(){
  'use strict';
  var K = window.KPTC; if (!K || !K.staffUser || !document.getElementById('view-dashboard')) return;
  function $(id){ return document.getElementById(id); }
  function el(tag, cls, html){ var d = document.createElement(tag); if (cls) d.className = cls; if (html != null) d.innerHTML = html; return d; }
  function toast(t){ try { showToast(t); } catch(e){} }
  var E = K.esc, P2 = function(n){ return (n < 10 ? '0' : '') + n; }, hm = function(m){ return P2(Math.floor(m / 60) % 24) + ':' + P2(m % 60); };
  function nameOf(id){ var u = K.db().staff[id]; return u ? u.name : id; }

  var LINKS = [['موقع شركة النقل العام الكويتية','http://www.kptc.com.kw/'],['بوابة الكويت الرسمية','https://www.e.gov.kw/'],['القرآن الكريم (صوتي)','http://www.tvquran.com/'],['القرآن الكريم (قراءة)','http://v2.quranflash.com/quranflash.html'],['متابعة حركة الطيران','https://www.kuwaitairport.gov.kw/ar/flights-info'],['الهيئة العامة للمعلومات المدنية','https://www.paci.gov.kw/']];
  var PAPERS = [['وكالة الأنباء الكويتية (كونا)','https://www.kuna.net.kw/'],['الراي','https://www.alraimedia.com/'],['الوطن','https://alwatan.kuwait.tt/'],['Kuwait Times','https://kuwaittimes.com/'],['السياسة','https://alseyassah.com/'],['القبس','https://www.alqabas.com/'],['الأنباء','http://www.alanba.com.kw/newspaper']];
  var TONE = {indigo:['#2E2C78','#fff'], yellow:['#FFC93C','#14133A'], green:['#1E7F55','#fff'], red:['#C2352E','#fff']};

  var css = document.createElement('style');
  css.textContent = [
  /* calmer dashboard: hide the old banner (kept for its clock ids), soften the tiles, turn quick actions into pills */
  '#view-dashboard .welcome-banner{position:absolute!important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);padding:0!important;margin:0!important;border:0!important}',
  '#view-dashboard{max-width:1180px;margin-inline:auto;width:100%;box-sizing:border-box}',
  '.in-hero{margin-bottom:14px}',
  '.in-hero-in{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,440px);gap:20px;align-items:center;border-radius:18px;padding:26px 30px 18px;color:#fff;overflow:hidden;background:linear-gradient(135deg,#2E2C78 0,#3d3a9c 100%);transition:background 1s}',
  '.in-hero-in.night{background:linear-gradient(135deg,#0d0c27 0,#23215f 100%)}.in-hero-in.dawn{background:linear-gradient(135deg,#2E2C78 0,#7a5aa6 70%,#e8a44c 130%)}.in-hero-in.dusk{background:linear-gradient(135deg,#23215f 0,#5b4a9e 60%,#d98a3a 125%)}',
  '.in-hero-in::before{content:"";position:absolute;inset:0;background:radial-gradient(40% 70% at 12% 100%,rgba(255,201,60,.22),transparent 70%),repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 1px,transparent 1px 44px);pointer-events:none}',
  '.in-hi{position:relative}.in-hi small{font-size:12.5px;color:#C9C7EA}.in-hi h2{font:700 clamp(28px,3.6vw,42px)/1.3 var(--f-display);color:#fff;margin:8px 0 2px}.in-hi p{margin:0;color:#DAD9F0;font-size:14px}',
  '.in-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}.in-chips button{border:1.5px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;border-radius:22px;padding:6px 14px;font:600 12.5px var(--f-body);cursor:pointer;transition:.2s}.in-chips button:hover{background:var(--kp-sign);color:var(--kp-ink);border-color:var(--kp-sign)}.in-chips b{color:var(--kp-sign);font-family:var(--f-display)}.in-chips button:hover b{color:var(--kp-ink)}',
  '.in-arc{position:relative}.in-arc svg{display:block;width:100%;height:auto;overflow:visible;direction:ltr}',
  '.in-arc .tr{fill:none;stroke:rgba(255,255,255,.2);stroke-width:3;stroke-dasharray:2 7;stroke-linecap:round}.in-arc .dn{fill:none;stroke:#FFC93C;stroke-width:4;stroke-linecap:round}',
  '.in-arc circle{fill:#2E2C78;stroke:rgba(255,255,255,.55);stroke-width:2.5}.in-arc circle.ps{fill:#FFC93C;stroke:#FFC93C}.in-arc circle.nx{fill:#fff;stroke:#FFC93C;stroke-width:4;animation:in-pulse 1.8s ease-in-out infinite}',
  '@keyframes in-pulse{50%{stroke-width:9;stroke-opacity:.35}}',
  '.in-arc circle.sun{fill:#FFC93C;stroke:none;filter:drop-shadow(0 0 10px rgba(255,201,60,.9))}.in-arc .moon{fill:#E8E7F5;opacity:.85}',
  '.in-arc text{text-anchor:middle;fill:#C9C7EA;font:600 11px var(--f-body)}.in-arc text.t{font:700 11.5px var(--f-display);fill:#fff}.in-arc text.nx{fill:#FFC93C}',
  '.in-now{position:absolute;inset:auto 0 6px 0;text-align:center;display:grid;gap:0}.in-now b{font:700 clamp(26px,3vw,34px) ui-monospace,Menlo,monospace;color:#fff;direction:ltr;letter-spacing:1px}.in-now span{font-size:12.5px;color:#FFC93C;font-weight:600}',
  '.in-sl{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;background:#fff;border:1.5px solid var(--border,#dcdaea);border-inline-start:6px solid var(--bg);border-radius:12px;padding:8px 14px;margin-bottom:16px}',
  '.in-sl-k{font:700 11.5px var(--f-display);background:var(--bg);color:var(--fg);border-radius:14px;padding:3px 12px;white-space:nowrap}.in-sl-k b{opacity:.75;font-weight:600;margin-inline-start:4px}',
  '.in-sl-t{all:unset;cursor:pointer;display:flex;gap:10px;align-items:baseline;min-width:0;animation:in-up .45s both}.in-sl-t b{font:700 14.5px var(--f-display);color:var(--kp-ink);white-space:nowrap}.in-sl-t span{font-size:13px;color:var(--kp-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '@keyframes in-up{from{opacity:0;translate:0 8px}}',
  '.in-sl-n{display:flex;gap:4px}.in-sl-n button{border:1.5px solid var(--kp-line-2,#cfcde6);background:#fff;border-radius:50%;width:28px;height:28px;cursor:pointer;color:var(--kp-ink);font-size:12px}.in-sl-n button:hover{background:var(--kp-sign);border-color:var(--kp-ink)}',
  '#view-dashboard .pt-strip{border-width:1.5px;border-color:var(--border,#dcdaea);box-shadow:none;border-radius:12px;margin-bottom:16px}',
  '#view-dashboard .kpi-grid{gap:12px;margin-bottom:14px}#view-dashboard .kpi-card{border-radius:14px!important;border-width:1.5px!important;padding:16px!important;transition:translate .2s,box-shadow .2s}#view-dashboard .kpi-card:hover{translate:0 -3px;box-shadow:0 10px 24px -14px rgba(20,19,58,.45)}',
  '#view-dashboard .kpi-icon{border-radius:12px!important}',
  '.in-qat{display:none!important}',
  '#view-dashboard .quick-actions{display:flex!important;flex-wrap:wrap;gap:8px!important;margin-bottom:20px!important}',
  '#view-dashboard .quick-actions .qa-card{display:flex!important;align-items:center;gap:8px;padding:8px 16px!important;border-radius:24px!important;border-width:1.5px!important;text-align:start!important;background:#fff}',
  '#view-dashboard .quick-actions .qa-card:hover{background:var(--kp-ink)!important;border-color:var(--kp-ink)!important}#view-dashboard .quick-actions .qa-card:hover .qa-name{color:var(--kp-sign)!important}#view-dashboard .quick-actions .qa-card:hover .ki{color:var(--kp-sign)}',
  '#view-dashboard .quick-actions .qa-icon{font-size:1rem!important;margin:0!important;display:inline-flex}#view-dashboard .quick-actions .qa-icon .ki{width:17px;height:17px}#view-dashboard .quick-actions .qa-name{font-size:.82rem!important;margin:0!important}#view-dashboard .quick-actions .qa-desc{}',
  '.in-tabs{border-radius:16px!important}',
  '.in-tb{display:flex;gap:4px;padding:8px 10px 0;border-bottom:1.5px solid var(--border,#dcdaea);overflow-x:auto}',
  '.in-tb button{border:0;background:none;padding:10px 16px;font:700 13.5px var(--f-display);color:var(--kp-muted);cursor:pointer;border-bottom:3px solid transparent;margin-bottom:-1.5px;white-space:nowrap;transition:color .2s}.in-tb button.on{color:var(--kp-ink);border-bottom-color:var(--kp-sign)}.in-tb button:hover{color:var(--kp-ink)}',
  '.in-pn{display:none;animation:in-up .35s both}.in-pn.on{display:block}',
  '.in-pn .in-card{border:0!important;margin:0!important;border-radius:0!important}.in-pn .in-h{border:0;padding-bottom:4px}',
  '.in-flat{border:0!important;border-radius:0!important}.in-flat .widget-head{border:0!important}',
  '.in-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}.in-2 .in-card{border-radius:16px}',
  '.in-card{background:#fff;border:1.5px solid var(--border,#dcdaea);border-radius:10px;overflow:hidden;margin-bottom:18px}',
  '.in-h{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 16px;border-bottom:1.5px solid var(--border,#dcdaea)}.in-h b{font:700 15.5px var(--f-display);color:var(--kp-ink)}',
  '.in-h input,.in-h select{border:1.5px solid var(--kp-line-2,#cfcde6);border-radius:6px;padding:6px 10px;font:500 13px var(--f-body);background:#fff}',
  '.in-t{width:100%;border-collapse:collapse;font-size:13.5px}.in-t th{text-align:right;font:700 12px var(--f-display);color:var(--kp-muted);padding:9px 14px;background:var(--kp-paper-2,#f6f3ea)}.in-t td{padding:10px 14px;border-top:1px solid var(--border,#eceaf4)}',
  '.in-t tr{cursor:pointer;transition:background .15s}.in-t tbody tr:hover{background:#FFF8E1}.in-t td:first-child{font:700 13px ui-monospace,Menlo,monospace;color:var(--kp-indigo);direction:ltr;text-align:right;white-space:nowrap}',
  '#view-decisions{min-width:0}.dx-w{display:flex;flex-direction:column;gap:10px;min-width:0;max-width:860px;margin:0 auto}',
  '.dx-need{background:#fff;border:1.5px solid #C2352E;border-radius:14px;padding:11px 14px;display:flex;flex-direction:column;gap:8px}.dx-need>b{font-size:.86rem;color:#C2352E}.dx-nr{display:flex;align-items:center;gap:10px;justify-content:space-between;min-width:0}.dx-nr>button:first-child{flex:1;min-width:0;border:0;background:none;text-align:start;font:inherit;font-size:.88rem;font-weight:700;color:var(--kp-ink,#14133A);cursor:pointer;padding:0}',
  '.dx-ok{flex:none;border:0;background:var(--kp-indigo,#2E2C78);color:#fff;border-radius:10px;padding:7px 14px;font:inherit;font-size:.82rem;font-weight:700;cursor:pointer}',
  '.dx-tb{display:flex;border:1.5px solid #E6E3DA;border-radius:12px;overflow:hidden;background:#fff}.dx-tb button{flex:1;border:0;background:none;padding:10px 4px;font:inherit;font-size:.88rem;color:var(--kp-ink,#14133A);cursor:pointer}.dx-tb button.on{background:var(--kp-indigo,#2E2C78);color:#fff;font-weight:700}.dx-tb small{opacity:.7;font-size:.72rem;margin-inline-start:4px}',
  '.dx-q{width:100%;border:1.5px solid #E6E3DA;background:#fff;border-radius:12px;padding:10px 14px;font:inherit;font-size:.9rem}',
  '.dx-ch{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.dx-ch::-webkit-scrollbar{display:none}.dx-ch button{flex:none;border:1.5px solid #E6E3DA;background:#fff;border-radius:99px;padding:5px 13px;font:inherit;font-size:.8rem;white-space:nowrap;cursor:pointer;color:var(--kp-ink,#14133A)}.dx-ch button.on{background:var(--kp-ink,#14133A);color:#fff;border-color:var(--kp-ink,#14133A);font-weight:700}',
  '.dx-r{display:flex;gap:11px;align-items:flex-start;width:100%;border:1.5px solid #E6E3DA;background:#fff;border-radius:14px;padding:11px 13px;text-align:start;font:inherit;cursor:pointer;min-width:0}.dx-r:hover{border-color:var(--kp-indigo,#2E2C78)}',
  '.dx-i{flex:none;width:34px;height:34px;border-radius:10px;background:#E8E7F6;color:var(--kp-indigo,#2E2C78);display:grid;place-items:center}.dx-i.c{background:#FFF1C7;color:#8A5A00}.dx-i svg{width:18px;height:18px}',
  '.dx-t{flex:1;min-width:0}.dx-t b{display:block;font-size:.9rem;line-height:1.55;color:var(--kp-ink,#14133A)}.dx-t small{display:flex;flex-wrap:wrap;gap:0 7px;font-size:.76rem;color:var(--kp-muted,#6A6990);margin-top:2px}.dx-t .n{font-family:ui-monospace,Menlo,monospace;direction:ltr;unicode-bidi:embed}',
  '.dx-b{flex:none;font-size:.68rem;font-weight:700;border-radius:99px;padding:1px 9px;margin-top:3px;background:#FFC93C;color:#14133A}.dx-b.m{background:#C2352E;color:#fff}.dx-b.d{background:#E4E3F0;color:#5D5C80}',
  '.dx-e{text-align:center;color:var(--kp-muted,#6A6990);padding:26px 10px;font-size:.88rem}',
  'html.kp-app .dx-t small{font-size:.72rem!important}html.kp-app .dx-t b{font-size:.88rem!important}html.kp-app .dx-r,html.kp-app .dx-ok,html.kp-app .dx-tb button,html.kp-app .dx-ch button{min-width:0!important;min-height:0!important}html.kp-app .dx-r{border-radius:14px!important;height:auto!important}html.kp-app .dx-ok{border-radius:10px!important}html.kp-app .dx-tb button{border-radius:0!important}html.kp-app .dx-ch button{border-radius:99px!important}',
  '#view-library{min-width:0}.lb-w{display:flex;flex-direction:column;gap:10px;min-width:0;max-width:860px;margin:0 auto}.lb-s{font-size:.8rem;font-weight:700;color:var(--kp-muted,#6A6990);margin:4px 2px 0}.lb-h{font-size:.78rem;color:var(--kp-muted,#6A6990);margin:0 2px}',
  '.lb-sv{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.lb-sv::-webkit-scrollbar{display:none}.lb-sc{flex:none;width:210px;display:flex;gap:9px;align-items:center;border:1.5px solid #E6E3DA;background:#fff;border-radius:14px;padding:9px 11px;text-align:start;font:inherit;cursor:pointer}.lb-sc b{font-size:.82rem;line-height:1.5;color:var(--kp-ink,#14133A);min-width:0}',
  '.lb-f{flex:none;width:34px;height:34px;border-radius:10px;background:#FBE3E1;color:#C2352E;display:grid;place-items:center;font-size:.6rem;font-weight:800}',
  '.lb-g{background:#fff;border:1.5px solid #E6E3DA;border-radius:16px;padding:4px 14px;min-width:0}.lb-gh{display:flex;align-items:center;justify-content:space-between;width:100%;border:0;background:none;padding:10px 0;font:inherit;font-weight:800;font-size:.92rem;color:var(--kp-ink,#14133A);cursor:pointer}.lb-gh span{font-weight:400;font-size:.78rem;color:var(--kp-muted,#6A6990)}',
  '.lb-r{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid #EEEBE2;min-width:0}.lb-t{flex:1;min-width:0}.lb-t b{display:block;font-size:.88rem;line-height:1.5;color:var(--kp-ink,#14133A)}.lb-t small{display:block;font-size:.74rem;color:#1E7F55}',
  '.lb-st{flex:none;border:0;background:none;color:#9A98B8;padding:4px;cursor:pointer;display:grid}.lb-st svg{width:21px;height:21px}.lb-st.on{color:#E8A900}',
  '.lb-bt{flex:none;border:1.5px solid #D9D6E8;background:none;border-radius:10px;padding:6px 13px;font:inherit;font-size:.8rem;font-weight:700;color:var(--kp-indigo,#2E2C78);cursor:pointer}.lb-bt.on{background:#E3F3EB;border-color:#E3F3EB;color:#1E7F55}',
  'html.kp-app .lb-sc,html.kp-app .lb-st,html.kp-app .lb-bt,html.kp-app .lb-gh{min-width:0!important;min-height:0!important}html.kp-app .lb-sc{border-radius:14px!important;height:auto!important}html.kp-app .lb-bt{border-radius:10px!important;width:auto!important}html.kp-app .lb-st{border-radius:0!important;width:auto!important}html.kp-app .lb-gh{border-radius:0!important}html.kp-app .lb-t b,html.kp-app .lb-sc b{font-size:.84rem!important}',
  '.dx-add{width:100%;border:1.5px dashed var(--kp-indigo,#2E2C78);background:#fff;color:var(--kp-indigo,#2E2C78);border-radius:12px;padding:10px;font:inherit;font-weight:700;font-size:.88rem;cursor:pointer}',
  '.dx-sp{display:flex;gap:6px;margin-bottom:12px}.dx-sp b{flex:1;text-align:center;font-size:.76rem;font-weight:400;color:var(--kp-muted,#6A6990);border-bottom:3px solid #E6E3DA;padding-bottom:5px}.dx-sp b.on{border-color:var(--kp-indigo,#2E2C78);color:var(--kp-ink,#14133A);font-weight:700}',
  '.dx-dz{display:grid;gap:4px;text-align:center;border:2px dashed #CFCDE0;border-radius:14px;padding:18px 10px;font-size:.88rem;font-weight:700;color:var(--kp-ink,#14133A);cursor:pointer}.dx-dz small{font-weight:400;font-size:.76rem;color:var(--kp-muted,#6A6990)}.dx-m{font-size:.8rem;color:var(--kp-muted,#6A6990);margin:6px 0}',
  '.dx-th{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.dx-th div{position:relative;border:1px solid #E6E3DA;border-radius:8px;overflow:hidden;aspect-ratio:1/1.3;background:#f6f5f0}.dx-th img{width:100%;height:100%;object-fit:cover}.dx-th button{position:absolute;top:4px;inset-inline-start:4px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(20,19,58,.8);color:#fff;font-size:1rem;line-height:1;cursor:pointer;padding:0}',
  '.dx-bt{display:flex;gap:8px;margin-top:10px}.dx-bt .pt-btn{flex:1}.dx-rd{display:flex!important;flex-direction:row!important;align-items:flex-start;gap:10px;border:1.5px solid #E6E3DA;border-radius:12px;padding:10px 12px}.dx-rd span{display:grid}.dx-rd small{font-size:.76rem;color:var(--kp-muted,#6A6990)}.dx-rd input{width:auto!important;margin-top:4px}',
  '.dx-vw{position:fixed;inset:0;z-index:900;background:#0B0A24;display:flex;flex-direction:column;color:#fff;padding-top:var(--sat,0px)}.dx-vh{display:flex;align-items:flex-start;gap:10px;padding:12px 14px;background:#14133A}.dx-vh span{flex:1;min-width:0}.dx-vh b{display:block;font-size:.92rem;line-height:1.5}.dx-vh small{display:block;font-size:.74rem;opacity:.75}.dx-vx{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:#2a2970;color:#fff;font-size:1.3rem;cursor:pointer;padding:0}',
  '.dx-vc{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;display:block;padding:10px;text-align:center;overscroll-behavior:contain}.dx-vc img{display:inline-block;max-width:none;background:#fff;border-radius:4px}',
  '.dx-vb{background:#14133A;padding:8px 10px calc(8px + var(--sab,0px));display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.dx-vb>div{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center}.dx-vb button,.dx-va{border:1px solid #4a4980;background:#1d1c52;color:#fff;border-radius:10px;padding:6px 12px;font:inherit;font-size:.8rem;cursor:pointer;text-decoration:none}.dx-vb button.on{background:#FFC93C;color:#14133A;border-color:#FFC93C;font-weight:700}.dx-vb span{font-size:.78rem;min-width:42px;text-align:center}',
  'html.kp-dk .dx-vw{filter:invert(1) hue-rotate(180deg)}html.kp-dk .dx-vw img{filter:none}',
  'html.kp-app .dx-add,html.kp-app .dx-vb button,html.kp-app .dx-vx{min-width:0!important;min-height:0!important}html.kp-app .dx-add{border-radius:12px!important}html.kp-app .dx-vb button{border-radius:10px!important}html.kp-app .dx-vx{border-radius:50%!important;width:38px!important;height:38px!important}html.kp-app .dx-th button{min-width:0!important;min-height:0!important;width:24px!important;height:24px!important;border-radius:50%!important}html.kp-app .dx-bt .pt-btn{border-radius:12px!important}',
  '#view-support{min-width:0}.sp-w{display:flex;flex-direction:column;gap:10px;min-width:0;max-width:760px;margin:0 auto}.sp-q{font-size:.9rem;color:var(--kp-ink,#14133A);margin-top:2px}',
  '.sp-ct{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.sp-ct button{border:1.5px solid #E6E3DA;background:#fff;border-radius:14px;padding:13px 8px;display:grid;gap:6px;justify-items:center;text-align:center;font:inherit;font-size:.84rem;line-height:1.4;color:var(--kp-ink,#14133A);cursor:pointer}.sp-ct button[aria-pressed=true]{border-color:var(--kp-indigo,#2E2C78);background:#E8E7F6;font-weight:700}.sp-ct svg{width:24px;height:24px;stroke:var(--kp-indigo,#2E2C78);fill:none;stroke-width:1.8}',
  '.sp-fm{display:grid;gap:10px;min-width:0}.sp-fm label{display:grid;gap:4px;font-size:.8rem;font-weight:700;color:var(--kp-ink,#14133A)}.sp-fm input,.sp-fm textarea,.sp-fm select{border:1.5px solid #E6E3DA;border-radius:10px;padding:10px 12px;font:inherit;font-size:.9rem;background:#fff;width:100%;min-width:0}',
  '.sp-mr{border:1.5px dashed #CFCDE0;border-radius:12px;padding:9px 12px;font-size:.84rem}.sp-mr summary{cursor:pointer;font-weight:700;color:var(--kp-indigo,#2E2C78)}.sp-mr .sp-fm{margin-top:10px}.sp-au{font-size:.76rem;color:var(--kp-muted,#6A6990);font-weight:400}',
  '.sp-bt{border:1.5px solid #D9D6E8;background:#fff;color:var(--kp-indigo,#2E2C78);border-radius:10px;padding:8px 14px;font:inherit;font-size:.82rem;font-weight:700;cursor:pointer}.sp-bt.p{background:var(--kp-indigo,#2E2C78);border-color:var(--kp-indigo,#2E2C78);color:#fff}.sp-bt.w{width:100%;padding:12px;font-size:.92rem}.sp-ac{display:flex;gap:8px;flex-wrap:wrap}',
  '.sp-tk{background:#fff;border:1.5px solid #E6E3DA;border-radius:14px;padding:12px 14px;display:grid;gap:8px;min-width:0}.sp-tk h4{margin:0;font-size:.92rem;line-height:1.5;color:var(--kp-ink,#14133A)}.sp-tk small{font-size:.76rem;color:var(--kp-muted,#6A6990)}.sp-tk p{margin:0;font-size:.86rem;line-height:1.7}.sp-ur{background:#FBE3E1;color:#C2352E;font-size:.7rem;font-weight:700;border-radius:99px;padding:1px 9px;margin-inline-start:6px}',
  '.sp-pr{display:flex;gap:4px}.sp-pr i{flex:1;height:5px;border-radius:3px;background:#E6E3DA}.sp-pr i.d{background:#1E7F55}.sp-pr i.c{background:#FFC93C}.sp-pl{display:flex;justify-content:space-between;font-size:.72rem;color:var(--kp-muted,#6A6990)}.sp-pl .on{color:var(--kp-ink,#14133A);font-weight:700}',
  '.sp-rp{font-size:.82rem;background:#EEEDF8;border-radius:10px;padding:8px 11px;line-height:1.7}.sp-im img{max-width:120px;max-height:90px;border-radius:8px;border:1px solid #E6E3DA}',
  '.sp-cf{background:#fff;border:1.5px solid #E6E3DA;border-radius:16px;padding:22px 14px;display:grid;gap:8px;justify-items:center;text-align:center}.sp-ck{width:46px;height:46px;border-radius:50%;background:#1E7F55;color:#fff;display:grid;place-items:center}.sp-ck svg{width:24px;height:24px}.sp-cf small{color:var(--kp-muted,#6A6990);font-size:.8rem}',
  'html.kp-app .sp-ct button,html.kp-app .sp-bt{min-width:0!important;min-height:0!important}html.kp-app .sp-ct button{border-radius:14px!important;height:auto!important}html.kp-app .sp-bt{border-radius:10px!important;width:auto!important}html.kp-app .sp-bt.w{width:100%!important}html.kp-app .sp-tk h4{font-size:.9rem!important}',
  '.in-pg{display:flex;gap:6px;justify-content:center;align-items:center;padding:10px;flex-wrap:wrap}.in-pg button{border:1.5px solid var(--kp-line-2,#cfcde6);background:#fff;border-radius:5px;min-width:34px;height:32px;padding:0 10px;font:700 12.5px var(--f-display);cursor:pointer;color:var(--kp-ink)}.in-pg button.on{background:var(--kp-ink);color:var(--kp-sign);border-color:var(--kp-ink)}.in-pg button[disabled]{opacity:.4;cursor:default}',
  '.in-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}',
  '.in-l{display:grid;padding:6px 0}.in-l a{display:flex;justify-content:space-between;gap:10px;padding:9px 16px;text-decoration:none;color:var(--kp-ink);font-size:13.5px;font-weight:600;border-top:1px solid var(--border,#eceaf4);transition:background .15s,padding .15s}.in-l a:first-child{border:0}.in-l a:hover{background:#FFF8E1;padding-inline-start:22px}.in-l a::after{content:"↗";color:var(--kp-muted)}',
  '.in-rail{background:#fff;border:1.5px solid var(--border,#dcdaea);border-radius:16px;padding:12px 14px 14px;margin-bottom:16px}',
  '.in-rail-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.in-rail-h b{font:700 15px var(--f-display);color:var(--kp-ink)}.in-rail-h span{font:700 11.5px var(--f-display);background:#C2352E;color:#fff;border-radius:12px;padding:2px 10px}.in-rail-h span.ok{background:#E3F3EB;color:#1E7F55}',
  '.in-rail-s{display:flex;gap:18px;overflow-x:auto;padding:10px 8px 4px;scrollbar-width:thin}',
  '.in-pc{all:unset;cursor:pointer;flex:0 0 132px;display:grid;gap:7px;animation:in-up .45s calc(var(--i)*.07s) both}',
  '.in-pc>img,.in-pc>.in-po{width:132px;height:176px;border-radius:14px;object-fit:cover;display:grid;box-sizing:border-box;box-shadow:0 0 0 3px #fff,0 0 0 6px var(--kp-sign);transition:translate .25s var(--kp-ease),rotate .25s,box-shadow .25s}',
  '.in-pc.must>img,.in-pc.must>.in-po{box-shadow:0 0 0 3px #fff,0 0 0 6px #C2352E}',
  '.in-pc.seen>img,.in-pc.seen>.in-po{box-shadow:0 0 0 3px #fff,0 0 0 5px var(--kp-line-2,#cfcde6);filter:saturate(.75)}',
  '.in-pc:not(.seen):not(.must)>img,.in-pc:not(.seen):not(.must)>.in-po{animation:in-ring 2.4s ease-in-out infinite}@keyframes in-ring{50%{box-shadow:0 0 0 3px #fff,0 0 0 9px rgba(255,201,60,.55)}}',
  '.in-pc:hover>img,.in-pc:hover>.in-po{translate:0 -6px;rotate:-2deg}',
  '.in-pc>span{font:700 12px/1.5 var(--f-display);color:var(--kp-ink);text-align:center;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:4px}',
  '.in-po{display:grid;position:relative;background:var(--bg);color:var(--fg);padding:14px 12px;align-content:end;gap:4px;overflow:hidden;text-align:start}',
  '.in-po i{position:absolute;top:-30%;left:-30%;width:120%;aspect-ratio:1;border-radius:50%;border:22px solid currentColor;opacity:.12}',
  '.in-po small{font:700 10px var(--f-display);opacity:.8;position:relative}.in-po b{font:700 14px/1.5 var(--f-display);position:relative}',
  '.in-vw{position:fixed;inset:0;z-index:9500;background:rgba(11,10,34,.94);display:grid;place-items:center;padding:14px;animation:kp-fade .25s both}@keyframes kp-fade{from{opacity:0}}',
  '.in-vw-in{position:relative;width:min(460px,100%);display:grid;gap:12px;justify-items:center;animation:in-pop .4s cubic-bezier(.3,1.4,.5,1) both}@keyframes in-pop{from{scale:.86;opacity:0}}',
  '.in-vw-p{display:flex;gap:5px;width:100%}.in-vw-p i{flex:1;height:4px;border-radius:2px;background:rgba(255,255,255,.25)}.in-vw-p i.done{background:#fff}.in-vw-p i.on{background:var(--kp-sign)}',
  '.in-vw-x{position:absolute;top:26px;left:10px;z-index:2;width:36px;height:36px;border-radius:50%;border:0;background:rgba(11,10,34,.6);color:#fff;font-size:20px;cursor:pointer}',
  '.in-vw-b{width:100%;border-radius:22px;overflow:hidden;max-height:66vh;display:grid;background:#000}.in-vw-b img{width:100%;max-height:66vh;object-fit:contain;display:block}',
  '.in-vw-b .in-po{min-height:min(60vh,520px);padding:34px 28px;gap:10px}.in-vw-b .in-po small{font-size:13px}.in-vw-b .in-po b{font-size:clamp(26px,5vw,36px);line-height:1.45}.in-vw-b .in-po p{margin:0;font-size:16px;line-height:2;position:relative}.in-vw-b .in-po em{font-style:normal;font-size:12px;opacity:.75;margin-top:10px;position:relative}',
  '.in-vw-c{color:#fff;text-align:center;display:grid;gap:2px}.in-vw-c b{font:700 16px var(--f-display)}.in-vw-c span{font-size:13.5px;color:#C9C7EA}',
  '.in-vw-a{display:grid;grid-template-columns:auto 1fr auto;gap:10px;width:100%}.in-vw-a button{border:2px solid rgba(255,255,255,.5);background:none;color:#fff;border-radius:26px;height:46px;min-width:46px;font:700 15px var(--f-display);cursor:pointer}.in-vw-a button[disabled]{opacity:.25;cursor:default}',
  '.in-vw-a .ack{background:var(--kp-sign);color:var(--kp-ink);border-color:var(--kp-sign)}.in-vw-a .ack.done{background:#1E7F55;border-color:#1E7F55;color:#fff}',
  '.in-vw-s{color:#C9C7EA;font-size:12px}',
  '.in-dk{border-radius:16px!important;overflow:visible!important}.in-dk-g{display:grid;grid-template-columns:190px minmax(0,1fr);gap:20px;padding:20px}',
  '.in-pad{display:grid;gap:10px;align-content:start;justify-items:center}',
  '.in-pad-r{display:flex;gap:22px;margin-bottom:-18px;position:relative;z-index:2}.in-pad-r i{width:9px;height:26px;border-radius:5px;background:linear-gradient(180deg,#8f8dc0,#14133A)}',
  '.in-page{width:176px;background:#fff;border:2px solid var(--kp-ink);border-radius:12px;box-shadow:0 5px 0 #fff,0 7px 0 var(--kp-ink),0 12px 0 #fff,0 14px 0 var(--kp-ink);text-align:center;overflow:hidden;display:grid;transform-origin:top center}',
  '.in-page.fwd{animation:in-flip .5s cubic-bezier(.3,1.3,.5,1) both}.in-page.back{animation:in-flipb .5s cubic-bezier(.3,1.3,.5,1) both}@keyframes in-flip{from{transform:perspective(600px) rotateX(-80deg);opacity:.2}}@keyframes in-flipb{from{transform:perspective(600px) rotateX(60deg) translateY(-10px);opacity:.2}}',
  '.in-page small{background:#C2352E;color:#fff;font:700 14px var(--f-display);padding:16px 6px 7px}.in-page b{font:700 76px/1.15 var(--f-display);color:var(--kp-ink)}.in-page span{font:700 13px var(--f-display);color:var(--kp-indigo)}.in-page em{font-style:normal;font-size:11.5px;color:var(--kp-muted);padding:2px 6px 12px}',
  '.in-pad-n{display:flex;gap:6px;margin-top:16px}.in-pad-n button{border:1.5px solid var(--kp-line-2,#cfcde6);background:#fff;border-radius:18px;height:30px;min-width:30px;padding:0 10px;font:700 12px var(--f-display);cursor:pointer;color:var(--kp-ink)}.in-pad-n button:hover{background:var(--kp-sign);border-color:var(--kp-ink)}',
  '.in-pad-e{display:grid;gap:5px;width:100%}.in-pad-e span{font-size:12.5px;font-weight:600;background:#FFF8E1;border-inline-start:4px solid var(--kp-sign);border-radius:4px;padding:5px 9px;color:var(--kp-ink)}.in-pad-e .no,.in-up .no{background:none;border:0;color:var(--kp-muted);font-weight:500;text-align:center;font-size:12px}',
  '.in-mo-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.in-mo-h b{font:700 16px var(--f-display);color:var(--kp-ink)}.in-mo-h button{border:1.5px solid var(--kp-line-2,#cfcde6);background:#fff;border-radius:50%;width:28px;height:28px;cursor:pointer;margin-inline-start:4px}',
  '.in-cg{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;justify-items:center}.in-cg small{font:600 10.5px var(--f-body);color:var(--kp-muted);padding-bottom:2px}.in-cg small.we{color:#C2352E}',
  '.in-cg button{position:relative;width:34px;height:34px;border-radius:50%;border:0;background:var(--kp-paper-2,#f6f3ea);font:600 12.5px var(--f-body);color:var(--kp-ink);cursor:pointer;transition:scale .15s,background .15s}.in-cg button:hover{scale:1.18;background:#fff;box-shadow:0 0 0 2px var(--kp-ink)}',
  '.in-cg button.past{background:none;color:#a9a7c0}.in-cg button.we{color:#C2352E}.in-cg button.ev{background:var(--kp-sign);color:var(--kp-ink);font-weight:700}.in-cg button.ev.past{background:#F6E7B5}',
  '.in-cg button.td{background:var(--kp-ink);color:var(--kp-sign);font-weight:700}.in-cg button.td.ev::after{content:"";position:absolute;top:-2px;left:-2px;width:10px;height:10px;border-radius:50%;background:var(--kp-sign);border:2px solid #fff}.in-cg button.sel{box-shadow:0 0 0 2px #fff,0 0 0 4px var(--kp-ink)}',
  '.in-up{display:grid;gap:6px;margin-top:14px;border-top:1px dashed var(--kp-line-2,#cfcde6);padding-top:12px}.in-up>b{font:700 12.5px var(--f-display);color:var(--kp-muted)}',
  '.in-up button{all:unset;cursor:pointer;display:grid;grid-template-columns:86px 1fr;gap:10px;align-items:center;font-size:13px;font-weight:600;color:var(--kp-ink);padding:4px 0}.in-up button i{font:700 11.5px var(--f-display);font-style:normal;background:var(--kp-ink);color:var(--kp-sign);border-radius:12px;padding:2px 8px;text-align:center}.in-up button:hover span{color:var(--kp-indigo)}',
  '.in-2{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)!important}',
  /* v81: tasks first, then what needs attention; prayer times fold behind a chip */
  '#view-dashboard .quick-actions{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px!important;margin-bottom:16px!important}',
  '#view-dashboard .quick-actions .qa-card{display:flex!important;flex-direction:column;align-items:flex-start;gap:6px;padding:16px!important;border-radius:16px!important;border:1.5px solid var(--kp-line,#e0ded4)!important;background:#fff;text-align:start!important;transition:translate .15s,border-color .15s;cursor:pointer}',
  '#view-dashboard .quick-actions .qa-card:hover{translate:0 -2px;border-color:#2E2C78!important;background:#fff!important}#view-dashboard .quick-actions .qa-card:hover .qa-name{color:#2E2C78!important}#view-dashboard .quick-actions .qa-card:hover .ki{color:#2E2C78}',
  '#view-dashboard .quick-actions .qa-icon{width:42px;height:42px;border-radius:12px;background:#EAE9FA;color:#2E2C78;display:grid!important;place-items:center;margin:0 0 4px!important;font-size:1rem!important}#view-dashboard .quick-actions .qa-icon .ki{width:21px;height:21px}',
  '#view-dashboard .quick-actions .qa-card:first-child .qa-icon{background:#FFC93C;color:#14133A}',
  '#view-dashboard .quick-actions .qa-name{font:700 15px var(--f-display)!important;color:#14133A!important;margin:0!important}#view-dashboard .quick-actions .qa-desc{display:block!important;font-size:12.5px!important;color:#5E5C86!important;line-height:1.5}',
  '.in-qat{font:700 16px var(--f-display)!important;color:#14133A!important;margin:6px 0 10px!important}',
  '.dh{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:16px}.dh h2{font:800 clamp(22px,2.6vw,28px)/1.3 var(--f-display);color:#14133A;margin:0}.dh p{margin:2px 0 0;color:#5E5C86;font-size:13.5px}',
  '.dh .in-chips{margin-top:12px}.dh .in-chips button{border-color:#CFCDE6;background:#fff;color:#14133A}.dh .in-chips b{color:#2E2C78}.dh .in-chips button:hover b{color:#14133A}',
  '.dh-pr{display:inline-flex;align-items:center;gap:8px;border:1.5px solid #CFCDE6;background:#fff;border-radius:22px;padding:7px 14px;font:700 13px var(--f-body);color:#14133A;cursor:pointer}.dh-pr:hover{border-color:#2E2C78}.dh-pr svg{width:17px;height:17px;color:#2E2C78;transition:rotate .2s}.dh-pr[aria-expanded=true] .ch{rotate:180deg}.dh-pr small{color:#5E5C86;font-weight:500}',
  '.in-hero-in.pop{margin-bottom:16px;animation:in-up .3s both}',
  '.ds-g{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:14px;margin-bottom:16px}',
  '.ds-c{background:#fff;border:1.5px solid var(--kp-line,#e0ded4);border-radius:16px;padding:14px 16px}',
  '.ds-h{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}.ds-h b{font:700 15.5px var(--f-display);color:#14133A}',
  '.ds-n{background:#C2352E;color:#fff;border-radius:10px;font:700 12px var(--f-body);padding:0 9px}.ds-n.z{background:#1E7F55}',
  '.ds-l{border:0;background:none;color:#2E2C78;font:700 12.5px var(--f-body);cursor:pointer;text-decoration:underline;text-underline-offset:3px}',
  '.ds-r{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid #EEEDF5}.ds-r:first-of-type{border-top:0}',
  '.ds-t{all:unset;cursor:pointer;display:flex;align-items:center;gap:10px;flex:1;min-width:0}.ds-t i{width:34px;height:34px;border-radius:10px;background:#E4E3F6;color:#2E2C78;display:grid;place-items:center;flex:none}.ds-t i svg{width:18px;height:18px}.ds-r.must .ds-t i{background:#FBE3E1;color:#C2352E}',
  '.ds-t span{display:block;min-width:0}.ds-t b{display:block;font:700 14px/1.4 var(--f-body);color:#14133A}.ds-t small{color:#5E5C86;font-size:12.5px}',
  '.ds-ok{border:1.5px solid #2E2C78;background:#fff;color:#2E2C78;border-radius:10px;padding:4px 14px;font:700 12.5px var(--f-body);cursor:pointer;flex:none}.ds-ok:hover{background:#2E2C78;color:#fff}',
  '.ds-dn{font-size:12.5px;color:#7A78A3;flex:none}.ds-r.dn .ds-t{opacity:.55}',
  '.ds-q{padding:9px 0;border-top:1px solid #EEEDF5}.ds-q:first-of-type{border-top:0}.ds-q b{display:block;font:700 14px/1.4 var(--f-body);color:#14133A}.ds-q small{color:#5E5C86;font-size:12.5px}',
  '.ds-s{display:flex;align-items:flex-start;margin-top:8px;font-size:11.5px;color:#5E5C86}.ds-s u{text-decoration:none;display:flex;flex-direction:column;align-items:center;gap:3px;flex:none;text-align:center;min-width:44px}.ds-s u:before{content:"";width:12px;height:12px;border-radius:50%;background:#CFCDE6}.ds-s u.d:before{background:#2E2C78}.ds-s u.c:before{background:#FFC93C;box-shadow:0 0 0 4px rgba(255,201,60,.35)}.ds-s s{flex:1;height:2px;background:#CFCDE6;margin:5px 3px 0}.ds-s s.d{background:#2E2C78}',
  '.ds-e{color:#5E5C86;font-size:13.5px;padding:10px 0}',
  '#view-dashboard .kpi-grid{margin-bottom:16px}',
  '.sb-user .pt-role{display:none!important}',
  '.sb-nav:not(.more) .sb-more,.sb-eh{display:none!important}',
  '.sb-mt{display:flex;align-items:center;justify-content:center;gap:8px;width:calc(100% - 4px);margin:10px 2px 4px;border:1.5px dashed rgba(255,255,255,.3);background:none;color:#C9C7EE;border-radius:10px;padding:8px;font:700 12.5px var(--f-body);cursor:pointer}.sb-mt:hover{color:#fff;border-color:#fff}',
  '@media(min-width:901px){.topbar .tb-out{display:none!important}#inTabs,#inBd{display:none!important}}',
  '@media(max-width:900px){.ds-g{grid-template-columns:1fr}#view-dashboard .quick-actions{grid-template-columns:1fr 1fr!important;gap:10px!important}#view-dashboard .quick-actions .qa-card{padding:12px!important}#view-dashboard .quick-actions .qa-icon{width:36px;height:36px}.main-area{padding-bottom:78px}',
  '  #inTabs{position:fixed;inset:auto 0 0 0;z-index:300;display:none;grid-template-columns:repeat(4,1fr);background:#fff;border-top:1px solid #E1DFEC;padding:6px 4px calc(10px + env(safe-area-inset-bottom,0px));box-shadow:0 -8px 24px -16px rgba(20,19,58,.4)}#portal.show #inTabs{display:grid}',
  '  #inTabs button{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;font:600 11.5px var(--f-body);color:#5E5C86;position:relative;padding:4px 0}#inTabs button.on{color:#2E2C78;font-weight:800}#inTabs svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}',
  '  #inTabs em{position:absolute;top:-2px;inset-inline-start:calc(50% + 6px);background:#C2352E;color:#fff;border-radius:8px;font:700 10px var(--f-body);font-style:normal;padding:0 5px}',
  '  #inBd{position:fixed;inset:0;background:rgba(20,19,58,.5);z-index:190;display:none}#inBd.on{display:block}.sidebar{z-index:250!important}}',
  /* v82: notifications that work */
  '.nf-h{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}.nf-h h3{font:800 21px var(--f-display);color:#14133A;margin:0}.nf-h h3 small{font:600 14px var(--f-body);color:#5E5C86}',
  '.nf-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}.nf-tabs button{border:1.5px solid #E1DFEC;background:#fff;border-radius:20px;padding:6px 15px;font:600 13px var(--f-body);color:#14133A;cursor:pointer}.nf-tabs button.on{background:#2E2C78;border-color:#2E2C78;color:#fff}.nf-tabs button em{font-style:normal;margin-inline-start:6px;background:#C2352E;color:#fff;border-radius:8px;padding:0 6px;font-size:11px}',
  '.nf-g{font:700 12.5px var(--f-display);color:#5E5C86;margin:16px 0 6px}',
  '.nf-i{display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid #E1DFEC;border-radius:14px;padding:12px 14px;margin-bottom:8px;cursor:pointer;transition:border-color .15s}.nf-i:hover{border-color:#2E2C78}.nf-i.u{border-color:#CFCDE6;box-shadow:inset -4px 0 0 #FFC93C}.nf-i:not(.u) .nf-b p{opacity:.8}.nf-i:not(.u){opacity:.82}',
  '.nf-i>i{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;flex:none}.nf-i>i svg{width:20px;height:20px}',
  '.nf-b{flex:1;min-width:0}.nf-b b{display:block;font:700 14.5px/1.5 var(--f-body);color:#14133A}.nf-b p{margin:2px 0 0;color:#5E5C86;font-size:13px;line-height:1.7}.nf-b small{color:#7A78A3;font-size:12px}',
  '.nf-a{display:flex;gap:10px;margin-top:8px;align-items:center;flex-wrap:wrap}',
  '.nf-btn{border:1.5px solid #2E2C78;background:#fff;color:#2E2C78;border-radius:10px;padding:5px 14px;font:700 12.5px var(--f-body);cursor:pointer}.nf-btn:hover{background:#2E2C78;color:#fff}.nf-btn.y{background:#FFC93C;border-color:#FFC93C;color:#14133A}.nf-btn.y:hover{background:#FFD45E;color:#14133A}.nf-ok{font:700 12.5px var(--f-body);color:#1E7F55}',
  '.nf-pin{background:linear-gradient(150deg,#2E2C78,#14133A);color:#fff;border-radius:18px;padding:16px 20px;margin-bottom:14px;display:flex;gap:14px;align-items:center;flex-wrap:wrap}.nf-pin h4{font:700 16.5px var(--f-display);margin:0}.nf-pin p{margin:2px 0 0;color:#C9C7EE;font-size:13.5px}.nf-pin .nf-btn{margin-inline-start:auto;padding:9px 22px;font-size:14px}.nf-pin.z{background:#E3F3EB;color:#14133A}.nf-pin.z p{color:#1E7F55}',
  '.nf-e{text-align:center;color:#5E5C86;padding:36px 10px;background:#fff;border:1px dashed #CFCDE6;border-radius:14px}',
  '@media(max-width:700px){.nf-tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.nf-tabs button{flex:none}.nf-pin .nf-btn{width:100%;margin:0}.nf-btn{padding:8px 16px}}',
  '@media(max-width:640px){.in-dk-g{grid-template-columns:1fr}.in-cg button{width:32px;height:32px}}',
  '.in-form{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:16px}.in-form label{display:grid;gap:4px;font-size:.78rem;font-weight:700;color:var(--kp-ink)}.in-form .full{grid-column:1/-1}',
  '.in-form input,.in-form select,.in-form textarea{border:1.5px solid var(--kp-line-2,#cfcde6);border-radius:6px;padding:9px 10px;font:500 14px var(--f-body);background:#fff}',
  '.in-tk{padding:12px 16px;border-top:1px solid var(--border,#eceaf4);display:grid;gap:5px;font-size:13.5px}.in-tk .r{border-inline-start:3px solid var(--kp-sign);padding-inline-start:10px;font-size:13px}',
  '.in-st{font:700 11.5px var(--f-display);border-radius:3px;padding:1px 8px;background:#FBEFD9;color:#8A5407}.in-st.ok{background:#E3F3EB;color:#1E7F55}.in-st.in{background:#E4E3F5;color:#2E2C78}',
  '.in-lib{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;padding:16px}.in-lib div{border:1.5px solid var(--kp-line-2,#cfcde6);border-radius:8px;padding:14px;display:grid;gap:6px;border-inline-start:6px solid var(--kp-indigo)}.in-lib small{color:var(--kp-muted)}',
  '.in-doc{font-size:14.5px;line-height:2}.in-doc dl{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:0 0 12px;font-size:13.5px}.in-doc dt{color:var(--kp-muted)}.in-doc dd{margin:0;font-weight:700}',
  '@media(max-width:1000px){.in-2,.in-hero-in{grid-template-columns:1fr}.in-form{grid-template-columns:1fr}.in-sl-t span{display:none}.in-hero-in{padding:20px 18px 14px}}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---- prayer times for Kuwait City (astronomical calculation, Fajr 18°, Isha 17.5°) ---- */
  function prayers(date){
    var lat = 29.3759, lng = 47.9774, tz = 3, R = Math.PI / 180, sin = function(d){ return Math.sin(d * R); }, cos = function(d){ return Math.cos(d * R); }, tan = function(d){ return Math.tan(d * R); }, asin = function(x){ return Math.asin(x) / R; }, acos = function(x){ return Math.acos(x) / R; }, atan2 = function(y, x){ return Math.atan2(y, x) / R; };
    var fix = function(a, m){ a = a - m * Math.floor(a / m); return a < 0 ? a + m : a; };
    var y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate(); if (m <= 2){ y -= 1; m += 12; } var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    var jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5 - lng / 360;
    function sun(t){ var D = jd + t - 2451545, g = fix(357.529 + .98560028 * D, 360), q = fix(280.459 + .98564736 * D, 360), L = fix(q + 1.915 * sin(g) + .02 * sin(2 * g), 360), e = 23.439 - .00000036 * D; return {decl:asin(sin(e) * sin(L)), eqt:q / 15 - fix(atan2(cos(e) * sin(L), cos(L)) / 15, 24)}; }
    function mid(t){ return fix(12 - sun(t).eqt, 24); }
    function at(angle, t, ccw){ var dc = sun(t).decl, T = acos((-sin(angle) - sin(dc) * sin(lat)) / (cos(dc) * cos(lat))) / 15; return mid(t) + (ccw ? -T : T); }
    var dcA = sun(13 / 24).decl, asr = at(-Math.atan(1 / (1 + tan(Math.abs(lat - dcA)))) / R, 13 / 24), off = tz - lng / 15;
    var o = [['الفجر', at(18, 5 / 24, true), 2], ['الشروق', at(.833, 6 / 24, true), 2], ['الظهر', mid(.5), 2], ['العصر', asr, 3], ['المغرب', at(.833, 18 / 24), 2], ['العشاء', at(17.5, 18 / 24), 0]];
    return o.map(function(x){ return [x[0], Math.round((x[1] + off) * 60) + x[2]]; });
  }
  function hijri(d){ try { return new Intl.DateTimeFormat('ar-KW-u-ca-islamic-umalqura-nu-latn', {day:'numeric', month:'long', year:'numeric'}).format(d); } catch(e){ return ''; } }

  /* ---- views and menu ---- */
  var dash = $('view-dashboard'), anchor = $('view-news-content'), nav = document.querySelector('.sb-nav');
  function view(id){ var v = el('div', 'page-view'); v.id = 'view-' + id; anchor.parentNode.insertBefore(v, anchor); return v; }
  var vDec = view('decisions'), vSup = view('support'), vLib = view('library');
  try { pageNames.decisions = 'القرارات والتعاميم'; pageNames.support = 'الدعم الفني'; pageNames.library = 'مركز المعلومات'; } catch(e){}
  if (nav){
    var first = [].filter.call(nav.querySelectorAll('.sb-item'), function(i){ return /goTo\('news'/.test(i.getAttribute('onclick') || ''); })[0];
    [['decisions','📝','القرارات والتعاميم'],['library','📚','مركز المعلومات'],['support','🔧','الدعم الفني']].forEach(function(x){ var it = el('div', 'sb-item', '<span class="si-icon">' + x[1] + '</span> ' + x[2] + (x[0] === 'support' ? ' <span class="sb-badge" id="inSupB" style="display:none"></span>' : '')); it.setAttribute('onclick', "goTo('" + x[0] + "',this)"); if (first) first.parentNode.insertBefore(it, first); });
  }
  // the dashboard shell: one hero (greeting + the day's arc), a slim circular bar, then two tabbed cards instead of a long stack
  var wb = dash.querySelector('.welcome-banner'), hero = el('div', 'in-hero'), bar = el('div'), tabsA = el('div', 'in-card in-tabs'), row = el('div', 'in-2');
  dash.insertBefore(hero, wb); dash.insertBefore(bar, wb.nextSibling);
  var qaT = [].filter.call(dash.children, function(c){ return c.tagName === 'DIV' && !c.className && /إجراءات سريعة/.test(c.textContent) && c.textContent.length < 40; })[0]; if (qaT) qaT.classList.add('in-qat');
  var grid = dash.querySelector('.dash-grid'), wid = grid ? [].slice.call(grid.querySelectorAll(':scope > .widget')) : [];
  tabsA.innerHTML = '<div class="in-tb" role="tablist"><button type="button" class="on" data-in="ta" data-i="0">القرارات والتعاميم</button><button type="button" data-in="ta" data-i="1">آخر النشاطات</button><button type="button" data-in="ta" data-i="2">إعلانات الشركة</button></div><div class="in-pn on" id="inPd"></div><div class="in-pn"></div><div class="in-pn"></div>';
  dash.appendChild(tabsA); dash.appendChild(row);
  var qaEl = dash.querySelector('.quick-actions'), kpiEl = dash.querySelector('.kpi-grid');
  if (qaT){ qaT.textContent = 'ماذا تريد أن تنجز؟'; dash.insertBefore(qaT, bar); } if (qaEl) dash.insertBefore(qaEl, bar); if (kpiEl) dash.insertBefore(kpiEl, tabsA);
  wid.forEach(function(w, k){ var pn = tabsA.querySelectorAll('.in-pn')[k + 1]; if (pn){ pn.appendChild(w); w.classList.add('in-flat'); } }); if (grid) grid.style.display = 'none';
  var linkTab = 0;

  /* ---- circulars as posters: a rail everyone sees, a full-screen viewer, and "seen" receipts ---- */
  var vi = 0, vOpen = false, vAuto = {}, vMust = false, prOpen = false; try { prOpen = localStorage.getItem('kp.pr') === '1'; } catch(e){}
  function circ(){ var t = K.today(); return K.db().circulars.filter(function(c){ return c.on && (!c.until || c.until >= t); }); }
  function seen(c, u){ return !!(c.seenBy || {})[u.id]; }
  function poster(c, big){ var t = TONE[c.tone] || TONE.indigo; return c.img ? '<img src="' + c.img + '" alt="' + E(c.title) + '">' : '<div class="in-po" style="--bg:' + t[0] + ';--fg:' + t[1] + '"><i></i><small>تعميم' + (c.must ? ' · يلزم الاطلاع' : '') + '</small><b>' + E(c.title) + '</b>' + (big ? '<p>' + E(c.body) + '</p><em>KPTC · ' + K.date(c.d || K.today()) + '</em>' : '') + '</div>'; }
  function svgi(p){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var LEG = {leave:'إجازة', supply:'مستلزمات', invoice:'فاتورة'};
  function stepper(labels, cur){ var h = '<div class="ds-s">'; labels.forEach(function(l, i){ h += (i ? '<s class="' + (i <= cur ? 'd' : '') + '"></s>' : '') + '<u class="' + (i < cur ? 'd' : i === cur ? 'c' : '') + '">' + E(l) + '</u>'; }); return h + '</div>'; }
  function myOpen(u){
    var out = [], fx = window.KPFormTitle || function(i){ return i; };
    K.db().requests.filter(function(r){ return r.staff === u.id && r.status === 'قيد الاعتماد'; }).forEach(function(r){ var cur = Math.max(0, r.steps.findIndex(function(s){ return s.status === 'بانتظار'; })); out.push({t:fx(r.form), s:'رقم الطلب ' + r.id, l:['قُدّم'].concat(r.steps.map(function(s){ return s.who; }), ['مكتمل']), c:cur + 1}); });
    try { requests.filter(function(r){ return r.status === 'pending' || r.status === 'processing'; }).forEach(function(r){ out.push({t:(LEG[r.type] || r.type) + ' — ' + r.desc, s:r.id + ' · ' + r.date, l:['قُدّم','المدير','الموارد','معتمد'], c:r.status === 'pending' ? 1 : 2}); }); } catch(e){}
    return out.slice(0, 3);
  }
  function slider(){
    var L = circ(), u = K.staffUser(), n = L.filter(function(c){ return !seen(c, u); }).length, R = myOpen(u);
    var rows = L.length ? L.map(function(c, i){ var s = seen(c, u); return '<div class="ds-r' + (c.must && !s ? ' must' : '') + (s ? ' dn' : '') + '"><button type="button" class="ds-t" data-in="so" data-i="' + i + '"><i>' + svgi('<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>') + '</i><span><b>' + E(c.title) + '</b><small>تعميم' + (c.must ? ' · يلزم الاطلاع' : '') + ' · ' + K.date(c.d || K.today()) + '</small></span></button>' + (s ? '<span class="ds-dn">تم</span>' : '<button type="button" class="ds-ok" data-in="qa" data-i="' + i + '">اطّلعت</button>') + '</div>'; }).join('') : '<div class="ds-e">لا تعاميم جديدة.</div>';
    return '<div class="ds-g"><div class="ds-c"><div class="ds-h"><b>يحتاج انتباهك</b><span class="ds-n' + (n ? '' : ' z') + '">' + (n ? n + ' جديد' : 'اطّلعت على الكل') + '</span></div>' + rows + '</div>' +
      '<div class="ds-c"><div class="ds-h"><b>طلباتي الجارية</b><button type="button" class="ds-l" onclick="goTo(\'myrequests\',null)">عرض الكل</button></div>' + (R.length ? R.map(function(r){ return '<div class="ds-q"><b>' + E(r.t) + '</b><small>' + E(r.s) + '</small>' + stepper(r.l, r.c) + '</div>'; }).join('') : '<div class="ds-e">لا توجد طلبات جارية.</div>') + '<div style="margin-top:8px"><button type="button" class="ds-l" onclick="goTo(\'forms\',null)">طلب جديد من مكتب الخدمات</button></div></div></div>';
  }
  function viewer(){
    var L = circ(), u = K.staffUser(), o = $('inVw'); if (!vOpen || !L.length || !u){ if (o){ o.remove(); document.body.style.overflow = ''; } return; }
    vi = Math.max(0, Math.min(L.length - 1, vi)); var c = L[vi], ok = seen(c, u), all = Object.keys(K.db().staff).length, cnt = Object.keys(c.seenBy || {}).length;
    if (!o){ o = el('div', 'in-vw'); o.id = 'inVw'; document.body.appendChild(o); }
    o.innerHTML = '<div class="in-vw-in"><div class="in-vw-p">' + L.map(function(x, i){ return '<i class="' + (i < vi ? 'done' : i === vi ? 'on' : '') + '"></i>'; }).join('') + '</div><button type="button" class="in-vw-x" data-in="vx" aria-label="إغلاق">×</button>' +
      '<div class="in-vw-b">' + poster(c, true) + '</div>' + (c.img ? '<div class="in-vw-c"><b>' + E(c.title) + '</b><span>' + E(c.body) + '</span></div>' : '') +
      '<div class="in-vw-a"><button type="button" data-in="vp"' + (vi ? '' : ' disabled') + '>→</button><button type="button" class="ack' + (ok ? ' done' : '') + '" data-in="va">' + (ok ? '✓ اطّلعت' : c.must ? 'قرأت وفهمت' : 'تم الاطلاع') + '</button><button type="button" data-in="vn"' + (vi < L.length - 1 ? '' : ' disabled') + '>←</button></div>' +
      (K.can('portal.admin', u) ? '<small class="in-vw-s">اطّلع ' + cnt + ' من ' + all + ' موظفاً</small>' : '') + '</div>';
    document.body.style.overflow = 'hidden';
  }
  function autoShow(){ // an unread "must read" circular opens by itself once per sign-in
    var u = K.staffUser(); if (!u || vOpen || !$('portal').classList.contains('show')) return; var L = circ(), k = -1; L.forEach(function(c, i){ if (k < 0 && c.must && !seen(c, u) && !vAuto[c.id]) k = i; });
    if (k > -1){ vAuto[L[k].id] = 1; vi = k; vOpen = true; vMust = true; viewer(); }
  }

  /* ---- the hero: greeting and the day drawn as an arc from Fajr to Isha ---- */
  function heroHTML(){
    var now = new Date(), P = prayers(now), cur = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60, a = P[0][1], z = P[5][1], f = Math.max(0, Math.min(1, (cur - a) / (z - a))), day = cur >= a && cur <= z;
    var nx = P.filter(function(p){ return p[0] !== 'الشروق' && p[1] > cur; })[0], left = nx ? Math.ceil(nx[1] - cur) : 0, u = K.staffUser();
    var pt = function(fr, r){ return [220 + r * Math.cos(Math.PI * fr), 196 - r * Math.sin(Math.PI * fr)]; }, dots = '', sun = pt(f, 170);
    P.forEach(function(p){ var fr = (p[1] - a) / (z - a), d = pt(fr, 170), l = pt(fr, 198), on = nx && p[0] === nx[0], past = p[1] <= cur;
      dots += '<circle cx="' + d[0].toFixed(1) + '" cy="' + d[1].toFixed(1) + '" r="' + (on ? 8 : 6) + '" class="' + (on ? 'nx' : past ? 'ps' : '') + '"/><text x="' + l[0].toFixed(1) + '" y="' + (l[1] - 4).toFixed(1) + '" class="n' + (on ? ' nx' : '') + '">' + p[0] + '</text><text x="' + l[0].toFixed(1) + '" y="' + (l[1] + 11).toFixed(1) + '" class="t' + (on ? ' nx' : '') + '">' + hm(p[1]) + '</text>'; });
    var h = now.getHours(), sky = h < 5 || h >= 19 ? 'night' : h < 7 ? 'dawn' : h >= 16 ? 'dusk' : 'day', hello = h < 12 ? 'صباح الخير' : 'مساء الخير';
    var d = K.db(), todo = d.occasions.filter(function(o){ return o.status === 'منشور' && !(o.marks || {})[u.id]; }).length, fresh = K.benefitsFor(u).filter(function(b){ return (u.seen || []).indexOf(b.id) < 0; }).length;
    var chips = (todo ? '<button type="button" onclick="goTo(\'occasions\',null)"><b>' + todo + '</b> واجب زملاء</button>' : '') + (fresh ? '<button type="button" onclick="goTo(\'benefits\',null)"><b>' + fresh + '</b> عرض جديد</button>' : '') + '<button type="button" onclick="goTo(\'myrequests\',null)">طلباتي</button><button type="button" onclick="goTo(\'support\',null)">الدعم الفني</button>';
    var arc = '<div class="in-arc"><svg viewBox="0 0 440 232" role="img" aria-label="مواقيت الصلاة اليوم"><path d="M50 196A170 170 0 0 1 390 196" class="tr"/><path d="M390 196A170 170 0 0 0 ' + sun[0].toFixed(1) + ' ' + sun[1].toFixed(1) + '" class="dn"/>' + dots + (day ? '<circle cx="' + sun[0].toFixed(1) + '" cy="' + sun[1].toFixed(1) + '" r="13" class="sun"/>' : '<path d="M232 60a26 26 0 1 0 18 44 20 20 0 0 1-18-44z" class="moon"/>') + '</svg>' +
      '<div class="in-now"><b id="inClk">' + P2(now.getHours()) + ':' + P2(now.getMinutes()) + ':' + P2(now.getSeconds()) + '</b><span>' + (nx ? 'باقٍ على ' + nx[0] + ' ' + (left >= 60 ? Math.floor(left / 60) + ' س ' : '') + (left % 60) + ' د' : 'انتهت صلوات اليوم') + '</span></div></div>';
    var chipTxt = nx ? nx[0] + ' ' + hm(nx[1]) : 'مواقيت الصلاة';
    return '<div class="dh"><div><h2>' + hello + '، ' + E(u.name.split(' ')[0]) + '</h2><p>' + E(u.title || '') + (u.dept ? ' · ' + E(u.dept) : '') + ' · ' + now.toLocaleDateString('ar-KW', {weekday:'long', day:'numeric', month:'long'}) + '</p><div class="in-chips">' + chips + '</div></div>' +
      '<button type="button" class="dh-pr" data-in="pr" aria-expanded="' + prOpen + '">' + svgi('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>') + '<span>' + (nx ? '<small>الصلاة القادمة</small> ' : '') + chipTxt + '</span>' + svgi('<path d="M6 9l6 6 6-6" class="ch"/>') + '</button></div>' +
      (prOpen ? '<div class="in-hero-in pop ' + sky + '"><div class="in-hi"><small>' + now.toLocaleDateString('ar-KW', {weekday:'long', day:'numeric', month:'long', year:'numeric'}) + ' · ' + hijri(now) + '</small><h2>مواقيت الصلاة اليوم</h2><p>الكويت · الفجر 18° والعشاء 17.5°</p></div>' + arc + '</div>' : '');
  }

  /* ---- decisions table ---- */
  var dq = '', dc = 'الكل', dp = 0, PER = 10;
  function decisions(full){
    var all = decVis(K.staffUser()), cats = ['الكل'].concat(all.map(function(d){ return d.cat; }).filter(function(v, i, a){ return a.indexOf(v) === i; }));
    var L = all.filter(function(d){ return (dc === 'الكل' || d.cat === dc) && (!dq || (d.id + ' ' + d.title).indexOf(dq) > -1); }), per = full ? PER : 5, pages = Math.max(1, Math.ceil(L.length / per)); if (dp >= pages) dp = 0; var page = full ? dp : 0;
    return '<div class="in-card"><div class="in-h"><b>القرارات والتعاميم الرسمية <span style="color:var(--kp-muted);font-size:12.5px">(' + L.length + ')</span></b>' + (full ? '<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="inDq" placeholder="ابحث برقم الوثيقة أو الموضوع" value="' + E(dq) + '"><select id="inDc">' + cats.map(function(c){ return '<option' + (c === dc ? ' selected' : '') + '>' + E(c) + '</option>'; }).join('') + '</select></div>' : '<a style="cursor:pointer;color:var(--kp-indigo);font:700 12.5px var(--f-display)" onclick="goTo(\'decisions\',null)">عرض الكل ←</a>') + '</div>' +
      '<div style="overflow-x:auto"><table class="in-t"><thead><tr><th>رقم الوثيقة</th><th>الموضوع</th><th>التصنيف</th><th>التاريخ</th></tr></thead><tbody>' + (L.slice(page * per, page * per + per).map(function(d){ return '<tr data-in="doc" data-id="' + E(d.id) + '"><td>' + E(d.id) + '</td><td>' + E(d.title) + '</td><td>' + E(d.cat) + '</td><td>' + K.date(d.d) + '</td></tr>'; }).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--kp-muted);font-family:inherit">لا نتائج.</td></tr>') + '</tbody></table></div>' +
      (full && pages > 1 ? '<div class="in-pg"><button type="button" data-in="pg" data-i="' + (dp - 1) + '"' + (dp ? '' : ' disabled') + '>السابق</button>' + Array.apply(null, Array(pages)).map(function(_, i){ return '<button type="button" data-in="pg" data-i="' + i + '" class="' + (i === dp ? 'on' : '') + '">' + (i + 1) + '</button>'; }).join('') + '<button type="button" data-in="pg" data-i="' + (dp + 1) + '"' + (dp < pages - 1 ? '' : ' disabled') + '>التالي</button></div>' : '') + '</div>';
  }

  /* ---- صور القرارات: عارض بملء الشاشة ورفع بثلاث خطوات ---- */
  var dxUp = null, dxZ = {id:'', z:1, p:0};
  function dxCompress(file, cb){ var r = new FileReader(); r.onload = function(){ var im = new Image(); im.onload = function(){ var s = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.72)); }; im.onerror = function(){ cb(null); }; im.src = r.result; }; r.onerror = function(){ cb(null); }; r.readAsDataURL(file); }
  function dxNextId(){ var m = 0, w = 0; K.db().decisions.forEach(function(x){ var n = parseInt(x.id, 10); if (n > m){ m = n; w = String(x.id).length; } }); var r = String(m ? m + 1 : 1); while (r.length < w) r = '0' + r; return r; }
  function dxDepts(){ var o = {}; Object.keys(K.db().staff).forEach(function(k){ var d = K.db().staff[k].dept; if (d) o[d] = 1; }); return Object.keys(o); }
  function dxGrab(){ var f = $('dxFm'); if (!f || !dxUp) return; ['id', 't', 'c', 'd'].forEach(function(k){ if (f.elements[k]) dxUp.f[k] = f.elements[k].value; }); var v = f.querySelector('input[name=vis]:checked'); if (v) dxUp.f.vis = v.value; if (f.elements.dept) dxUp.f.dept = f.elements.dept.value; }
  function dxWiz(){
    var u = dxUp, st = u.step, F = u.f, body;
    var steps = '<div class="dx-sp">' + ['الصور', 'البيانات', 'من يراه'].map(function(t, i){ return '<b class="' + (st === i + 1 ? 'on' : '') + '">' + (i + 1) + ' ' + t + '</b>'; }).join('') + '</div>';
    if (st === 1) body = '<label class="dx-dz">اضغط لاختيار صور الورقة أو التقاطها بالكاميرا<small>حتى 6 صفحات، وتُضغط تلقائياً (نحو 200 ك.ب للصفحة)</small><input type="file" id="dxFile" accept="image/*" multiple hidden></label>' + (u.busy ? '<p class="dx-m">جارٍ تجهيز الصور ...</p>' : '') + '<div class="dx-th">' + u.files.map(function(g, i){ return '<div><img src="' + g + '" alt="صفحة ' + (i + 1) + '"><button type="button" data-in="dxrm" data-id="' + i + '" aria-label="حذف الصفحة">×</button></div>'; }).join('') + '</div><button type="button" class="pt-btn y" data-in="dxs" data-id="2"' + (u.files.length ? '' : ' disabled') + '>التالي</button>';
    else if (st === 2) body = '<form id="dxFm" class="pt-form"><label>رقم الوثيقة<input name="id" value="' + E(F.id) + '" inputmode="numeric" style="direction:ltr;text-align:right"></label><label>الموضوع<input name="t" value="' + E(F.t) + '" placeholder="قرار بشأن ..."></label><label>التصنيف<input name="c" value="' + E(F.c) + '" list="dxCl" placeholder="مثال: شؤون وظيفية"><datalist id="dxCl">' + ['شؤون وظيفية', 'لجان', 'تنظيم إداري', 'تشغيل', 'تعاميم', 'تدريب'].map(function(c){ return '<option value="' + c + '">'; }).join('') + '</datalist></label><label>التاريخ<input name="d" type="date" value="' + E(F.d) + '"></label></form><div class="dx-bt"><button type="button" class="pt-btn" data-in="dxs" data-id="1">رجوع</button><button type="button" class="pt-btn y" data-in="dxs" data-id="3">التالي</button></div>';
    else body = '<form id="dxFm" class="pt-form dx-vz">' + [['all', 'الجميع', 'كل موظفي الشركة'], ['dept', 'إدارة محددة', 'مع الموارد البشرية'], ['hr', 'الموارد البشرية فقط', 'لا يراه غيرهم']].map(function(o){ return '<label class="dx-rd"><input type="radio" name="vis" value="' + o[0] + '"' + (F.vis === o[0] ? ' checked' : '') + '><span><b>' + o[1] + '</b><small>' + o[2] + '</small></span></label>'; }).join('') + '<label>الإدارة<select name="dept">' + dxDepts().map(function(d){ return '<option' + (d === F.dept ? ' selected' : '') + '>' + E(d) + '</option>'; }).join('') + '</select></label></form><div class="dx-bt"><button type="button" class="pt-btn" data-in="dxs" data-id="2">رجوع</button><button type="button" class="pt-btn y" data-in="dxpub">نشر القرار</button></div>';
    showModal('إضافة قرار', steps + body);
  }
  function dxView(id){
    var x = K.db().decisions.filter(function(v){ return v.id === id; })[0]; if (!x || !(x.pages || []).length) return;
    if (dxZ.id !== id){ dxZ = {id:id, z:1, p:0}; }
    var o = $('dxVw'); if (!o){ o = el('div', 'dx-vw'); o.id = 'dxVw'; document.body.appendChild(o); }
    var u = K.staffUser(), pg = x.pages, n = pg.length, vis = x.vis === 'hr' ? 'الموارد البشرية فقط' : x.vis === 'dept' ? 'إدارة ' + (x.dept || '') : 'الجميع';
    o.innerHTML = '<div class="dx-vh"><span><b>' + E(x.title) + '</b><small>' + E(x.id) + ' · ' + E(x.cat) + ' · ' + K.date(x.d) + (K.can('portal.admin', u) ? ' · يراه: ' + E(vis) : '') + '</small></span><button type="button" class="dx-vx" data-in="dxvx" aria-label="إغلاق">×</button></div>' +
      '<div class="dx-vc" id="dxVc"><img id="dxImg" src="' + pg[dxZ.p] + '" alt="صورة القرار، صفحة ' + (dxZ.p + 1) + '" style="width:' + Math.round(dxZ.z * 100) + '%"></div>' +
      '<div class="dx-vb"><div>' + (n > 1 ? pg.map(function(g, i){ return '<button type="button" data-in="dxvp" data-id="' + i + '" class="' + (i === dxZ.p ? 'on' : '') + '">صفحة ' + (i + 1) + '</button>'; }).join('') : '') + '</div><div><button type="button" data-in="dxvz" data-id="-1" aria-label="تصغير">−</button><span>' + Math.round(dxZ.z * 100) + '%</span><button type="button" data-in="dxvz" data-id="1" aria-label="تكبير">+</button><button type="button" data-in="dxvz" data-id="0">ملاءمة</button><a href="' + pg[dxZ.p] + '" download="قرار-' + E(x.id) + '-' + (dxZ.p + 1) + '.jpg" class="dx-va">تنزيل</a><button type="button" data-in="dxvpr">طباعة</button></div></div>';
    document.body.style.overflow = 'hidden';
  }
  function dxClose(){ var o = $('dxVw'); if (o) o.remove(); dxZ = {id:'', z:1, p:0}; if (!vOpen) document.body.style.overflow = ''; }
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && $('dxVw')) dxClose(); });
  document.addEventListener('change', function(e){
    if (e.target.id !== 'dxFile' || !dxUp) return; var fs = [].slice.call(e.target.files || []).slice(0, 6 - dxUp.files.length); if (!fs.length) return; dxUp.busy = fs.length; dxWiz();
    fs.forEach(function(f){ dxCompress(f, function(g){ if (g) dxUp.files.push(g); dxUp.busy--; if (dxUp.busy <= 0){ dxUp.busy = 0; dxWiz(); } }); });
  });

  /* ---- القرارات والتعاميم: صندوق واحد (تبويبات، بحث، يلزمك الاطلاع) ---- */
  var dt = 'all', DXI = {d:'<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>', c:'<path d="M3 11l14-6v14L3 13z"/><path d="M7 14v5h3l1-4"/>'};
  function decVis(u){ var adm = u && K.can('portal.admin', u); return K.db().decisions.filter(function(x){ return !x.vis || x.vis === 'all' || adm || x.by === (u && u.id) || (x.vis === 'dept' && u && x.dept === u.dept); }); }
  function dxAll(u){
    var L = decVis(u).map(function(x){ return {k:'d', id:x.id, t:x.title, c:x.cat, d:x.d, np:(x.pages || []).length, fresh:dAgoX(x.d) <= 14}; });
    circ().forEach(function(c, i){ L.push({k:'c', id:String(c.id), t:c.title, c:'تعميم', d:c.d || K.today(), idx:i, must:!!c.must, seen:seen(c, u), fresh:!seen(c, u)}); });
    return L.sort(function(a, b){ return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
  }
  function dAgoX(iso){ var a = new Date((iso || K.today()) + 'T00:00:00'), b = new Date(K.today() + 'T00:00:00'); return Math.round((b - a) / 864e5); }
  function dxFull(){
    var u = K.staffUser(); if (!u) return '';
    var A = dxAll(u), need = A.filter(function(x){ return x.k === 'c' && x.must && !x.seen; }), nd = A.filter(function(x){ return x.k === 'd'; }).length, nc = A.length - nd;
    var cats = ['الكل'].concat(K.db().decisions.map(function(d){ return d.cat; }).filter(function(v, i, a){ return a.indexOf(v) === i; }));
    var L = A.filter(function(x){ return (dt === 'all' || x.k === dt) && (x.k === 'c' || dc === 'الكل' || x.c === dc || dt === 'c') && (!dq || (x.id + ' ' + x.t).indexOf(dq) > -1); });
    var per = PER, pages = Math.max(1, Math.ceil(L.length / per)); if (dp >= pages) dp = 0;
    var h = '<div class="dx-w">';
    if (need.length) h += '<div class="dx-need"><b>يلزمك الاطلاع</b>' + need.map(function(x){ return '<div class="dx-nr"><button type="button" data-in="so" data-i="' + x.idx + '">' + E(x.t) + '</button><button type="button" class="dx-ok" data-in="qa" data-i="' + x.idx + '">اطّلعت</button></div>'; }).join('') + '</div>';
    if (K.can('portal.admin', u)) h += '<button type="button" class="dx-add" data-in="dxadd">+ إضافة قرار بصورة الورقة</button>';
    h += '<div class="dx-tb" role="tablist">' + [['all', 'الكل', A.length], ['d', 'القرارات', nd], ['c', 'التعاميم', nc]].map(function(t){ return '<button type="button" role="tab" data-in="dtb" data-id="' + t[0] + '" aria-selected="' + (dt === t[0]) + '" class="' + (dt === t[0] ? 'on' : '') + '">' + t[1] + '<small>' + t[2] + '</small></button>'; }).join('') + '</div>' +
      '<input id="inDq" class="dx-q" type="search" placeholder="ابحث برقم الوثيقة أو الموضوع" value="' + E(dq) + '" aria-label="بحث">';
    if (dt !== 'c') h += '<div class="dx-ch">' + cats.map(function(c){ return '<button type="button" data-in="dcat" data-id="' + E(c) + '" class="' + (c === dc ? 'on' : '') + '">' + E(c) + '</button>'; }).join('') + '</div>';
    h += L.slice(dp * per, dp * per + per).map(function(x){
      var bd = x.k === 'c' ? (x.must && !x.seen ? '<span class="dx-b m">ملزم</span>' : x.seen ? '<span class="dx-b d">اطّلعت</span>' : '<span class="dx-b">جديد</span>') : (x.fresh ? '<span class="dx-b">جديد</span>' : ''); if (x.np) bd += '<span class="dx-b d">' + (x.np === 1 ? 'صورة' : x.np + ' صفحات') + '</span>';
      return '<button type="button" class="dx-r" data-in="' + (x.k === 'c' ? 'so' : 'doc') + '" ' + (x.k === 'c' ? 'data-i="' + x.idx + '"' : 'data-id="' + E(x.id) + '"') + '><span class="dx-i ' + x.k + '">' + svgi(DXI[x.k]) + '</span><span class="dx-t"><b>' + E(x.t) + '</b><small><span class="n">' + E(x.id) + '</span> · ' + E(x.c) + ' · ' + K.date(x.d) + '</small></span>' + bd + '</button>'; }).join('') || '<div class="dx-e">لا نتائج. جرّب كلمة أخرى أو «الكل».</div>';
    if (pages > 1) h += '<div class="in-pg"><button type="button" data-in="pg" data-i="' + (dp - 1) + '"' + (dp ? '' : ' disabled') + '>السابق</button>' + Array.apply(null, Array(pages)).map(function(_, i){ return '<button type="button" data-in="pg" data-i="' + i + '" class="' + (i === dp ? 'on' : '') + '">' + (i + 1) + '</button>'; }).join('') + '<button type="button" data-in="pg" data-i="' + (dp + 1) + '"' + (dp < pages - 1 ? '' : ' disabled') + '>التالي</button></div>';
    return h + '</div>';
  }

  /* ---- calendar: a tear-off desk page, the month as a field of dots, and what's next ---- */
  var cm = new Date(); cm.setDate(1); var csel = K.today(), cdir = 1;
  function iso(d){ return d.getFullYear() + '-' + P2(d.getMonth() + 1) + '-' + P2(d.getDate()); }
  function evOn(day){ var d = K.db(), out = d.events.filter(function(e){ return e.d === day; }).map(function(e){ return e.title; }); d.occasions.forEach(function(o){ if (o.status === 'منشور' && o.date === day) out.push(o.kind + ' — ' + o.name); }); return out; }
  function calendar(){
    var sd = new Date(csel + 'T00:00:00'), y = cm.getFullYear(), m = cm.getMonth(), lead = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), td = K.today(), cells = '', ev = evOn(csel);
    ['أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'].forEach(function(n, i){ cells += '<small class="' + (i > 4 ? 'we' : '') + '">' + n + '</small>'; });
    for (var i = 0; i < lead; i++) cells += '<span></span>';
    for (var k = 1; k <= days; k++){ var dt = new Date(y, m, k), s = iso(dt), n = evOn(s).length; cells += '<button type="button" data-in="day" data-id="' + s + '" title="' + (n ? E(evOn(s).join('، ')) : '') + '" class="' + (s === td ? 'td ' : '') + (s === csel ? 'sel ' : '') + (dt.getDay() > 4 ? 'we ' : '') + (s < td ? 'past ' : '') + (n ? 'ev' : '') + '">' + k + '</button>'; }
    var up = [], d = K.db(); d.events.forEach(function(e){ if (e.d >= td) up.push([e.d, e.title]); }); d.occasions.forEach(function(o){ if (o.status === 'منشور' && o.date >= td) up.push([o.date, o.kind + ' — ' + o.name]); }); up.sort(function(a, b){ return a[0] < b[0] ? -1 : 1; });
    var gap = function(s){ var n = Math.round((new Date(s) - new Date(td)) / 864e5); return n === 0 ? 'اليوم' : n === 1 ? 'غداً' : 'بعد ' + n + ' ' + (n < 11 ? 'أيام' : 'يوماً'); };
    return '<div class="in-card in-dk"><div class="in-dk-g">' +
      '<div class="in-pad"><div class="in-pad-r"><i></i><i></i><i></i><i></i><i></i></div><div class="in-page ' + (cdir > 0 ? 'fwd' : 'back') + '"><small>' + sd.toLocaleDateString('ar-KW', {weekday:'long'}) + '</small><b>' + sd.getDate() + '</b><span>' + sd.toLocaleDateString('ar-KW', {month:'long', year:'numeric'}) + '</span><em>' + hijri(sd) + '</em></div>' +
      '<div class="in-pad-n"><button type="button" data-in="dd" data-i="-1" aria-label="اليوم السابق">→</button><button type="button" data-in="dt">اليوم</button><button type="button" data-in="dd" data-i="1" aria-label="اليوم التالي">←</button></div>' +
      '<div class="in-pad-e">' + (ev.length ? ev.map(function(e){ return '<span>' + E(e) + '</span>'; }).join('') : '<span class="no">لا فعاليات في هذا اليوم</span>') + '</div></div>' +
      '<div class="in-mo"><div class="in-mo-h"><b>' + new Date(y, m, 1).toLocaleDateString('ar-KW', {month:'long', year:'numeric'}) + '</b><div><button type="button" data-in="cm" data-i="-1" aria-label="الشهر السابق">→</button><button type="button" data-in="cm" data-i="1" aria-label="الشهر التالي">←</button></div></div><div class="in-cg">' + cells + '</div>' +
      '<div class="in-up"><b>القادم</b>' + (up.length ? up.slice(0, 3).map(function(u2){ return '<button type="button" data-in="day" data-id="' + u2[0] + '"><i>' + gap(u2[0]) + '</i><span>' + E(u2[1]) + '</span></button>'; }).join('') : '<span class="no">لا فعاليات قادمة.</span>') + '</div></div></div></div>';
  }
  function links(title, L){ return '<div class="in-card"><div class="in-h"><b>' + title + '</b></div><div class="in-l">' + L.map(function(l){ return '<a href="' + l[1] + '" target="_blank" rel="noopener">' + E(l[0]) + '</a>'; }).join('') + '</div></div>'; }

  /* ---- technical support ---- */
  var CATS = ['جهاز الكمبيوتر','برامج شركة النقل العام','أجهزة ملحقة بالكمبيوتر','أجهزة اتصال','الشبكة والبريد الإلكتروني','آلات التصوير'];
  var spU = '', spDr = {sub:'', text:'', pri:'عادية'}, spTab = '', spCat = -1, spDone = '', spImg = '', spF = 'الكل';
  var SPI = ['<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>', '<path d="M7 9V4h10v5M6 18H4v-8h16v8h-2M7 14h10v6H7z"/>', '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>', '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 20h.01"/>', '<rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 8V4h10v4M7 14h10v6H7z"/>'];
  function spId(){ var m = 1000; K.db().ittickets.forEach(function(t){ var n = /^IT-(\d{4,5})$/.exec(t.id); if (n && +n[1] > m) m = +n[1]; }); return 'IT-' + (m + 1); }
  function spTrack(st){ var i = st === 'مُغلق' ? 2 : st === 'قيد المعالجة' ? 1 : 0; return '<div class="sp-pr">' + [0, 1, 2].map(function(k){ return '<i class="' + (k < i || i === 2 ? 'd' : k === i ? 'c' : '') + '"></i>'; }).join('') + '</div><div class="sp-pl">' + ['جديد', 'قيد المعالجة', 'مُغلق'].map(function(l, k){ return '<span' + (k === i ? ' class="on"' : '') + '>' + l + '</span>'; }).join('') + '</div>'; }
  function spCard(t, all){
    return '<div class="sp-tk"><h4>' + E(t.sub) + (t.pri === 'عاجلة' ? ' <span class="sp-ur">عاجلة</span>' : '') + '</h4><small>' + E(t.id) + ' · ' + E(t.cat) + (all ? ' · ' + E(nameOf(t.from)) : '') + ' · ' + K.date(t.d) + '</small><p>' + E(t.text) + '</p>' + (t.img ? '<a href="' + t.img + '" target="_blank" rel="noopener" class="sp-im"><img src="' + t.img + '" alt="صورة المشكلة"></a>' : '') + (all && (t.loc || t.ext) ? '<small>' + (t.loc ? E(t.loc) : '') + (t.loc && t.ext ? ' · ' : '') + (t.ext ? 'للتواصل: <span dir="ltr">' + E(t.ext) + '</span>' : '') + '</small>' : '') + spTrack(t.status) +
      t.replies.map(function(r){ return '<div class="sp-rp"><b>' + E(nameOf(r.from)) + ':</b> ' + E(r.text) + '</div>'; }).join('') +
      '<div class="sp-ac"><button type="button" class="sp-bt" data-in="trep" data-id="' + E(t.id) + '">أضف رداً</button>' + (all && t.status === 'جديد' ? '<button type="button" class="sp-bt p" data-in="tst" data-id="' + E(t.id) + '">استلام البلاغ</button>' : '') + (all && t.status !== 'مُغلق' ? '<button type="button" class="sp-bt" data-in="tcl" data-id="' + E(t.id) + '">أغلق البلاغ</button>' : '') + '</div></div>';
  }
  function support(){
    var u = K.staffUser(), d = K.db(), all = K.can('it.support', u), L = d.ittickets.filter(function(t){ return all || t.from === u.id; });
    if (spU !== u.id){ spU = u.id; spTab = ''; spDone = ''; spCat = -1; spImg = ''; spF = 'الكل'; spDr = {sub:'', text:'', pri:'عادية'}; }
    if (!spTab) spTab = all ? 'my' : 'new';
    var h = '<div class="sp-w"><div class="dx-tb" role="tablist"><button type="button" role="tab" data-in="spt" data-id="new" aria-selected="' + (spTab === 'new') + '" class="' + (spTab === 'new' ? 'on' : '') + '">بلاغ جديد</button><button type="button" role="tab" data-in="spt" data-id="my" aria-selected="' + (spTab === 'my') + '" class="' + (spTab === 'my' ? 'on' : '') + '">' + (all ? 'كل البلاغات' : 'بلاغاتي') + '<small>' + L.length + '</small></button></div>';
    if (spTab === 'new'){
      if (spDone) h += '<div class="sp-cf"><span class="sp-ck">' + svgi('<path d="M5 12.5l4.5 4.5L19 7.5"/>') + '</span><b>وصل بلاغك إلى الدعم الفني</b><small>رقم البلاغ ' + E(spDone) + ' · ستجد حالته في «' + (all ? 'كل البلاغات' : 'بلاغاتي') + '»</small><div class="sp-ac"><button type="button" class="sp-bt p" data-in="spt" data-id="my">متابعة بلاغي</button><button type="button" class="sp-bt" data-in="spnew">بلاغ آخر</button></div></div>';
      else {
        h += '<b class="sp-q">ما نوع المشكلة؟</b><div class="sp-ct">' + CATS.map(function(c, i){ return '<button type="button" data-in="spc" data-id="' + i + '" aria-pressed="' + (spCat === i) + '">' + svgi(SPI[i]) + c + '</button>'; }).join('') + '</div>';
        if (spCat >= 0) h += '<form class="sp-fm" id="inSup"><label>عنوان المشكلة<input name="sub" value="' + E(spDr.sub) + '" placeholder="مثال: الطابعة لا تعمل" autocomplete="off"></label><label>وصف المشكلة<textarea name="text" rows="3" placeholder="ماذا حدث؟ وعلى أي جهاز أو نظام؟">' + E(spDr.text) + '</textarea></label><details class="sp-mr"><summary>خيارات إضافية</summary><div class="sp-fm"><label>الأولوية<select name="pri"><option' + (spDr.pri === 'عادية' ? ' selected' : '') + '>عادية</option><option' + (spDr.pri === 'عاجلة' ? ' selected' : '') + '>عاجلة</option></select></label><label>صورة للمشكلة (اختياري)<input type="file" id="spFile" accept="image/*"><span id="spFs" class="sp-au">' + (spImg ? 'أُرفقت صورة' : '') + '</span></label></div></details><div class="sp-au">الموقع والرقم للتواصل من ملفك الشخصي: ' + E(u.loc || 'غير مسجّل') + ' · ' + E(u.ext || u.phone || 'غير مسجّل') + '</div><button type="submit" class="sp-bt p w">أرسل البلاغ</button></form>';
      }
    } else {
      var F = all ? ['الكل', 'جديد', 'قيد المعالجة', 'مُغلق'] : [];
      if (F.length) h += '<div class="dx-ch">' + F.map(function(f){ return '<button type="button" data-in="spf" data-id="' + f + '" class="' + (f === spF ? 'on' : '') + '">' + f + '</button>'; }).join('') + '</div>';
      var M = L.filter(function(t){ return !all || spF === 'الكل' || t.status === spF; });
      h += M.length ? M.map(function(t){ return spCard(t, all); }).join('') : '<div class="dx-e">' + (L.length ? 'لا بلاغات بهذه الحالة.' : 'لا بلاغات بعد. إذا واجهت مشكلة اضغط «بلاغ جديد».') + '</div>';
    }
    return h + '</div>';
  }
  document.addEventListener('input', function(e){ var f = e.target.form; if (f && f.id === 'inSup' && e.target.name) spDr[e.target.name] = e.target.value; });
  document.addEventListener('change', function(e){ var f = e.target.form; if (f && f.id === 'inSup' && e.target.name === 'pri') spDr.pri = e.target.value; });
  document.addEventListener('change', function(e){ if (e.target.id !== 'spFile') return; var f = e.target.files && e.target.files[0]; if (!f) return; dxCompress(f, function(g){ spImg = g || ''; var o = $('spFs'); if (o) o.textContent = g ? 'أُرفقت صورة' : 'تعذّر قراءة الصورة'; }); });
  var lq = '';
  var lbOpen = {};
  function lbGet(k){ var u = K.staffUser(); if (!u) return {}; try { return JSON.parse(localStorage.getItem('kp.lib.' + k + '.' + u.id)) || {}; } catch(x){ return {}; } }
  function lbSet(k, v){ var u = K.staffUser(); if (!u) return; try { localStorage.setItem('kp.lib.' + k + '.' + u.id, JSON.stringify(v)); } catch(x){} }
  function library(){
    var all = K.db().library, st = lbGet('st'), rq = lbGet('rq'), cats = all.map(function(x){ return x.cat; }).filter(function(v, i, a){ return a.indexOf(v) === i; });
    if (lbOpen._i == null){ lbOpen._i = 1; lbOpen[cats[0]] = 1; }
    var L = all.filter(function(x){ return !lq || (x.title + ' ' + x.cat).indexOf(lq) > -1; }), saved = all.filter(function(x){ return st[x.id]; });
    var h = '<div class="lb-w"><input id="inLq" class="dx-q" type="search" placeholder="ابحث في الأدلة واللوائح" value="' + E(lq) + '" aria-label="بحث">';
    if (!lq) h += saved.length ? '<div class="lb-s">محفوظاتي</div><div class="lb-sv">' + saved.map(function(x){ return '<button type="button" class="lb-sc" data-in="lbo" data-id="' + E(x.id) + '"><span class="lb-f">PDF</span><b>' + E(x.title) + '</b></button>'; }).join('') + '</div>' : '<p class="lb-h">اضغط النجمة بجانب أي وثيقة لتظهر هنا، فتصل إليها بضغطة.</p>';
    h += cats.map(function(c){
      var G = L.filter(function(x){ return x.cat === c; }); if (!G.length) return ''; var o = lq || lbOpen[c];
      return '<div class="lb-g"><button type="button" class="lb-gh" data-in="lbg" data-id="' + E(c) + '" aria-expanded="' + !!o + '">' + E(c) + '<span>' + G.length + ' · ' + (o ? 'طيّ' : 'فتح') + '</span></button>' + (o ? G.map(function(x){ var r = rq[x.id], on = st[x.id];
        return '<div class="lb-r"><span class="lb-f">' + E(x.kind || 'PDF') + '</span><span class="lb-t"><b>' + E(x.title) + '</b>' + (r ? '<small>طُلب بتاريخ ' + K.date(r) + '</small>' : '') + '</span><button type="button" class="lb-st' + (on ? ' on' : '') + '" data-in="lbs" data-id="' + E(x.id) + '" aria-label="' + (on ? 'إزالة من المحفوظات' : 'حفظ') + '" aria-pressed="' + !!on + '">' + svgi('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"' + (on ? ' fill="currentColor"' : '') + '/>') + '</button><button type="button" class="lb-bt' + (r ? ' on' : '') + '" data-in="lbr" data-id="' + E(x.id) + '">' + (r ? 'طُلب' : 'اطلب') + '</button></div>'; }).join('') : '') + '</div>'; }).join('') || '<div class="dx-e">لا نتائج. جرّب كلمة أخرى.</div>';
    return h + '</div>';
  }

  function keepFocus(fn){ var a = document.activeElement, id = a && a.id, pos = null; try { pos = a.selectionStart; } catch(e){} fn(); if (id && $(id) && $(id) !== a){ $(id).focus(); try { $(id).setSelectionRange(pos, pos); } catch(e){} } }
  function linksCard(){ var T = [['روابط هامة', LINKS], ['الصحف اليومية', PAPERS]]; return '<div class="in-card in-tabs"><div class="in-tb">' + T.map(function(t, i){ return '<button type="button" class="' + (i === linkTab ? 'on' : '') + '" data-in="tl" data-i="' + i + '">' + t[0] + '</button>'; }).join('') + '</div><div class="in-l">' + T[linkTab][1].map(function(l){ return '<a href="' + l[1] + '" target="_blank" rel="noopener">' + E(l[0]) + '</a>'; }).join('') + '</div></div>'; }
  function paint(){
    var u = K.staffUser(); if (!u){ vOpen = false; vAuto = {}; var gone = $('inVw'); if (gone){ gone.remove(); document.body.style.overflow = ''; } return; }
    if (document.activeElement && document.activeElement.closest && document.activeElement.closest('#inSup')) return;
    keepFocus(function(){
      hero.innerHTML = heroHTML(); bar.innerHTML = slider(); try { var st0 = dash.querySelector('.pt-strip'), qa0 = dash.querySelector('.quick-actions'); if (st0 && qa0 && qa0.nextElementSibling !== st0) dash.insertBefore(st0, qa0.nextSibling); } catch(x){}
    try { var qs = dash.querySelector('.quick-actions'); if (qs){ var ord = ['leave','payslip','supplies','invoice','forms']; [].slice.call(qs.children).sort(function(a, b){ var f = function(x){ var m = (x.getAttribute('onclick') || '').match(/goTo\('([a-z]+)'/); var i = ord.indexOf(m ? m[1] : ''); return i < 0 ? 9 : i; }; return f(a) - f(b); }).forEach(function(c, i){ if (qs.children[i] !== c) qs.insertBefore(c, qs.children[i]); }); [].forEach.call(qs.children, function(c){ if (!c.querySelector('.qa-desc')){ var dd = document.createElement('div'); dd.className = 'qa-desc'; dd.textContent = 'كل الطلبات والنماذج'; c.appendChild(dd); } }); } var kv = dash.querySelector('.kpi-card .kpi-val'), ld = dash.querySelector('.quick-actions .qa-card .qa-desc'); if (kv && ld) ld.textContent = 'رصيدك ' + kv.textContent.trim() + ' يوماً'; } catch(x){} viewer(); autoShow();
      $('inPd').innerHTML = decisions(false); row.innerHTML = calendar() + linksCard();
      vDec.innerHTML = dxFull(); vSup.innerHTML = support(); vLib.innerHTML = library();
    });
    var open = K.db().ittickets.filter(function(t){ return t.status !== 'مُغلق' && (K.can('it.support', u) || t.from === u.id); }).length, b = $('inSupB'); if (b){ b.style.display = open ? '' : 'none'; b.textContent = open; }
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-in]'); if (!b) return; var a = b.getAttribute('data-in'), id = b.getAttribute('data-id'), d = K.db(), u = K.staffUser(), n = K.db().circulars.filter(function(c){ return c.on; }).length || 1;
    if (a === 'so'){ vi = +b.getAttribute('data-i'); vOpen = true; vMust = false; viewer(); }
    else if (a === 'pr'){ prOpen = !prOpen; try { localStorage.setItem('kp.pr', prOpen ? '1' : '0'); } catch(x){} paint(); }
    else if (a === 'qa'){ var cq = circ()[+b.getAttribute('data-i')]; if (cq){ cq.seenBy = cq.seenBy || {}; if (!cq.seenBy[u.id]) cq.seenBy[u.id] = K.today(); K.save(); } }
    else if (a === 'vx'){ vOpen = false; viewer(); }
    else if (a === 'vp' || a === 'vn'){ vi += a === 'vn' ? 1 : -1; viewer(); }
    else if (a === 'va'){ var cc0 = circ()[vi]; cc0.seenBy = cc0.seenBy || {}; if (!cc0.seenBy[u.id]) cc0.seenBy[u.id] = K.today(); var L0 = circ(), nxt = -1; L0.forEach(function(c, i){ if (nxt < 0 && i > vi && !seen(c, u) && (!vMust || c.must)) nxt = i; }); if (nxt > -1) vi = nxt; else { vOpen = false; vMust = false; } K.save(); }
    else if (a === 'dd'){ var nd = new Date(csel + 'T00:00:00'); cdir = +b.getAttribute('data-i'); nd.setDate(nd.getDate() + cdir); csel = iso(nd); cm = new Date(nd.getFullYear(), nd.getMonth(), 1); paint(); }
    else if (a === 'dt'){ cdir = csel > K.today() ? -1 : 1; csel = K.today(); cm = new Date(); cm.setDate(1); paint(); }
    else if (a === 'ta'){ var k = +b.getAttribute('data-i'); tabsA.querySelectorAll('.in-tb button').forEach(function(x, i){ x.classList.toggle('on', i === k); }); tabsA.querySelectorAll('.in-pn').forEach(function(x, i){ x.classList.toggle('on', i === k); }); }
    else if (a === 'tl'){ linkTab = +b.getAttribute('data-i'); paint(); }
    else if (a === 'dxadd'){ if (!K.can('portal.admin', u)) return; dxUp = {step:1, files:[], busy:0, f:{id:dxNextId(), t:'', c:'', d:K.today(), vis:'all', dept:u.dept || ''}}; dxWiz(); }
    else if (a === 'dxs'){ if (!dxUp) return; dxGrab(); var ns = +id; if (ns === 3 && (!dxUp.f.t.trim() || !dxUp.f.c.trim() || !dxUp.f.id.trim())) return toast('اكتب رقم الوثيقة والموضوع والتصنيف'); dxUp.step = ns; dxWiz(); }
    else if (a === 'dxrm'){ if (dxUp){ dxUp.files.splice(+id, 1); dxWiz(); } }
    else if (a === 'dxpub'){ if (!dxUp || !K.can('portal.admin', u)) return; dxGrab(); var F2 = dxUp.f; if (d.decisions.some(function(v){ return v.id === F2.id.trim(); })) return toast('رقم الوثيقة مستخدم من قبل'); var rec = {id:F2.id.trim(), title:F2.t.trim(), cat:F2.c.trim(), d:F2.d || K.today(), body:'', pages:dxUp.files.slice(), vis:F2.vis, dept:F2.vis === 'dept' ? F2.dept : '', by:u.id}; d.decisions.unshift(rec); var big = JSON.stringify(d).length > 4300000; if (big){ d.decisions.shift(); return toast('مساحة التخزين التجريبية ممتلئة، قلّل عدد الصفحات'); } K.log('نشر قرار ' + rec.id + ' بصورة الورقة'); dxUp = null; K.save(); closeModal(); toast('نُشر القرار رقم ' + rec.id); }
    else if (a === 'dxvx'){ dxClose(); }
    else if (a === 'dxvp'){ dxZ.p = +id; dxZ.z = 1; dxView(dxZ.id); }
    else if (a === 'dxvz'){ dxZ.z = id === '0' ? 1 : Math.max(0.6, Math.min(3, dxZ.z + (+id) * 0.25)); dxView(dxZ.id); }
    else if (a === 'dxvpr'){ var xr = d.decisions.filter(function(v){ return v.id === dxZ.id; })[0]; if (xr){ var w = window.open('', '_blank'); if (w){ w.document.write('<img src="' + xr.pages[dxZ.p] + '" style="max-width:100%" onload="print()">'); w.document.close(); } } }
    else if (a === 'dtb'){ dt = id; dp = 0; paint(); }
    else if (a === 'dcat'){ dc = id; dp = 0; paint(); }
    else if (a === 'pg'){ dp = +b.getAttribute('data-i'); paint(); }
    else if (a === 'cm'){ cm.setMonth(cm.getMonth() + (+b.getAttribute('data-i'))); paint(); }
    else if (a === 'day'){ cdir = id >= csel ? 1 : -1; csel = id; var nd2 = new Date(id + 'T00:00:00'); cm = new Date(nd2.getFullYear(), nd2.getMonth(), 1); paint(); }
    else if (a === 'doc'){ var x = d.decisions.filter(function(v){ return v.id === id; })[0]; if (x && (x.pages || []).length) return dxView(x.id); showModal('وثيقة رقم ' + x.id, '<div class="in-doc"><dl><dt>الموضوع</dt><dd>' + E(x.title) + '</dd><dt>التصنيف</dt><dd>' + E(x.cat) + '</dd><dt>التاريخ</dt><dd>' + K.date(x.d) + '</dd></dl><p>' + E(x.body) + '</p><button class="pt-btn" onclick="window.print()">طباعة</button></div>'); }
    else if (a === 'lbg'){ lbOpen[id] = lbOpen[id] ? 0 : 1; paint(); }
    else if (a === 'lbs'){ var st1 = lbGet('st'); if (st1[id]) delete st1[id]; else st1[id] = 1; lbSet('st', st1); paint(); }
    else if (a === 'lbr'){ var rq1 = lbGet('rq'); if (!rq1[id]){ rq1[id] = K.today(); lbSet('rq', rq1); toast('سُجّل طلبك. يُرسل الملف إلى بريدك الرسمي عند توفره في الأرشيف.'); } else toast('طلبت هذا الملف سابقاً وهو قيد التجهيز.'); paint(); }
    else if (a === 'lbo'){ var lx = d.library.filter(function(v){ return v.id === id; })[0]; if (lx) showModal(lx.title, '<div class="in-doc"><dl><dt>التصنيف</dt><dd>' + E(lx.cat) + '</dd><dt>النوع</dt><dd>' + E(lx.kind || 'PDF') + '</dd></dl><button class="pt-btn" data-in="lbr" data-id="' + E(lx.id) + '">اطلب الملف</button></div>'); }
    else if (a === 'lib') toast('سُجّل طلبك. يُرسل الملف إلى بريدك الرسمي عند توفره في الأرشيف.');
    else if (a === 'spt'){ spTab = id; if (id === 'new') spDone = ''; paint(); }
    else if (a === 'spc'){ spCat = spCat === +id ? -1 : +id; paint(); }
    else if (a === 'spnew'){ spDone = ''; spCat = -1; spImg = ''; spDr = {sub:'', text:'', pri:'عادية'}; paint(); }
    else if (a === 'spf'){ spF = id; paint(); }
    else if (a === 'tst'){ var tt = d.ittickets.filter(function(t){ return t.id === id; })[0]; if (tt && tt.status === 'جديد'){ tt.status = 'قيد المعالجة'; K.log('استلام بلاغ ' + id); K.save(); toast('استلمت البلاغ ' + id); } }
    else if (a === 'tcl'){ d.ittickets.filter(function(t){ return t.id === id; })[0].status = 'مُغلق'; K.save(); }
    else if (a === 'trep'){ showModal('رد على البلاغ', '<form class="pt-form" id="inRp"><label>الرد<textarea name="t" rows="3"></textarea></label><button class="pt-btn y" type="submit">إرسال</button></form>'); $('inRp').onsubmit = function(ev){ ev.preventDefault(); var t = ev.target.t.value.trim(); if (!t) return; var tk = d.ittickets.filter(function(v){ return v.id === id; })[0]; tk.replies.push({from:u.id, text:t, d:K.today()}); if (K.can('it.support', u) && tk.status === 'جديد') tk.status = 'قيد المعالجة'; K.save(); closeModal(); toast('أُضيف الرد'); }; }
  });
  document.addEventListener('submit', function(e){
    if (e.target.id !== 'inSup') return; e.preventDefault(); var f = e.target, u = K.staffUser();
    if (spCat < 0 || !f.sub.value.trim() || !f.text.value.trim()) return toast('اختر نوع المشكلة واكتب العنوان والوصف');
    var tk = {id:spId(), from:u.id, cat:CATS[spCat], pri:f.pri.value, sub:f.sub.value.trim(), loc:(u.loc || '').trim(), ext:K.latin(u.ext || u.phone || '').trim(), text:f.text.value.trim(), d:K.today(), status:'جديد', replies:[]}; if (spImg) tk.img = spImg;
    K.db().ittickets.unshift(tk); K.log('بلاغ دعم فني من ' + u.name); spDone = tk.id; spCat = -1; spImg = ''; spDr = {sub:'', text:'', pri:'عادية'}; try { document.activeElement.blur(); } catch(x){} K.save(); toast('وصل بلاغك إلى الدعم الفني');
  });
  document.addEventListener('input', function(e){ if (e.target.id === 'inDq'){ dq = e.target.value.trim(); dp = 0; paint(); } if (e.target.id === 'inLq'){ lq = e.target.value.trim(); paint(); } });
  document.addEventListener('change', function(e){ if (e.target.id === 'inDc'){ dc = e.target.value; dp = 0; paint(); } });
  setInterval(function(){ var c = $('inClk'), n = new Date(); if (c) c.textContent = P2(n.getHours()) + ':' + P2(n.getMinutes()) + ':' + P2(n.getSeconds()); if (n.getSeconds() === 0 && K.staffUser() && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) hero.innerHTML = heroHTML(); }, 1000);
  document.addEventListener('keydown', function(e){ if (!vOpen) return; if (e.key === 'Escape'){ vOpen = false; viewer(); } if (e.key === 'ArrowLeft' && vi < circ().length - 1){ vi++; viewer(); } if (e.key === 'ArrowRight' && vi > 0){ vi--; viewer(); } });

  /* ---- notifications: real events + the old demo items, one counter everywhere ---- */
  var nfTab = 'all', NFD = [
    {id:'d1', ty:'req', cat:'me', days:0.04, t:'منذ ساعة', ti:'تمت الموافقة على إجازتك', b:'اعتمد مديرك المباشر طلب الإجازة السنوية من 20 إلى 23 أبريل 2026.', ac:'عرض الطلب', go:'myrequests', u:1},
    {id:'d2', ty:'urg', cat:'act', days:1, t:'منذ يوم', ti:'تحديث عاجل: سياسة الحضور', b:'يرجى الاطلاع على التحديثات الجديدة لسياسة الحضور والانصراف لعام 2026. آخر موعد للإقرار 15 أبريل.', ac:'أقرّ بالاطلاع', need:1, u:1},
    {id:'d3', ty:'inv', cat:'co', days:3, t:'منذ 3 أيام', ti:'دعوة: مؤتمر UITP الدولي', b:'تشرفنا بدعوتك للمشاركة في المؤتمر الذي تستضيفه الشركة. التفاصيل في المرفق.', ac:'أخبار الشركة', go:'news', u:1},
    {id:'d4', ty:'box', cat:'me', days:5, t:'منذ 5 أيام', ti:'طلب المستلزمات جاهز للاستلام', b:'طلب المستلزمات رقم SUP-2026-018 جاهز للاستلام من مستودع المقر الرئيسي.', ac:'عرض طلباتي', go:'myrequests', u:0},
    {id:'d5', ty:'pay', cat:'me', days:10, t:'منذ 10 أيام', ti:'تم صرف راتب أبريل', b:'حُوّل راتبك الشهري إلى حسابك البنكي في الأول من أبريل 2026.', ac:'كشف الراتب', go:'payslip', u:1},
    {id:'d6', ty:'awd', cat:'co', days:7, t:'منذ أسبوع', ti:'تكريم: موظف الشهر', b:'يسعدنا إبلاغك بترشحك لجائزة موظف الشهر لمارس 2026 من قبل مديرك المباشر.', ac:'', u:0}];
  var NFI = {req:'<path d="M5 12.5l4.5 4.5L19 7.5"/>', pay:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>', urg:'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>', inv:'<path d="M4 20v-9l8-6 8 6v9z"/><path d="M9 20v-6h6v6"/>', box:'<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>', awd:'<circle cx="12" cy="9" r="5"/><path d="M8.5 13.5L7 21l5-3 5 3-1.5-7.5"/>', no:'<path d="M6 6l12 12M18 6L6 18"/>', doc:'<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>', gift:'<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M12 9v11M4 13h16M12 9c-2-4-6-3-5 0 .5 1.5 3 1 5 0zM12 9c2-4 6-3 5 0-.5 1.500-3 1-5 0z"/>'};
  var NFC = {req:['#E3F3EB','#1E7F55'], pay:['#FFF1C7','#8A5A00'], urg:['#FBE3E1','#C2352E'], inv:['#E4E3F6','#2E2C78'], box:['#E4E3F6','#2E2C78'], awd:['#DDF1E7','#1E7F55'], no:['#FBE3E1','#C2352E'], doc:['#E4E3F6','#2E2C78'], gift:['#FFF1C7','#8A5A00']};
  function nfKey(u){ return 'kp.nt.' + u.id; }
  function nfSt(u){ try { return JSON.parse(localStorage.getItem(nfKey(u)) || '{}'); } catch(x){ return {}; } }
  function nfSave(u, s){ try { localStorage.setItem(nfKey(u), JSON.stringify(s)); } catch(x){} }
  function dAgo(iso){ var a = new Date((iso || K.today()) + 'T00:00:00'), b = new Date(K.today() + 'T00:00:00'); return Math.max(0, Math.round((b - a) / 864e5)); }
  function lab(d){ return d < 1 ? 'اليوم' : d === 1 ? 'منذ يوم' : d < 11 ? 'منذ ' + d + ' أيام' : K.date(new Date(Date.now() - d * 864e5).toISOString().slice(0, 10)); }
  function nfList(u){
    var s = nfSt(u), out = [], d = K.db(), fx = window.KPFormTitle || function(i){ return i; };
    NFD.forEach(function(x){ var r = s.r && s.r[x.id], dn = s.d && s.d[x.id]; out.push(Object.assign({}, x, {u: x.u && !r && !dn ? 1 : 0, done: !!dn, src:'d'})); });
    circ().forEach(function(c, i){ var sn = seen(c, u), r = s.r && s.r['c' + c.id]; out.push({id:'c' + c.id, src:'c', idx:i, ty:c.must ? 'urg' : 'doc', cat:c.must && !sn ? 'act' : 'co', days:dAgo(c.d), t:lab(dAgo(c.d)), ti:/^تعميم/.test(c.title) ? c.title : 'تعميم: ' + c.title, b:c.body || '', ac:c.must && !sn ? 'أقرّ بالاطلاع' : 'فتح التعميم', need:!!(c.must && !sn), done:!!(c.must && sn), u:sn ? 0 : 1}); });
    d.requests.filter(function(r){ return r.staff === u.id; }).forEach(function(r){
      var st = r.status, title = fx(r.form), rej = r.steps.filter(function(x){ return x.status === 'مرفوض'; })[0], wait = r.steps.filter(function(x){ return x.status === 'بانتظار'; })[0], k = 'r' + r.id + st, rd = s.r && s.r[k];
      var ty = st === 'مكتمل' ? 'req' : st === 'مرفوض' ? 'no' : 'doc', ti = st === 'مكتمل' ? 'اكتمل طلبك: ' + title : st === 'مرفوض' ? 'رُفض طلبك: ' + title : 'طلبك قيد الاعتماد: ' + title, b = st === 'مرفوض' ? 'السبب: ' + ((rej && rej.note) || 'لم يُذكر سبب') : st === 'مكتمل' ? 'مرّ الطلب بكل محطات الاعتماد.' : 'ينتظر اعتماد: ' + (wait ? wait.who : '—');
      out.push({id:k, src:'r', ty:ty, cat:'me', days:dAgo(r.d), t:lab(dAgo(r.d)), ti:ti, b:b, ac:'عرض الطلب', go:'myrequests', u:st === 'قيد الاعتماد' || rd ? 0 : 1}); });
    try { K.benefitsFor(u).filter(function(b){ return (u.seen || []).indexOf(b.id) < 0; }).forEach(function(b){ var k = 'b' + b.id, rd = s.r && s.r[k]; out.push({id:k, src:'b', ty:'gift', cat:'co', days:0.5, t:'جديد', ti:'عرض جديد: ' + b.title, b:b.desc || '', ac:'عرض المزايا', go:'benefits', u:rd ? 0 : 1}); }); } catch(x){}
    d.requests.filter(function(r){ var w = r.steps.filter(function(x){ return x.status === 'بانتظار'; })[0]; return r.status === 'قيد الاعتماد' && w && (w.perm === 'sub' || w.perm === 'pick') && w.sub === u.id; }).forEach(function(r){
      out.push({id:'s' + r.id, src:'r', ty:'doc', cat:'act', days:dAgo(r.d), t:lab(dAgo(r.d)), ti:(r.steps.filter(function(x){ return x.status === 'بانتظار'; })[0].perm === 'pick' ? 'طلب اعتماد: ' + (K.db().staff[r.staff] || {}).name + ' اختارك لتوافق على طلبه' : 'طلب تغطية: ' + (K.db().staff[r.staff] || {}).name + ' يطلب أن تكون بديله'), b:(r.data.from && r.data.to ? 'من ' + K.date(r.data.from) + ' إلى ' + K.date(r.data.to) + ' (' + r.data.wdays + ' أيام عمل). ' : fx(r.form) + '. ') + 'افتح «بانتظار اعتمادي» للموافقة أو الاعتذار.', ac:'فتح الطلب', go:'inbox', need:true, req:true, u:1}); });
    var pf = {n: {}}; try { pf = JSON.parse(localStorage.getItem('kp.st.' + u.id)) || pf; } catch(x){}
    function off(x){ var f = pf.n || {}, g = x.req ? 'appr' : x.src === 'r' ? 'mine' : x.src === 'c' ? 'circ' : (x.src === 'b' || x.ty === 'inv' || x.ty === 'awd') ? 'offers' : (x.ty === 'pay' || x.ty === 'box') ? 'pay' : ''; return g && f[g] === false; }
    out = out.filter(function(x){ return !off(x); });
    out.sort(function(a, b){ return a.days - b.days; }); return out;
  }
  function nfBadges(L){
    var n = L.filter(function(x){ return x.u; }).length, nd = L.filter(function(x){ return x.need && !x.done; }).length;
    var it = [].filter.call(document.querySelectorAll('.sb-item'), function(i){ return /goTo\('notifications'/.test(i.getAttribute('onclick') || ''); })[0], bg = it && it.querySelector('.sb-badge'); if (bg){ bg.textContent = n; bg.style.display = n ? '' : 'none'; }
    var dot = document.querySelector('.notif-dot'); if (dot) dot.style.display = n ? '' : 'none';
    var kc = [].filter.call(document.querySelectorAll('#view-dashboard .kpi-card'), function(c){ return /goTo\('notifications'/.test(c.getAttribute('onclick') || ''); })[0];
    if (kc){ var v = kc.querySelector('.kpi-val'), ch = kc.querySelector('.kpi-change'); if (v) v.textContent = n; if (ch) ch.textContent = nd ? 'منها ' + nd + ' تحتاج إجراءً' : 'لا شيء يحتاج إجراءً'; }
    return n;
  }
  function nfPaint(){
    var u = K.staffUser(), v = $('view-notifications'); if (!u || !v) return; var L = nfList(u), n = nfBadges(L);
    if (v.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
    var T = [['all','الكل'], ['unread','غير المقروءة'], ['act','يحتاج إجراء'], ['me','طلباتي'], ['co','الشركة']];
    var F = L.filter(function(x){ return nfTab === 'all' || (nfTab === 'unread' ? x.u : nfTab === 'act' ? x.need && !x.done : x.cat === nfTab); });
    var need = L.filter(function(x){ return x.need && !x.done; })[0];
    var pin = need ? '<div class="nf-pin"><div><h4>يحتاج إجراءً منك</h4><p>' + E(need.ti) + '</p></div><button type="button" class="nf-btn y" data-nf="act" data-id="' + E(need.id) + '">' + E(need.ac) + '</button></div>' : '<div class="nf-pin z"><div><h4>لا شيء يحتاج إجراءً منك</h4><p>أُنجز كل المطلوب.</p></div></div>';
    var h = '<div class="nf-h"><h3>الإشعارات' + (n ? ' <small>(' + n + ' جديد)</small>' : '') + '</h3><button type="button" class="ds-l" data-nf="all">' + (n ? 'تمييز الكل كمقروء' : 'كل شيء مقروء') + '</button></div>' + pin +
      '<div class="nf-tabs">' + T.map(function(t){ var c = t[0] === 'unread' ? n : t[0] === 'act' ? L.filter(function(x){ return x.need && !x.done; }).length : 0; return '<button type="button" data-nf="tab" data-id="' + t[0] + '" class="' + (nfTab === t[0] ? 'on' : '') + '">' + t[1] + (c ? '<em>' + c + '</em>' : '') + '</button>'; }).join('') + '</div>';
    var G = [['اليوم', function(d){ return d < 1; }], ['هذا الأسبوع', function(d){ return d >= 1 && d <= 6; }], ['أقدم', function(d){ return d > 6; }]], any = false;
    G.forEach(function(g){ var r = F.filter(function(x){ return g[1](x.days); }); if (!r.length) return; any = true; h += '<div class="nf-g">' + g[0] + '</div>' + r.map(function(x){ var c = NFC[x.ty] || NFC.doc;
      return '<div class="nf-i' + (x.u ? ' u' : '') + '" data-nf="open" data-id="' + E(x.id) + '" role="button" tabindex="0"><i style="background:' + c[0] + ';color:' + c[1] + '">' + svgi(NFI[x.ty] || NFI.doc) + '</i><div class="nf-b"><b>' + E(x.ti) + '</b>' + (x.b ? '<p>' + E(x.b) + '</p>' : '') + '<div class="nf-a">' + (x.done ? '<span class="nf-ok">تم الإقرار</span>' : x.ac ? '<button type="button" class="nf-btn' + (x.need ? ' y' : '') + '" data-nf="act" data-id="' + E(x.id) + '">' + E(x.ac) + '</button>' : '') + '<small>' + E(x.t) + '</small></div></div></div>'; }).join(''); });
    if (!any) h += '<div class="nf-e">لا إشعارات هنا.</div>';
    if (v.getAttribute('data-sig') !== h){ v.setAttribute('data-sig', h); v.innerHTML = h; }
  }
  function nfMark(u, id, key){ var s = nfSt(u); s[key] = s[key] || {}; s[key][id] = 1; nfSave(u, s); }
  function nfRead(u, x){ if (x.src === 'c') return; nfMark(u, x.id, 'r'); }
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-nf]'); if (!b) return; var u = K.staffUser(); if (!u) return; var a = b.getAttribute('data-nf'), id = b.getAttribute('data-id'), L = nfList(u), x = L.filter(function(y){ return String(y.id) === id; })[0];
    if (a === 'tab'){ nfTab = id; nfPaint(); return; }
    if (a === 'all'){ var s = nfSt(u); s.r = s.r || {}; L.forEach(function(y){ if (y.src !== 'c' && y.u) s.r[y.id] = 1; }); nfSave(u, s); nfPaint(); toast('تم تمييز الإشعارات كمقروءة. التعاميم تُعلَّم بالاطلاع عليها.'); return; }
    if (!x) return;
    if (a === 'act'){ e.stopPropagation(); nfRead(u, x);
      if (x.need && !x.req){ if (x.src === 'c'){ var cc = circ()[x.idx]; if (cc){ cc.seenBy = cc.seenBy || {}; cc.seenBy[u.id] = K.today(); K.save(); } } else nfMark(u, x.id, 'd'); toast('تم تسجيل إقرارك'); }
      else if (x.src === 'c'){ vi = x.idx; vOpen = true; vMust = false; viewer(); }
      else if (x.go){ goTo(x.go, null); }
      nfPaint(); paint(); return; }
    if (a === 'open'){ nfRead(u, x); if (x.src === 'c'){ vi = x.idx; vOpen = true; vMust = false; viewer(); } nfPaint(); }
  });
  document.addEventListener('keydown', function(e){ if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.nf-i')){ e.preventDefault(); e.target.click(); } });
  /* ---------- v85: payslip. months that exist, net first, what changed, explained items, hide amounts, printable ---------- */
  var PZ = {sel:0, open:'', hide: (function(){ try { return localStorage.getItem('kp.pz.hide') === '1'; } catch(e){ return false; } })()};
  var PZM = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var PZE = [['base','الراتب الأساسي','الراتب الثابت المنصوص عليه في عقدك.'],['hous','بدل سكن','بدل ثابت للسكن يُصرف شهرياً.'],['tr','بدل مواصلات','بدل ثابت للمواصلات.'],['ph','بدل هاتف','بدل الهاتف الشهري.'],['inc','حوافز الأداء','تتغير بحسب التقييم والإنجاز. اسأل مسؤولك المباشر عن سبب التغيير.']];
  var PZD = [['ins','التأمينات الاجتماعية','استقطاع نسبة التأمينات الاجتماعية النظامية.'],['hl','تأمين صحي','قسط التأمين الصحي الشهري.'],['loan','قسط قرض','قسط شهري من سلفة أو قرض.'],['abs','غيابات','خصم أيام الغياب بدون إذن.']];
  function pzMonths(){ var t = new Date(K.today() + 'T00:00:00'), out = []; for (var i = 1; i <= 12; i++){ var d = new Date(t.getFullYear(), t.getMonth() - i, 1), m = d.getMonth(), y = d.getFullYear();
      var x = {m:PZM[m], mi:m, y:y, base:700, hous:100, tr:50, ph:15, inc:m === 7 ? 60 : m === 2 ? 40 : 25, ins:35, hl:5, loan:m === 7 ? 20 : 0, abs:m === 2 ? 8 : 0};
      x.gross = x.base + x.hous + x.tr + x.ph + x.inc; x.ded = x.ins + x.hl + x.loan + x.abs; x.net = x.gross - x.ded; x.paid = new Date(y, m + 1, 1); out.push(x); } return out; }
  function pzF(n){ return n.toFixed(3); }
  function pzA(n, neg){ return PZ.hide ? '••••' : (neg ? '-' : '') + pzF(n) + ' د.ك'; }
  function pzLine(x, k, l, ex, neg){ if (neg && !x[k]) return ''; return '<div class="pz-li" data-pz="ex" data-id="' + k + '" role="button" tabindex="0"><span><i>?</i>' + l + '</span><b>' + pzA(x[k], neg) + '</b></div>' + (PZ.open === k ? '<div class="pz-ex">' + ex + '</div>' : ''); }
  function pzIc(n){ var P = {eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', off:'<path d="M3 3l18 18M10.6 6.2A9.8 9.8 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.5 7.6C3.9 9.3 2 12 2 12s3.6 6 10 6c1.6 0 3-.4 4.3-1M9.9 10a3 3 0 0 0 4.1 4.1"/>', dl:'<path d="M12 3v12m0 0 4-4m-4 4-4-4M4 20h16"/>', pr:'<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>', fl:'<path d="M5 21V4m0 0h11l-2 4 2 4H5"/>', r:'<path d="M9 5l7 7-7 7"/>', l:'<path d="M15 5l-7 7 7 7"/>', up:'<path d="M5 15l7-7 7 7"/>', dn:'<path d="M5 9l7 7 7-7"/>'}; return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>'; }
  function pzPaint(){
    var host = document.getElementById('view-payslip'), u = K.staffUser(); if (!host || !u) return; var a = document.activeElement; if (a && a.closest && a.closest('#view-payslip') && a.tagName === 'INPUT') return;
    var M = pzMonths(), x = M[PZ.sel] || M[0], y = M[PZ.sel + 1], d = y ? x.net - y.net : 0;
    var ch = []; if (y){ [['inc','حوافز الأداء',0],['loan','قسط القرض',1],['abs','الغيابات',1],['base','الراتب الأساسي',0]].forEach(function(z){ var v = x[z[0]] - y[z[0]]; if (v) ch.push('<div class="pz-ch' + ((z[2] ? v > 0 : v < 0) ? ' m' : '') + '"><div><b>' + z[1] + (v > 0 ? ' زاد' : ' نقص') + ' عن ' + y.m + '</b><small>' + (z[0] === 'inc' ? 'حوافز الأداء تتغير بحسب التقييم. اسأل مسؤولك المباشر عن السبب.' : z[0] === 'loan' ? (x.loan ? 'خُصم قسط من سلفة أو قرض هذا الشهر.' : 'انتهى القسط في هذا الشهر.') : z[0] === 'abs' ? 'خصم أيام غياب بدون إذن.' : 'تعديل على الراتب الأساسي.') + '</small></div><span>' + (PZ.hide ? '••••' : (v > 0 ? '+' : '') + pzF(v)) + '</span></div>'); }); }
    var mx = Math.max.apply(null, M.map(function(z){ return z.net; })), mn = Math.min.apply(null, M.map(function(z){ return z.net; })), yr = M.filter(function(z){ return z.y === x.y; }).reduce(function(s, z){ return s + z.net; }, 0);
    host.innerHTML = '<div class="pz">' +
      '<div class="pz-cs" role="group" aria-label="اختيار الشهر">' + M.map(function(z, k){ return '<button type="button" class="pz-cd' + (k === PZ.sel ? ' on' : '') + '" data-pz="m" data-id="' + k + '" aria-pressed="' + (k === PZ.sel) + '"><span>' + z.m + (z.mi === 11 || z.mi === 0 ? ' ' + z.y : '') + '</span><b>' + (PZ.hide ? '••••' : String(z.net)) + '</b><i><u style="width:' + Math.round(z.net / mx * 100) + '%"></u></i></button>'; }).join('') + '</div>' +
      '<div class="pz-hero"><div class="pz-t"><div class="pz-nv"><button type="button" data-pz="pv" aria-label="الشهر السابق"' + (PZ.sel >= M.length - 1 ? ' disabled' : '') + '>' + pzIc('r') + '</button><span>صافي راتب ' + x.m + ' ' + x.y + '</span><button type="button" data-pz="nx" aria-label="الشهر التالي"' + (PZ.sel <= 0 ? ' disabled' : '') + '>' + pzIc('l') + '</button></div><button type="button" class="pz-eye" data-pz="eye" aria-label="' + (PZ.hide ? 'إظهار المبالغ' : 'إخفاء المبالغ') + '">' + pzIc(PZ.hide ? 'off' : 'eye') + '</button></div><div class="pz-n">' + (PZ.hide ? '••••••' : pzF(x.net)) + '<small>د.ك</small></div>' +
      '<div class="pz-m"><span class="pz-dl">' + (y ? (d === 0 ? 'مثل ' + y.m : pzIc(d > 0 ? 'up' : 'dn') + (d > 0 ? '+' : '') + (PZ.hide ? '••••' : pzF(d)) + ' عن ' + y.m) : '') + '</span><span class="pz-pd">صُرف في 1 ' + PZM[x.paid.getMonth()] + ' ' + x.paid.getFullYear() + '</span></div></div>' +
      (ch.length ? '<h4 class="pz-h">ما الذي تغيّر؟</h4>' + ch.join('') : '') +
      '<div class="pz-gr"><div class="pz-gp"><h4>المستحقات</h4>' + PZE.map(function(e){ return pzLine(x, e[0], e[1], e[2], 0); }).join('') + '<div class="pz-tot"><span>الإجمالي</span><span>' + pzA(x.gross) + '</span></div></div><div class="pz-gp"><h4>الخصومات</h4>' + PZD.map(function(e){ return pzLine(x, e[0], e[1], e[2], 1); }).join('') + '<div class="pz-tot"><span>الإجمالي</span><span>' + pzA(x.ded, 1) + '</span></div></div></div>' +
      '<div class="pz-ac"><button type="button" class="pz-b k" data-pz="pdf">' + pzIc('dl') + 'تحميل PDF</button><button type="button" class="pz-b" data-pz="pdf">' + pzIc('pr') + 'طباعة</button><button type="button" class="pz-b" data-pz="rep">' + pzIc('fl') + 'أبلغ عن ملاحظة</button></div>' +
      '<p class="pz-nt">مجموع صافي ' + x.y + ' المعروض: ' + pzA(yr) + '</p>' +
      '<p class="pz-nt">الأرقام توضيحية إلى حين ربط البوابة بنظام الرواتب.</p></div>';
    var on = host.querySelector('.pz-cd.on'); if (on){ var st = on.parentNode, r1 = on.getBoundingClientRect(), r2 = st.getBoundingClientRect(); st.scrollLeft += (r1.left + r1.width / 2) - (r2.left + r2.width / 2); } }
  function pzDoc(x, u){ var p = document.getElementById('fxPrint') || document.body.appendChild(document.createElement('div')); p.id = 'fxPrint';
    var row = function(l, v){ return '<tr><td>' + E(l) + '</td><td style="text-align:left">' + pzF(v) + ' د.ك</td></tr>'; };
    p.innerHTML = '<div class="pr-h"><div><b>KPTC</b><br>شركة النقل العام الكويتية</div><div style="text-align:left">فترة الراتب: ' + x.m + ' ' + x.y + '</div></div><div class="pr-t">كشف الراتب الشهري</div><div class="pr-g"><div>رقم الموظف: ' + E(u.id) + '</div><div>الاسم: ' + E(u.name) + '</div><div>الإدارة: ' + E(u.dept) + '</div><div>الوظيفة: ' + E(u.title || '') + '</div></div>' +
      '<table border="1" cellpadding="6" style="border-collapse:collapse;width:100%;margin-top:14px"><tr><th colspan="2">المستحقات</th></tr>' + PZE.map(function(e){ return row(e[1], x[e[0]]); }).join('') + '<tr><th>الإجمالي</th><th style="text-align:left">' + pzF(x.gross) + ' د.ك</th></tr></table>' +
      '<table border="1" cellpadding="6" style="border-collapse:collapse;width:100%;margin-top:12px"><tr><th colspan="2">الخصومات</th></tr>' + PZD.filter(function(e){ return x[e[0]]; }).map(function(e){ return row(e[1], x[e[0]]); }).join('') + '<tr><th>الإجمالي</th><th style="text-align:left">' + pzF(x.ded) + ' د.ك</th></tr></table>' +
      '<p style="margin-top:14px;font-size:1.3em"><b>صافي الراتب المستحق: ' + pzF(x.net) + ' د.ك</b></p><p style="font-size:.8em">أرقام توضيحية إلى حين ربط البوابة بنظام الرواتب.</p>'; window.print(); }
  document.addEventListener('click', function(e){ var b = e.target.closest('[data-pz]'); if (!b || !b.closest('#view-payslip')) return; var a = b.getAttribute('data-pz'), id = b.getAttribute('data-id'), u = K.staffUser(), x = pzMonths()[PZ.sel];
    if (a === 'm'){ PZ.sel = +id; PZ.open = ''; } else if (a === 'pv'){ PZ.sel = Math.min(11, PZ.sel + 1); PZ.open = ''; } else if (a === 'nx'){ PZ.sel = Math.max(0, PZ.sel - 1); PZ.open = ''; } else if (a === 'eye'){ PZ.hide = !PZ.hide; try { localStorage.setItem('kp.pz.hide', PZ.hide ? '1' : '0'); } catch(er){} } else if (a === 'ex'){ PZ.open = PZ.open === id ? '' : id; }
    else if (a === 'pdf'){ toast('اختر «حفظ بصيغة PDF» من نافذة الطباعة لتنزيل الكشف'); return pzDoc(x, u); }
    else if (a === 'rep'){ if (window.KPOpenForm) window.KPOpenForm('paynote', {month:x.m + ' ' + x.y, item:'غير ذلك'}); return; }
    pzPaint(); });
  document.addEventListener('keydown', function(e){ if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.pz-li')){ e.preventDefault(); e.target.click(); } });
  var pzS = document.createElement('style'); pzS.textContent = [
    '.pz{max-width:960px}.pz-ms{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:12px}.pz-mb{flex:none;border:1.5px solid #E6E3DA;background:#fff;border-radius:12px;padding:6px 14px;font:600 13px var(--f-body);color:var(--kp-ink);display:grid;gap:1px;text-align:center;cursor:pointer}.pz-mb small{color:var(--kp-muted);font-size:11px}.pz-mb.on{background:var(--kp-indigo);border-color:var(--kp-indigo);color:#fff}.pz-mb.on small{color:#C9C7EE}',
    '.pz-hero{background:linear-gradient(150deg,#2E2C78,#14133A);color:#fff;border-radius:20px;padding:20px 22px;display:grid;gap:8px}.pz-t{display:flex;justify-content:space-between;align-items:center;font-size:13.5px;color:#C9C7EE}.pz-n{font:700 clamp(36px,6vw,48px) var(--f-display);color:var(--kp-sign);letter-spacing:.5px;direction:ltr;text-align:right}.pz-n small{font-size:16px;color:#fff;margin-inline-start:8px}',
    '.pz-m{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;font-size:12.5px;color:#C9C7EE}.pz-dl{display:inline-flex;gap:6px;align-items:center;background:rgba(255,255,255,.12);border-radius:14px;padding:3px 11px;color:#fff}.pz-dl:empty{display:none}.pz-dl svg{width:14px;height:14px}',
    '.pz-nv{display:flex;align-items:center;gap:10px;color:#fff;font-weight:600}.pz-nv span{color:#E3E1FA;min-width:0}.pz-nv button{border:0;background:rgba(255,255,255,.14);color:#fff;border-radius:10px;width:34px;height:34px;display:grid;place-items:center;cursor:pointer;flex:none}.pz-nv button:disabled{opacity:.35;cursor:default}.pz-nv svg{width:16px;height:16px}.pz-eye{border:0;background:rgba(255,255,255,.14);color:#fff;border-radius:10px;width:36px;height:36px;display:grid;place-items:center;cursor:pointer}.pz-eye svg{width:18px;height:18px}',
    '.pz-h{font:700 15px var(--f-display);color:var(--kp-ink);margin:18px 0 8px}.pz-ch{background:#fff;border:1.5px solid #E6E3DA;border-radius:14px;padding:11px 14px;display:flex;gap:12px;align-items:center;margin-bottom:8px;border-inline-start:5px solid #1E7F55}.pz-ch.m{border-inline-start-color:#C2352E}.pz-ch b{font-size:14px;color:var(--kp-ink)}.pz-ch small{display:block;color:var(--kp-muted);font-size:12.5px;margin-top:2px}.pz-ch>span{margin-inline-start:auto;font:700 15px var(--f-display);white-space:nowrap;direction:ltr}',
    '.pz-gr{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}.pz-gp{background:#fff;border:1.5px solid #E6E3DA;border-radius:16px;padding:14px 16px}.pz-gp h4{margin:0 0 6px;font:700 14.5px var(--f-display);color:var(--kp-ink)}.pz-li{display:flex;justify-content:space-between;gap:8px;padding:9px 0;border-top:1px dashed #E6E3DA;font-size:14px;cursor:pointer;align-items:center}.pz-li:first-of-type{border-top:0}.pz-li span{display:flex;align-items:center;gap:7px;min-width:0}.pz-li i{width:16px;height:16px;border-radius:50%;background:#EAE9FA;color:var(--kp-indigo);display:grid;place-items:center;font:700 10px var(--f-display);font-style:normal;flex:none}.pz-li b{white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.pz-ex{background:#FFF8E1;border-radius:10px;padding:8px 10px;font-size:12.5px;color:#6B5200;margin:2px 0 6px;line-height:1.8}.pz-tot{display:flex;justify-content:space-between;border-top:2px solid var(--kp-ink);padding-top:9px;margin-top:4px;font:700 15px var(--f-display);color:var(--kp-ink)}',
    '.pz-ac{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}.pz-b{display:inline-flex;gap:7px;align-items:center;border:1.5px solid var(--kp-ink);background:#fff;border-radius:12px;padding:8px 16px;font:700 13.5px var(--f-body);color:var(--kp-ink);cursor:pointer}.pz-b svg{width:16px;height:16px}.pz-b.k{background:var(--kp-ink);color:var(--kp-sign)}',
    '#view-payslip{min-width:0}.pz-cs{contain:inline-size;display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;margin-bottom:10px;scrollbar-width:none}.pz-cs::-webkit-scrollbar{display:none}.pz-cd{flex:none;min-width:94px;border:1.5px solid #E6E3DA;background:#fff;color:var(--kp-ink);border-radius:12px;padding:8px 10px;text-align:center;display:grid;gap:2px;cursor:pointer;font-family:var(--f-body)}.pz-cd span{font-size:13px}.pz-cd b{font-size:12.5px;color:var(--kp-muted);font-weight:600;font-variant-numeric:tabular-nums}.pz-cd i{display:block;height:4px;border-radius:3px;background:#ECEBF6;overflow:hidden;margin-top:3px}.pz-cd u{display:block;height:100%;background:#8D8BB8;border-radius:3px}.pz-cd.on{background:#2E2C78;border-color:#2E2C78;color:#fff}.pz-cd.on b{color:#FFC93C}.pz-cd.on i{background:rgba(255,255,255,.25)}.pz-cd.on u{background:#FFC93C}',
    'html.kp-app .pz-cd{min-width:92px!important;min-height:0!important;width:auto!important;border-radius:12px!important;padding:8px 10px!important}html.kp-app .pz-cd span,html.kp-app .pz-cd b{color:inherit!important}html.kp-app .pz-cd.on b{color:#FFC93C!important}',
    '.pz-yr{background:#fff;border:1.5px solid #E6E3DA;border-radius:16px;padding:14px 16px;margin-top:16px;display:grid;gap:6px}.pz-yr>b{font:700 14.5px var(--f-display);color:var(--kp-ink)}.pz-yr>small{color:var(--kp-muted);font-size:12px}.pz-cols{display:flex;align-items:flex-end;gap:6px;height:112px}.pz-cols button{flex:1;border:0;background:none;display:flex;flex-direction:column;justify-content:flex-end;gap:4px;height:100%;padding:0;cursor:pointer}.pz-cols i{display:block;border-radius:6px 6px 0 0;background:#CFCDE6}.pz-cols .on i{background:var(--kp-indigo)}.pz-cols small{font-size:11.5px;color:var(--kp-muted);white-space:nowrap;text-align:center}.pz-nt{color:var(--kp-muted);font-size:12px;margin:12px 2px}',
    '.pz,.pz>*{min-width:0;max-width:100%;box-sizing:border-box}.pz-yr>*{min-width:0}',
    '@media(max-width:700px){.pz-gr{grid-template-columns:1fr}.pz-cols{height:150px;gap:3px}html.kp-app .pz-cols button{min-width:0!important;min-height:0!important;width:auto!important;flex:1 1 0!important}html.kp-app .pz-cols i{width:100%!important;min-width:0!important}.pz-cols button{min-width:0;flex:1 1 0;width:0;padding:0}.pz-cols small{width:16px;line-height:16px;margin:0 auto}.pz-cols small{writing-mode:vertical-rl;transform:rotate(180deg);height:50px;font-size:12px;align-self:center}.pz-hero{padding:16px}.pz-ch{align-items:flex-start;flex-wrap:wrap}}'
  ].join('\n'); document.head.appendChild(pzS);
  var _paint0 = paint; paint = function(){ _paint0(); nfPaint(); pzPaint(); };
  K.onChange(paint);

  /* ---- sidebar: eight main items, the rest under "المزيد"; phone gets a bottom bar and a drawer ---- */
  var PRIM = ['dashboard','notifications','forms','leave','myrequests','payslip','directory','profile'], sbT = 0;
  function pgOf(it){ var m = (it.getAttribute('onclick') || '').match(/goTo\('([a-z]+)'/); return m ? m[1] : ''; }
  function sbPass(){
    var nv = document.querySelector('.sb-nav'); if (!nv) return;
    var items = [].slice.call(nv.querySelectorAll('.sb-item')), hid = 0;
    items.forEach(function(it){ var m = PRIM.indexOf(pgOf(it)) < 0 && it.id !== 'sbAdmin'; it.classList.toggle('sb-more', m); if (m && !it.classList.contains('pt-off')) hid++; });
    if (nv.querySelector('.sb-item.active.sb-more')) nv.classList.add('more');
    var open = nv.classList.contains('more');
    [].forEach.call(nv.querySelectorAll('.sb-section'), function(s){ var n = s.nextElementSibling, any = false; while (n && !n.classList.contains('sb-section')){ if (n.classList.contains('sb-item') && !n.classList.contains('sb-more') && !n.classList.contains('pt-off')) any = true; n = n.nextElementSibling; } s.classList.toggle('sb-eh', !any && !open); });
    var bt = nv.querySelector('.sb-mt'); if (!bt){ bt = el('button', 'sb-mt'); bt.type = 'button'; bt.setAttribute('data-in', 'sbm'); } if (nv.lastElementChild !== bt) nv.appendChild(bt);
    bt.textContent = open ? 'عرض أقل' : 'المزيد (' + hid + ')'; bt.setAttribute('aria-expanded', open);
  }
  var nvEl = document.querySelector('.sb-nav');
  if (nvEl){ new MutationObserver(function(){ cancelAnimationFrame(sbT); sbT = requestAnimationFrame(sbPass); }).observe(nvEl, {childList:true, subtree:true, attributes:true, attributeFilter:['class']}); sbPass(); }
  var tabs = el('nav', null, ''); tabs.id = 'inTabs'; tabs.setAttribute('aria-label', 'التنقل');
  var TI = [['dashboard','الرئيسية','<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],['myrequests','طلباتي','<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'],['notifications','الإشعارات','<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20a2 2 0 0 0 4 0"/>'],['more','المزيد','<path d="M4 7h16M4 12h16M4 17h16"/>']];
  tabs.innerHTML = TI.map(function(t){ return '<button type="button" data-in="tab" data-p="' + t[0] + '">' + svgi(t[2]) + t[1] + (t[0] === 'notifications' ? '<em id="inTabN"></em>' : '') + '</button>'; }).join('');
  var bd = el('div'); bd.id = 'inBd'; var pe = $('portal'); if (pe){ pe.appendChild(tabs); pe.appendChild(bd); }
  function drawer(o){ var sb = $('sidebar'); if (!sb) return; sb.classList.toggle('open', o); bd.classList.toggle('on', o); }
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-in="sbm"],[data-in="tab"],#inBd,.sidebar .sb-item,.sidebar .sb-logout'); if (!b) return;
    if (b.getAttribute('data-in') === 'sbm'){ var nv2 = document.querySelector('.sb-nav'); nv2.classList.toggle('more'); sbPass(); return; }
    if (b.getAttribute('data-in') === 'tab'){ var p = b.getAttribute('data-p'); if (p === 'more'){ drawer(!$('sidebar').classList.contains('open')); } else { drawer(false); try { goTo(p, null); } catch(x){} } return; }
    drawer(false);
  });
  setInterval(function(){ var a = document.querySelector('.page-view.active'), id = a ? a.id.replace('view-', '') : '', nb = document.querySelector('.sb-item .sb-badge'), tn = $('inTabN'); [].forEach.call(tabs.querySelectorAll('button'), function(x){ x.classList.toggle('on', x.getAttribute('data-p') === id); }); if (tn && nb){ tn.textContent = nb.style.display === 'none' ? '' : nb.textContent; tn.style.display = tn.textContent ? '' : 'none'; } }, 600);
  new MutationObserver(paint).observe($('portal'), {attributes:true, attributeFilter:['class']});
  paint();
})();
