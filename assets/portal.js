/* KPTC — بوابة الموظفين: دخول حقيقي بالحساب، صلاحيات، عروض موجّهة، و«واجب الزملاء» */
(function(){
  'use strict';
  var K = window.KPTC; if (!K || !K.staffLogin) return;
  function $(id){ return document.getElementById(id); }
  function el(tag, cls, html){ var d = document.createElement(tag); if (cls) d.className = cls; if (html != null) d.innerHTML = html; return d; }
  function toast(t){ try { showToast(t); } catch(e){} }
  var E = K.esc, DEMO = {emp:'KPTC-4821', mgr:'KPTC-2891', eng:'KPTC-ENG'};
  function nameOf(id){ var u = K.db().staff[id]; return u ? u.name : id; }

  var css = document.createElement('style');
  css.textContent = [
  '.lc-err{color:#C2352E;font-size:.78rem;font-weight:600;min-height:1.2em;margin:-4px 0 8px}',
  '.lc-keep{display:flex;gap:8px;align-items:center;font-size:.76rem;color:var(--kp-muted);margin:-2px 0 12px}.lc-keep input{accent-color:#2E2C78;width:16px;height:16px}',
  '.lc-input.bad{border-color:#C2352E!important;animation:pt-shake .4s}@keyframes pt-shake{25%{translate:5px 0}75%{translate:-5px 0}}',
  '.pt-role{display:inline-block;margin-top:3px;background:var(--kp-sign);color:var(--kp-ink);border-radius:3px;padding:0 7px;font:700 10.5px var(--f-display)}',
  '.sb-item.pt-off{display:none!important}',
  '.pt-strip{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center;background:#fff;border:2px solid var(--kp-ink);border-radius:8px;padding:12px 16px;margin-bottom:18px;cursor:pointer;box-shadow:5px 5px 0 rgba(20,19,58,.1);transition:translate .15s}',
  '.pt-strip:hover{translate:0 -2px}.pt-strip i{width:42px;height:42px;border-radius:50%;background:var(--kp-ink);display:grid;place-items:center;color:var(--kp-sign);font:700 18px var(--f-display);font-style:normal}',
  '.pt-strip b{display:block;font:700 15px var(--f-display);color:var(--kp-ink)}.pt-strip small{color:var(--kp-muted);font-size:12.5px}.pt-strip span{font:700 12.5px var(--f-display);color:var(--kp-indigo)}',
  '.pt-h{display:flex;justify-content:space-between;align-items:end;gap:12px;flex-wrap:wrap;margin:0 0 14px}.pt-h h3{font:700 19px var(--f-display);color:var(--kp-ink);margin:0}.pt-h p{margin:2px 0 0;font-size:13px;color:var(--kp-muted)}',
  '.pt-btn{border:2px solid var(--kp-ink);background:#fff;border-radius:5px;padding:7px 14px;font:700 12.5px var(--f-display);color:var(--kp-ink);cursor:pointer;transition:background .15s,translate .15s}.pt-btn:hover{translate:0 -1px;background:var(--kp-sign)}.pt-btn.y{background:var(--kp-sign)}.pt-btn.k{background:var(--kp-ink);color:var(--kp-sign)}.pt-btn[disabled]{opacity:.55;cursor:default;translate:none}',
  '.pt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px;margin-bottom:26px}',
  /* offers */
  '.of{position:relative;background:#fff;border:2px solid var(--kp-ink);border-radius:10px;padding:16px 16px 14px;display:grid;gap:8px;align-content:start;overflow:hidden}',
  '.of::before{content:"";position:absolute;top:0;right:0;left:0;height:6px;background:var(--kp-indigo)}.of.ext::before{background:var(--kp-sign)}',
  '.of-t{display:flex;gap:6px;flex-wrap:wrap}.of-t span{font:700 11px var(--f-display);border-radius:3px;padding:1px 8px;background:var(--kp-paper-2,#f1efe6);color:var(--kp-ink)}.of-t .me{background:var(--kp-ink);color:var(--kp-sign)}.of-t .new{background:#C2352E;color:#fff}',
  '.of h4{font:700 16.5px var(--f-display);color:var(--kp-ink);margin:0}.of p{margin:0;font-size:13px;color:var(--kp-muted);line-height:1.7}',
  '.of-v{font:700 22px var(--f-display);color:var(--kp-indigo)}.of-d{font-size:12px;color:var(--kp-muted)}',
  '.of-code{border:2px dashed var(--kp-ink);border-radius:6px;background:#FFF8E1;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;font-size:12.5px}.of-code b{font:700 18px ui-monospace,Menlo,monospace;letter-spacing:2px;direction:ltr;color:var(--kp-ink)}',
  '.of-st{font:700 12.5px var(--f-display);padding:6px 10px;border-radius:5px;background:var(--kp-paper-2,#f1efe6);color:var(--kp-ink)}.of-st.ok{background:#E3F3EB;color:#1E7F55}.of-st.no{background:#F9E2E0;color:#C2352E}',
  '.of-th{display:grid;gap:4px;font-size:12.5px;border-top:1px dashed var(--kp-line-2,#cfcde6);padding-top:8px}.of-th b{color:var(--kp-indigo)}',
  '.of-a{display:flex;gap:6px;flex-wrap:wrap}',
  /* occasions */
  '.oc-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px}.oc-tabs button{border:1.5px solid var(--kp-line-2,#cfcde6);background:#fff;border-radius:18px;padding:5px 14px;font:700 12.5px var(--f-display);color:var(--kp-ink);cursor:pointer}.oc-tabs button.on{background:var(--kp-ink);color:var(--kp-sign);border-color:var(--kp-ink)}',
  '.oc{position:relative;border-radius:10px;padding:18px;display:grid;gap:9px;align-content:start;border:2px solid var(--kp-ink);background:#fff}',
  '.oc.joy{background:linear-gradient(180deg,#FFF8E1 0,#fff 46%)}.oc.joy::before{content:"";position:absolute;top:-2px;left:22px;width:26px;height:34px;background:var(--kp-sign);border:2px solid var(--kp-ink);border-top:0;clip-path:polygon(0 0,100% 0,100% 100%,50% 78%,0 100%)}',
  '.oc.sad{background:#1D1C3F;border-color:#1D1C3F;color:#E8E7F5}.oc.sad h4{color:#fff}.oc.sad p,.oc.sad .oc-m{color:#B9B7D6}.oc.sad .pt-btn{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}.oc.sad .pt-btn:hover{background:rgba(255,255,255,.12)}.oc.sad .pt-btn.done{background:#fff;color:#1D1C3F}.oc.sad .oc-book{border-color:rgba(255,255,255,.18)}.oc.sad .oc-book b{color:#fff}.oc.sad textarea{background:rgba(255,255,255,.08);color:#fff;border-color:rgba(255,255,255,.3)}',
  '.oc-k{font:700 11.5px var(--f-display);letter-spacing:.3px;color:var(--kp-indigo)}.oc.sad .oc-k{color:#C9C7EA}',
  '.oc h4{font:700 17px var(--f-display);color:var(--kp-ink);margin:0}.oc p{margin:0;font-size:13.5px;line-height:1.8;color:#4b4a6b}',
  '.oc-m{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--kp-muted)}',
  '.oc-w{display:flex;align-items:center;gap:8px;font-size:12px}.oc-av{display:flex}.oc-av i{width:24px;height:24px;border-radius:50%;background:var(--kp-sign);color:var(--kp-ink);border:2px solid #fff;margin-inline-start:-7px;display:grid;place-items:center;font:700 11px var(--f-display);font-style:normal}.oc-av i:first-child{margin:0}.oc.sad .oc-av i{background:#fff;border-color:#1D1C3F}',
  '.oc-a{display:flex;gap:6px;flex-wrap:wrap}.pt-btn.done{background:var(--kp-ink);color:var(--kp-sign)}',
  '.oc-book{border-top:1px dashed var(--kp-line-2,#cfcde6);padding-top:9px;display:grid;gap:6px;font-size:12.5px}.oc-book b{color:var(--kp-indigo)}',
  '.oc-book textarea{width:100%;box-sizing:border-box;border:1.5px solid var(--kp-line-2,#cfcde6);border-radius:6px;padding:8px;font:500 13px var(--f-body);min-height:56px;resize:vertical}',
  '.pt-form{display:grid;gap:10px}.pt-form label{display:grid;gap:4px;font-size:.78rem;font-weight:700;color:var(--kp-ink)}.pt-form input,.pt-form select,.pt-form textarea{border:1.5px solid var(--kp-line-2,#cfcde6);border-radius:6px;padding:8px 10px;font:500 14px var(--f-body);background:#fff}',
  '.pt-chips{display:flex;flex-wrap:wrap;gap:5px}.pt-chips span{font-size:11.5px;background:var(--kp-paper-2,#f1efe6);border-radius:12px;padding:2px 10px;color:var(--kp-ink)}',
  '.kp-av-f{width:100%;height:100%;font-size:inherit;font-weight:700}.pt-up{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.pt-up .pt-btn{background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.4)}.pt-up .pt-btn:hover{background:var(--kp-sign);color:var(--kp-ink)}',
  '.pt-kv{display:flex;justify-content:space-between;gap:10px;font-size:.82rem}.pt-kv span{color:var(--gray)}',
  '#view-profile .profile-hero,#view-profile .profile-grid>.fcard:not(#ptAcc){display:none}',
  '.pf{display:grid;grid-template-columns:340px minmax(0,1fr);gap:22px;align-items:start;margin-bottom:18px}',
  '.pf-id{display:grid;gap:12px;justify-items:center;position:sticky;top:12px}',
  '.pf-act{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.pf-act button{border:1.5px solid var(--kp-line-2,#cfccbf);background:#fff;color:var(--kp-indigo);border-radius:8px;padding:7px 14px;font:700 12.5px var(--f-body);cursor:pointer}.pf-act button.y{flex:1 1 100%;order:-1;padding:10px 14px;font-size:13.5px;background:var(--kp-sign,#FFC93C);border-color:var(--kp-sign,#FFC93C);color:var(--kp-ink)}.pf-act button:hover{border-color:var(--kp-indigo)}',
  '.pf-lock{display:flex;gap:7px;align-items:center;justify-content:center;font-size:11.5px;color:var(--gray);text-align:center;max-width:330px}.pf-lock svg{flex:none;width:14px;height:14px}',
  '.pf-side{display:grid;gap:16px;min-width:0}',
  '.pf-hello{display:flex;align-items:center;justify-content:space-between;gap:14px;background:linear-gradient(120deg,#2E2C78,#3d3a96);color:#fff;border-radius:18px;padding:18px 22px;position:relative;overflow:hidden}.pf-hello::after{content:"";position:absolute;inset-inline-start:-40px;bottom:-70px;width:180px;height:180px;border-radius:50%;border:28px solid rgba(255,201,60,.16)}',
  '.pf-hello h3{font:800 clamp(18px,2.4vw,23px)/1.4 var(--f-display);position:relative;z-index:1}.pf-hello p{font-size:13px;color:#D7D5F0;position:relative;z-index:1}',
  '.pf-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}',
  '.pf-tile{background:#fff;border:1px solid var(--kp-line,#e0ded4);border-radius:16px;padding:14px;display:grid;gap:2px;align-content:start;justify-items:start;position:relative;overflow:hidden}',
  '.pf-tile i{width:34px;height:34px;border-radius:10px;background:var(--kp-ink);color:var(--kp-sign,#FFC93C);display:grid;place-items:center;margin-bottom:8px}.pf-tile i svg{width:18px;height:18px}',
  '.pf-tile b{font:800 28px/1.1 var(--f-display);color:var(--kp-indigo);direction:rtl;text-align:start}.pf-tile span{font-size:12.5px;color:var(--gray);text-align:start;line-height:1.5}',
  '.pf-info{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:stretch}.pf-info .fcard{margin:0;height:100%}.pf-info .fcard-body{display:grid;gap:0}.pf-info .pt-kv{padding:10px 0;border-bottom:1px dashed var(--kp-line,#e0ded4);align-items:baseline}.pf-info .pt-kv:last-child{border-bottom:0}.pf-info .pt-kv strong{text-align:start;overflow-wrap:anywhere;min-width:0}.pf-info .pt-kv .num{direction:ltr;unicode-bidi:isolate;text-align:right}.pf-info .cp{cursor:copy}',
  '.dr{display:grid;gap:14px}',
  '.dr-top{display:flex;gap:12px;flex-wrap:wrap;align-items:center}',
  '.dr-q{position:relative;flex:1;min-width:240px}.dr-q svg{position:absolute;inset-inline-start:14px;top:50%;translate:0 -50%;width:19px;height:19px;color:var(--gray);pointer-events:none}',
  '.dr-q input{width:100%;box-sizing:border-box;border:2px solid var(--kp-line,#e0ded4);background:#fff;border-radius:14px;padding:14px 16px;padding-inline-start:44px;font:500 15px var(--f-body);color:var(--kp-ink);outline:0;transition:.2s}.dr-q input:focus{border-color:var(--kp-indigo);box-shadow:0 0 0 4px rgba(46,44,120,.1)}',
  '.dr-x{position:absolute;inset-inline-end:10px;top:50%;translate:0 -50%;width:26px;height:26px;border-radius:50%;border:0;background:var(--kp-paper,#f3f2ec);color:var(--kp-ink);font-size:16px;line-height:1;cursor:pointer}',
  '.dr-seg{display:flex;border:2px solid var(--kp-line,#e0ded4);border-radius:12px;overflow:hidden;background:#fff}.dr-seg button{border:0;background:none;padding:11px 18px;font:700 13.5px var(--f-body);color:var(--gray);cursor:pointer}.dr-seg button.on{background:var(--kp-ink);color:var(--kp-sign,#FFC93C)}',
  '.dr-chips{display:flex;gap:7px;flex-wrap:wrap}.dr-chips button{border:1.5px solid var(--kp-line,#e0ded4);background:#fff;border-radius:18px;padding:5px 13px;font:600 12.5px var(--f-body);color:var(--kp-ink);cursor:pointer;transition:.15s}.dr-chips button em{font-style:normal;color:var(--gray);margin-inline-start:5px}.dr-chips button:hover{border-color:var(--kp-indigo)}.dr-chips button.on{background:var(--kp-indigo);border-color:var(--kp-indigo);color:#fff}.dr-chips button.on em{color:var(--kp-sign,#FFC93C)}',
  '.dr-meta{font-size:12.5px;color:var(--gray)}',
  '.dr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px}',
  '.dr-c{background:#fff;border:1px solid var(--kp-line,#e0ded4);border-radius:18px;padding:16px;display:grid;gap:12px;align-content:start;transition:box-shadow .2s,transform .2s}.dr-c:hover{box-shadow:0 14px 28px -18px rgba(31,29,92,.5);translate:0 -2px}',
  '.dr-h{display:flex;gap:12px;align-items:center;min-width:0}.dr-av{flex:none;width:54px;height:54px;border-radius:50%;overflow:hidden;background:var(--kp-sign,#FFC93C);display:grid;place-items:center;font:700 22px var(--f-display);color:var(--kp-ink);box-shadow:0 0 0 3px #fff,0 0 0 4.5px var(--kp-line,#e0ded4)}.dr-av .kp-av{width:100%;height:100%;object-fit:cover;display:grid;place-items:center}',
  '.dr-h h4{font:700 15.5px/1.4 var(--f-display);color:var(--kp-ink);overflow-wrap:anywhere}.dr-h p{font-size:12.5px;color:var(--kp-indigo);font-weight:600;line-height:1.5}',
  '.dr-d{display:inline-block;font-size:11.5px;background:var(--kp-paper,#f3f2ec);border:1px solid var(--kp-line,#e0ded4);border-radius:12px;padding:1px 10px;margin-top:3px}.dr-me{font-size:10.5px;background:var(--kp-ink);color:var(--kp-sign,#FFC93C);border-radius:10px;padding:0 8px;margin-inline-start:6px}',
  '.dr-ct{list-style:none;display:grid;gap:0;border:1px solid var(--kp-line,#e0ded4);border-radius:12px;overflow:hidden;padding:0;margin:0}.dr-ct li{display:flex;align-items:center;gap:9px;padding:8px 11px;font-size:13px;background:#fff;min-width:0}.dr-ct li+li{border-top:1px solid var(--kp-line,#e0ded4)}.dr-ct svg{flex:none;width:15px;height:15px;color:var(--kp-indigo)}.dr-ct span{flex:1;min-width:0;overflow-wrap:anywhere;direction:ltr;unicode-bidi:isolate;text-align:start}.dr-ct .no{color:var(--gray);direction:rtl}.dr-ct button{border:0;background:var(--kp-paper,#f3f2ec);border-radius:8px;padding:2px 9px;font:600 11.5px var(--f-body);cursor:pointer;color:var(--kp-ink)}',
  '.dr-ac{display:flex;gap:8px}.dr-ac a{flex:1;text-align:center;text-decoration:none;border:1.5px solid var(--kp-line-2,#cfccbf);border-radius:10px;padding:7px 8px;font:700 12.5px var(--f-body);color:var(--kp-indigo);transition:.15s}.dr-ac a:hover{border-color:var(--kp-indigo);background:var(--kp-paper-2,#faf9f5)}.dr-ac a.p{background:var(--kp-indigo);border-color:var(--kp-indigo);color:#fff}',
  '.dr-list{grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:8px}.dr-r{background:#fff;border:1px solid var(--kp-line,#e0ded4);border-radius:14px;min-width:0;align-self:start}.dr-r.op{box-shadow:0 10px 22px -16px rgba(31,29,92,.5)}',
  '.dr-rw{display:flex;align-items:center;gap:10px;padding:8px 10px;cursor:pointer;min-width:0}.dr-rw .dr-av{width:40px;height:40px;font-size:16px;box-shadow:none}.dr-rt{flex:1;min-width:0}.dr-rt b{display:flex;align-items:center;min-width:0;font:700 14.5px/1.4 var(--f-display);color:var(--kp-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dr-rt small{display:block;font-size:12px;color:var(--gray);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dr-nm{min-width:0;overflow:hidden;text-overflow:ellipsis}.dr-rt .dr-me{margin-inline-start:6px;flex:none}',
  '.dr-ib{flex:none;width:34px;height:34px;border-radius:50%;border:1.5px solid var(--kp-line,#e0ded4);background:#fff;color:var(--kp-indigo);display:grid;place-items:center;padding:0;cursor:pointer;text-decoration:none}.dr-ib svg{width:17px;height:17px}.dr-ib.k{background:var(--kp-indigo);color:#fff;border-color:var(--kp-indigo)}.dr-st.on{background:#FFC93C;border-color:#FFC93C;color:#14133A}.dr-ex{font-size:11.5px;color:var(--gray);white-space:nowrap}',
  '.dr-dt{border-top:1px dashed var(--kp-line,#e0ded4);padding:8px 12px 10px;display:grid;gap:4px}.dr-kv{display:flex;gap:10px;align-items:center;font-size:13px;min-width:0}.dr-kv span{color:var(--gray);width:52px;flex:none}.dr-kv b{flex:1;min-width:0;overflow-wrap:anywhere;font-weight:600}.dr-cp{border:1px solid var(--kp-line,#e0ded4);background:#fff;border-radius:8px;padding:2px 10px;font:600 12px var(--f-body);cursor:pointer;color:var(--kp-ink)}',
  '.dr-fh{display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;color:var(--gray);margin-bottom:6px}.dr-fv{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.dr-fv::-webkit-scrollbar{display:none}.dr-fc{flex:none;width:112px;text-align:center;display:grid;justify-items:center;gap:3px;background:#fff;border:1px solid var(--kp-line,#e0ded4);border-radius:16px;padding:10px 6px}.dr-fc .dr-av{width:46px;height:46px;font-size:18px;box-shadow:none}.dr-fc b{font-size:13px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dr-fc small{font-size:11.5px;color:var(--gray);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dr-fc .dr-ib{margin-top:4px;width:30px;height:30px}.dr-fe{font-size:13px;color:var(--gray);margin:0;background:#fff;border:1.5px dashed var(--kp-line,#e0ded4);border-radius:12px;padding:10px 12px}',
  'html.kp-app .dr-ib{min-width:0!important;min-height:0!important;width:34px!important;height:34px!important;padding:0!important}html.kp-app .dr-fc .dr-ib{width:30px!important;height:30px!important}html.kp-app .dr-fc small{font-size:11.5px!important}html.kp-app .dr-rt small{font-size:12px!important}html.kp-app .dr-cp{min-width:0!important;min-height:0!important;border-radius:8px!important;padding:2px 10px!important}html.kp-app .dr-rt small,html.kp-app .dr-rt b{color:inherit!important}html.kp-app .dr-rt small{color:var(--gray)!important}',
  '@media(max-width:700px){.dr-list{grid-template-columns:1fr}.dr-chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.dr-chips::-webkit-scrollbar{display:none}.dr-chips button{flex:none}}',
  '.dr-sb{flex:none;width:30px;height:30px;border:0;background:none;color:#B5B2C9;display:grid;place-items:center;padding:0;cursor:pointer;border-radius:50%;margin-inline-start:2px}.dr-sb svg{width:18px;height:18px}.dr-sb:hover{color:#E0A800}.dr-sb.dr-st.on{background:none;border:0;color:#E8A900}',
  'html.kp-app .dr-sb{min-width:0!important;min-height:0!important;width:30px!important;height:30px!important;padding:0!important;background:none!important;border-radius:50%!important;color:#B5B2C9!important}html.kp-app .dr-sb.on{color:#E8A900!important}',
  '#ptAcc,#ptAcc .fcard-body{min-width:0;max-width:100%;box-sizing:border-box}#ptAcc .fcard-body{grid-template-columns:minmax(0,1fr)}#ptAcc input{min-width:0;width:100%;box-sizing:border-box}#ptAcc .pt-chips{max-width:100%}',
  '@media(max-width:700px){#ptPw{grid-template-columns:1fr!important}#ptPw .pt-btn{width:100%}#ptAcc .pt-kv strong{text-align:end;overflow-wrap:anywhere}}',
  '#ptAcc{display:none}.pf-hello{display:flex;align-items:center;gap:14px;justify-content:flex-start}.pf-ring{--p:0;flex:none;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#FFC93C calc(var(--p)*1%),rgba(255,255,255,.2) 0);position:relative;z-index:1}.pf-ring span{width:50px;height:50px;border-radius:50%;background:#2E2C78;display:grid;place-items:center;font:800 14px var(--f-display);color:#fff}',
  '.pf-td{display:flex;align-items:center;gap:10px;background:#fff;border:1.5px solid var(--kp-line,#e0ded4);border-inline-start:5px solid #FFC93C;border-radius:12px;padding:10px 12px;font-size:13.5px}.pf-td span{flex:1;min-width:0}.pf-tb{flex:none;border:0;background:var(--kp-indigo);color:#fff;border-radius:9px;padding:6px 16px;font:700 13px var(--f-body);cursor:pointer}.pf-tb.o{background:#fff;color:var(--kp-indigo);border:1.5px solid var(--kp-line-2,#cfccbf)}',
  '.pf-rows{background:#fff;border:1.5px solid var(--kp-line,#e0ded4);border-radius:16px;padding:2px 14px;display:grid}.pf-row{display:flex;align-items:center;gap:12px;width:100%;border:0;border-bottom:1px solid var(--kp-line,#e0ded4);background:none;padding:13px 0;cursor:pointer;text-align:start;font-family:var(--f-body);color:var(--kp-ink)}.pf-row:last-child{border:0}.pf-ri{flex:none;width:38px;height:38px;border-radius:11px;background:var(--kp-paper,#f3f2ec);color:var(--kp-indigo);display:grid;place-items:center}.pf-ri svg{width:19px;height:19px}.pf-rt{flex:1;min-width:0;display:grid}.pf-rt b{font:700 14.5px var(--f-display)}.pf-rt small{font-size:12.5px;color:var(--gray);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pf-rc{flex:none;width:18px;height:18px;color:var(--gray)}.pf-row:hover .pf-ri{background:#FFC93C}',
  '.pf-rid{display:none}.pf-m{display:grid;gap:4px}.pf-m .pt-kv{padding:8px 0;border-bottom:1px dashed var(--kp-line,#e0ded4);font-size:13.5px}.pf-m .pf-edit{margin-top:8px}.pf-pm{margin-top:8px;font-size:13px}.pf-pm summary{cursor:pointer;font-weight:700}.pf-pm .pt-chips{margin-top:8px}',
  '@media(max-width:700px){.pf-rid{display:flex}.pf:not(.idopen) .pf-id{display:none}.pf-hello{flex-direction:row!important;align-items:center!important}.pf-ring span{color:#fff!important}.pf-m .pf-edit{grid-template-columns:1fr 1fr}.pf-m .pf-edit button{grid-column:1/-1}}',
  'html.kp-app .pf-tb{min-width:0!important;min-height:0!important;border-radius:9px!important;padding:6px 16px!important}html.kp-app .pf-row{min-height:0!important;border-radius:0!important;padding:13px 0!important}html.kp-app .pf-rt b,html.kp-app .pf-ring span{color:inherit!important}html.kp-app .pf-rt small{color:var(--gray)!important}html.kp-app .pf-hello h3,html.kp-app .pf-hello p{color:#fff!important}',
  '#view-benefits>div[style*="repeat(3"]{display:none!important}.bf-w{background:linear-gradient(150deg,#2E2C78,#14133A);border-radius:18px;padding:14px 16px;margin-bottom:18px;display:grid;gap:10px;color:#fff}.bf-wh{display:flex;justify-content:space-between;font:700 14px var(--f-display);color:#D7D5F0}.bf-car{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none}.bf-car::-webkit-scrollbar{display:none}.bf-cd{flex:none;min-width:210px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:12px;display:grid;gap:4px}.bf-cd small{color:#D7D5F0;font-size:12.5px}.bf-cd b{font:800 24px var(--f-display);letter-spacing:.1em;color:#FFC93C;direction:ltr;text-align:start}.bf-cp{justify-self:start;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;border-radius:9px;padding:4px 12px;font:600 12.5px var(--f-body);cursor:pointer}.bf-em{margin:0;font-size:13px;color:#D7D5F0}.bf-pn{background:#FFF3D6;color:#6B4A00;border-radius:10px;padding:7px 12px;font-size:13px}',
  '.bf-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:8px;margin-bottom:24px}.bf-r{background:#fff;border:1px solid var(--kp-line,#e0ded4);border-radius:14px;min-width:0;align-self:start}.bf-rw{display:flex;align-items:center;gap:12px;padding:10px 12px;cursor:pointer;min-width:0}.bf-ic{flex:none;width:40px;height:40px;border-radius:11px;background:var(--kp-paper,#f3f2ec);color:var(--kp-indigo);display:grid;place-items:center}.bf-ic svg{width:20px;height:20px}.bf-t{flex:1;min-width:0;display:grid}.bf-t b{font:700 14.5px var(--f-display);color:var(--kp-ink)}.bf-t small{font-size:12.5px;color:var(--gray);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bf-ch{flex:none;width:18px;height:18px;color:var(--gray);transition:transform .2s}.bf-r.op .bf-ch{transform:rotate(180deg)}.bf-dt{border-top:1px dashed var(--kp-line,#e0ded4);padding:10px 14px 12px;display:grid;gap:6px;font-size:13.5px}.bf-dt p{margin:0;color:var(--kp-ink);line-height:1.8}.bf-go{justify-self:start;border:1.5px solid var(--kp-line-2,#cfccbf);background:#fff;color:var(--kp-indigo);border-radius:9px;padding:6px 14px;font:700 13px var(--f-body);cursor:pointer}',
  '@media(max-width:700px){.bf-l{grid-template-columns:1fr}}html.kp-app .bf-cp,html.kp-app .bf-go{min-width:0!important;min-height:0!important;border-radius:9px!important;padding:5px 14px!important}html.kp-app .bf-cd small,html.kp-app .bf-wh,html.kp-app .bf-wh span,html.kp-app .bf-em{color:#D7D5F0!important}html.kp-app .bf-cd b{color:#FFC93C!important}html.kp-app .bf-t b{color:var(--kp-ink)!important}html.kp-app .bf-t small{color:var(--gray)!important}',
  '#view-news>div[style*="flex-direction:column"]{display:none!important}.nw{display:grid;gap:12px}.nw-ch{display:flex;gap:7px;overflow-x:auto;scrollbar-width:none}.nw-ch::-webkit-scrollbar{display:none}.nw-c{flex:none;border:1.5px solid var(--kp-line,#e0ded4);background:#fff;color:var(--kp-ink);border-radius:18px;padding:5px 14px;font:600 13px var(--f-body);cursor:pointer}.nw-c.on{background:var(--kp-indigo);color:#fff;border-color:var(--kp-indigo)}',
  '.nw-hero{position:relative;display:flex;align-items:flex-end;min-height:240px;border:0;padding:0;border-radius:18px;overflow:hidden;background:#14133A;cursor:pointer;text-align:start;width:100%}.nw-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.nw-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(10,9,40,.92),rgba(10,9,40,.05) 70%)}.nw-hi{position:relative;z-index:1;padding:16px 18px;display:grid;gap:5px;color:#fff}.nw-hi b{font:800 clamp(17px,2.4vw,22px)/1.5 var(--f-display);color:#fff}.nw-hi small{color:#D7D5F0;font-size:12.5px}',
  '.nw-cat{font-size:11.5px;background:var(--kp-paper,#f3f2ec);border:1px solid var(--kp-line,#e0ded4);border-radius:12px;padding:0 10px;white-space:nowrap;color:var(--kp-ink)}.nw-cat.y{background:#FFC93C;border-color:#FFC93C;color:#14133A;justify-self:start}.nw-nd{display:inline-block;width:8px;height:8px;border-radius:50%;background:#C2352E;margin-inline-end:7px;flex:none}',
  '.nw-gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px}.nw-cd{display:flex;gap:0;background:#fff;border:1px solid var(--kp-line,#e0ded4);border-radius:14px;overflow:hidden;cursor:pointer;text-align:start;padding:0;min-width:0;width:100%}.nw-cd img,.nw-ph{width:120px;min-height:96px;object-fit:cover;flex:none;background:var(--kp-paper,#f3f2ec)}.nw-t{padding:10px 14px;display:grid;gap:4px;align-content:center;min-width:0}.nw-t b{font:700 14.5px/1.55 var(--f-display);color:var(--kp-ink)}.nw-t small{display:flex;gap:8px;align-items:center;color:var(--gray);font-size:12px;flex-wrap:wrap}.nw-t small .nw-nd{margin:0}',
  '.nw-bk{justify-self:start;border:1.5px solid var(--kp-line-2,#cfccbf);background:#fff;color:var(--kp-indigo);border-radius:10px;padding:6px 16px;font:700 13px var(--f-body);cursor:pointer}.nw-ar{background:#fff;border:1px solid var(--kp-line,#e0ded4);border-radius:18px;padding:16px;display:grid;gap:10px;max-width:760px}.nw-ar img{width:100%;border-radius:12px;max-height:340px;object-fit:cover}.nw-ar h3{margin:0;font:800 22px/1.5 var(--f-display);color:var(--kp-ink)}.nw-ar p{margin:0;line-height:2;font-size:15px}.nw-ar time{color:var(--gray);font-size:13px}.nw-ar .nw-cat{justify-self:start}.nw-em{color:var(--gray)}',
  '@media(max-width:700px){.nw-gr{grid-template-columns:1fr}.nw-cd img,.nw-ph{width:104px}.nw-hero{min-height:200px}}html.kp-app .nw-c,html.kp-app .nw-bk{min-width:0!important;min-height:0!important;border-radius:18px!important}html.kp-app .nw-bk{border-radius:10px!important}html.kp-app .nw-hi b,html.kp-app .nw-hi small{color:#fff!important}html.kp-app .nw-hi small{color:#D7D5F0!important}html.kp-app .nw-t b{color:var(--kp-ink)!important}html.kp-app .nw-t small{color:var(--gray)!important}html.kp-app .nw-cd,html.kp-app .nw-hero{min-height:0!important;border-radius:14px!important}html.kp-app .nw-hero{min-height:200px!important;border-radius:18px!important}',
  '#view-policies>div[style*="flex-direction:column"]{display:none!important}.pl{display:grid;gap:10px;min-width:0;max-width:100%}.pl-r,.pl-rw{min-width:0}.pl-top{background:linear-gradient(135deg,#1B1A55,#2E2C78);color:#fff;border-radius:16px;padding:14px 16px;display:grid;gap:8px;font:700 14.5px var(--f-display)}.pl-bar{height:8px;border-radius:99px;background:rgba(255,255,255,.2);overflow:hidden}.pl-bar i{display:block;height:100%;background:#FFC93C;border-radius:99px}',
  '.pl-r{background:#fff;border:1px solid var(--kp-line,#e0ded4);border-radius:14px;min-width:0}.pl-r.op{box-shadow:0 10px 22px -16px rgba(31,29,92,.5)}.pl-rw{display:flex;align-items:center;gap:12px;padding:11px 14px;cursor:pointer;min-width:0}.pl-ic{flex:none;width:40px;height:40px;border-radius:11px;background:var(--kp-paper,#f3f2ec);color:var(--kp-indigo);display:grid;place-items:center}.pl-ic svg{width:20px;height:20px}.pl-t{flex:1;min-width:0;display:grid}.pl-t b{font:700 14.5px var(--f-display);color:var(--kp-ink)}.pl-t small{font-size:12.5px;color:var(--gray)}',
  '.pl-ch{flex:none;font-size:12px;font-weight:700;border-radius:14px;padding:1px 11px;white-space:nowrap;border:1.5px solid var(--kp-line,#e0ded4)}.pl-ch.ok{color:#1E7B4B;border-color:#1E7B4B}.pl-ch.up{background:#FFC93C;border-color:#FFC93C;color:#14133A}.pl-ch.nw{background:#C2352E;border-color:#C2352E;color:#fff}',
  '.pl-dt{border-top:1px dashed var(--kp-line,#e0ded4);padding:10px 16px 14px;display:grid;gap:8px;font-size:13.5px}.pl-dt ul{margin:0;padding-inline-start:20px;color:var(--gray);line-height:1.9}.pl-ac{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.pl-b{display:inline-flex;gap:6px;align-items:center;border:1.5px solid var(--kp-line-2,#cfccbf);background:#fff;color:var(--kp-indigo);border-radius:10px;padding:7px 14px;font:700 13px var(--f-body);cursor:pointer;text-decoration:none}.pl-b svg{width:16px;height:16px}.pl-b.y{background:#FFC93C;border-color:#FFC93C;color:#14133A}.pl-na,.pl-ad{font-size:12.5px;color:var(--gray)}.pl-ad{color:#1E7B4B;font-weight:700}.pl-nt{font-size:12px;color:var(--gray);margin:4px 2px}',
  '@media(max-width:700px){.pl-rw{padding:11px 12px;gap:10px}.pl-ch{font-size:11.5px;padding:1px 9px}}html.kp-app .pl-b{min-width:0!important;min-height:0!important;border-radius:10px!important;padding:7px 14px!important}html.kp-app .pl-top,html.kp-app .pl-top b{color:#fff!important}html.kp-app .pl-t b{color:var(--kp-ink)!important}html.kp-app .pl-t small{color:var(--gray)!important}html.kp-app .pl-ch.nw{color:#fff!important}html.kp-app .pl-ch.up{color:#14133A!important}html.kp-app .pl-b.y{color:#14133A!important}',
  '#view-occasions{min-width:0}.oz-w2{display:flex;flex-direction:column;gap:8px;min-width:0;max-width:820px;margin:0 auto}',
  '.oz-f{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.oz-f::-webkit-scrollbar{display:none}.oz-f button{flex:none;border:1.5px solid #E6E3DA;background:#fff;border-radius:99px;padding:6px 14px;font:inherit;font-size:.82rem;white-space:nowrap;cursor:pointer;color:var(--kp-ink,#14133A)}.oz-f button.on{background:var(--kp-ink,#14133A);color:#fff;border-color:var(--kp-ink,#14133A);font-weight:700}',
  '.oz-g{font-size:.8rem;font-weight:700;color:var(--kp-muted,#6A6990);margin:8px 2px 0}.oz-n{font-size:.8rem;color:var(--kp-muted,#6A6990);margin:0 2px}.oz-e{color:var(--kp-muted,#6A6990);text-align:center;padding:24px 0}',
  '.oz-c{background:#fff;border:1.5px solid #E6E3DA;border-radius:14px;overflow:hidden;min-width:0}.oz-h{display:flex;gap:10px;align-items:center;padding:10px 12px;min-width:0}',
  '.oz-k{flex:none;width:44px;height:38px;border-radius:12px;display:grid;place-items:center;font-size:.64rem;font-weight:800;text-align:center;line-height:1.2}.oz-k.s{background:#2a2a44;color:#fff}.oz-k.j{background:#FFF1C7;color:#8A5A00}',
  '.oz-t{flex:1;min-width:0}.oz-t b{display:block;font-size:.9rem;line-height:1.5;color:var(--kp-ink,#14133A)}.oz-t small{display:block;font-size:.76rem;color:var(--kp-muted,#6A6990)}',
  '.oz-p{flex:none;border:0;border-radius:10px;padding:8px 13px;font:inherit;font-size:.8rem;font-weight:700;background:#FFC93C;color:#14133A;cursor:pointer}.oz-p.s{background:#2a2a44;color:#fff}.oz-p.d{background:#E3F3EB;color:#1E7F55}',
  '.oz-x{flex:none;width:34px;height:34px;border-radius:10px;border:1.5px solid #D9D6E8;background:none;font:inherit;font-size:1.1rem;color:var(--kp-indigo,#2E2C78);cursor:pointer;padding:0}',
  '.oz-b{border-top:1px solid #EEEBE2;background:#F8F7F2;padding:11px 14px;display:grid;grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere;gap:9px;font-size:.86rem}.oz-b p{margin:0;line-height:1.8}.oz-w{font-size:.78rem;color:var(--kp-muted,#6A6990)}',
  '.oz-bk{display:grid;gap:6px}.oz-bk div{background:#fff;border:1px solid #E6E3DA;border-radius:12px 12px 12px 3px;padding:7px 11px;font-size:.84rem;max-width:92%}.oz-bk b{display:block;font-size:.72rem;color:var(--kp-muted,#6A6990)}.oz-bk small{color:var(--kp-muted,#6A6990)}',
  '.oz-s{display:flex;gap:6px}.oz-s input{flex:1;min-width:0;border:1.5px solid #E6E3DA;background:#fff;border-radius:10px;padding:9px 11px;font:inherit;font-size:.86rem}.oz-l{justify-self:start;border:1.5px solid #D9D6E8;background:#fff;border-radius:10px;padding:7px 13px;font:inherit;font-size:.8rem;font-weight:700;color:var(--kp-indigo,#2E2C78);cursor:pointer}',
  'html.kp-app .oz-p,html.kp-app .oz-x,html.kp-app .oz-l,html.kp-app .oz-f button{min-width:0!important;min-height:0!important}html.kp-app .oz-p,html.kp-app .oz-l{border-radius:10px!important;width:auto!important}html.kp-app .oz-x{border-radius:10px!important;width:34px!important;height:34px!important}html.kp-app .oz-f button{border-radius:99px!important}html.kp-app .oz-t b{font-size:.88rem!important}html.kp-app .oz-t small{font-size:.74rem!important}',
  '.dr-c mark{background:#FFE9A6;color:inherit;border-radius:3px;padding:0 1px}',
  '.dr-empty{grid-column:1/-1;text-align:center;padding:42px 16px;border:2px dashed var(--kp-line,#e0ded4);border-radius:18px;color:var(--gray)}.dr-empty b{display:block;color:var(--kp-ink);font-size:16px;margin-bottom:4px}',
  '.dr-dept .dr-st{display:flex;gap:6px;flex-wrap:wrap}.dr-st .dr-av{width:34px;height:34px;font-size:14px;margin-inline-start:-8px;box-shadow:0 0 0 2px #fff}.dr-st{padding-inline-start:8px}',
  '.pf-edit{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) auto;gap:8px;align-items:end;margin-top:12px;padding-top:12px;border-top:1px dashed var(--kp-line,#e0ded4)}.pf-edit label{display:grid;gap:3px;font-size:11.5px;font-weight:700;color:var(--gray)}.pf-edit input{border:1.5px solid var(--kp-line-2,#cfccbf);border-radius:8px;padding:7px 9px;font:500 13px var(--f-body);min-width:0;direction:ltr}.pf-edit button{border:0;background:var(--kp-indigo);color:#fff;border-radius:8px;padding:8px 14px;font:700 12.5px var(--f-body);cursor:pointer}',
  '@media(max-width:700px){.pf-edit{grid-template-columns:1fr 1fr}.pf-edit button{grid-column:1/-1}}',
  '@media(max-width:1100px){.pf{grid-template-columns:1fr}.pf-id{position:static}.pf-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}',
  '@media(max-width:700px){.pf-info{grid-template-columns:1fr}.pf-hello{flex-direction:column;align-items:flex-start}}',
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- 1. sign-in ---------- */
  var idIn = $('empId'), pwIn = $('empPass'), lgc = $('lgCard'), form = $('lgForm');
  var err1 = $('lcErr1'), err = $('lcErr'), btn = $('lgEnter'), cur = null;
  function step(n){
    $('lgS1').hidden = n !== 1; $('lgS2').hidden = n !== 2; lgc.setAttribute('data-step', n);
    $('lgD2').classList.toggle('on', n === 2); err1.textContent = ''; err.textContent = ''; err.className = 'lc-err';
    setTimeout(function(){ (n === 1 ? idIn : pwIn).focus(); }, 30);
  }
  function bad(i){ i.classList.add('bad'); setTimeout(function(){ i.classList.remove('bad'); }, 1200); }
  function next(){
    var q = idIn.value.trim(); err1.textContent = ''; err1.className = 'lc-err';
    if (!q){ err1.textContent = 'اكتب رقمك الوظيفي أو بريدك الرسمي أو جوالك.'; bad(idIn); idIn.focus(); return; }
    var u = K.findStaff(q);
    if (!u){ err1.textContent = 'لم نجد حساباً بهذا المعرّف. تأكد منه أو راجع الموارد البشرية.'; bad(idIn); return; }
    cur = u; $('lgAv').textContent = u.name.charAt(0); $('lgNm').textContent = u.name; $('lgDp').textContent = u.dept || u.title || '';
    pwIn.value = ''; step(2);
  }
  function forgot(){
    var q = idIn.value.trim();
    if (!q){ step(1); err1.textContent = 'اكتب رقمك الوظيفي أولاً ثم اضغط «نسيت كلمة المرور».'; bad(idIn); return; }
    var box = $('lgS2').hidden ? err1 : err; box.className = 'lc-err ok';
    box.textContent = 'إذا كان الحساب مسجلاً فسيصلك رابط الاستعادة على بريدك الرسمي. للمساعدة راجع الموارد البشرية.';
    try { K.log('طلب استعادة كلمة المرور: ' + (cur ? cur.id : q)); } catch(x){}
  }
  if (idIn && pwIn && btn){
    idIn.value = ''; pwIn.value = '';
    form.addEventListener('submit', function(e){ e.preventDefault(); if ($('lgS2').hidden) next(); else window.doLogin(); });
    form.addEventListener('click', function(e){
      var t = e.target.closest('button'); if (!t) return;
      if (t.dataset.lg === 'forgot') forgot();
      else if (t.dataset.lg === 'back'){ step(1); idIn.select(); }
      else if (t.dataset.fill){ idIn.value = DEMO[t.dataset.fill] || ''; next(); if (cur){ pwIn.value = '12345678'; } }
      else if (t.id === 'lgEye'){ var show = pwIn.type === 'password'; pwIn.type = show ? 'text' : 'password'; t.setAttribute('aria-pressed', show); t.setAttribute('aria-label', show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'); pwIn.focus(); }
    });
    setTimeout(function(){ if (!K.staffUser() && !$('loginPage').style.display) idIn.focus(); }, 200);
  }
  function enter(u, quiet){
    try { currentUser = {name:u.name, role:u.title || K.role(u.role).name, id:u.id, avatar:u.name.charAt(0), empRole:u.role}; } catch(e){}
    $('loginPage').style.display = 'none'; $('portal').classList.add('show');
    try { updateUserUI(); renderRequests('all'); } catch(e){}
    gate(u); paintAll();
    if (!quiet) toast('مرحباً ' + u.name.split(' ')[0] + (u.prev ? ' — آخر دخول ' + u.prev.replace('T', ' ').slice(0, 16) : ''));
  }
  window.doLogin = function(){
    var pass = pwIn.value; err.textContent = ''; err.className = 'lc-err';
    if (!cur){ step(1); return; }
    if (!pass){ err.textContent = 'اكتب كلمة المرور.'; bad(pwIn); pwIn.focus(); return; }
    var old = btn.innerHTML; btn.innerHTML = '<div class="spinner"></div> جاري التحقق...'; btn.disabled = true;
    setTimeout(function(){
      btn.innerHTML = old; btn.disabled = false;
      var r = K.staffLogin(cur.id, pass);
      if (r.error){ err.textContent = r.error; bad(pwIn); pwIn.select(); return; }
      try { sessionStorage.setItem('kptc.staff.keep', $('lcKeep').checked ? '1' : '0'); } catch(e){}
      pwIn.value = ''; pwIn.type = 'password'; cur = null; idIn.value = ''; step(1); enter(r.user);
    }, 600);
  };
  var lo = window.doLogout; window.doLogout = function(){ K.staffLogout(); return lo.apply(this, arguments); };
  // idle sign-out after 15 minutes
  var idle = Date.now(); ['click', 'keydown', 'pointermove', 'scroll'].forEach(function(ev){ document.addEventListener(ev, function(){ idle = Date.now(); }, {passive:true, capture:true}); });
  setInterval(function(){ if (K.staffUser() && Date.now() - idle > 15 * 60000){ window.doLogout(); toast('انتهت الجلسة لعدم النشاط. سجّل الدخول من جديد.'); } }, 30000);
  window.addEventListener('pagehide', function(){ try { if (sessionStorage.getItem('kptc.staff.keep') === '0') K.staffLogout(); } catch(e){} });

  /* ---------- 2. what this account may see ---------- */
  var NEED = {leave:'portal.leave', supplies:'portal.supplies', invoice:'portal.invoice', payslip:'portal.payslip', benefits:'portal.benefits', news:'portal.news', directory:'portal.directory', policies:'portal.policies', occasions:'portal.occasions'};
  function viewOf(it){ var m = (it.getAttribute('onclick') || '').match(/goTo\('([a-z]+)'/); return m ? m[1] : ''; }
  var nav = document.querySelector('.sb-nav');
  if (nav){
    var after = [].filter.call(nav.querySelectorAll('.sb-item'), function(i){ return viewOf(i) === 'directory'; })[0];
    var occ = el('div', 'sb-item', '<span class="si-icon">💬</span> واجب الزملاء <span class="sb-badge" id="ocBadge" style="display:none"></span>'); occ.setAttribute('onclick', "goTo('occasions',this)");
    if (after) after.parentNode.insertBefore(occ, after.nextSibling);
    var adm = el('a', 'sb-item', '<span class="si-icon">📊</span> مركز الإدارة'); adm.id = 'sbAdmin'; adm.href = 'KPTC_SiteAdmin.html'; adm.style.textDecoration = 'none';   // a real link, so the site's own navigation carries it (inside the gateway or alone)
    var prof = [].filter.call(nav.querySelectorAll('.sb-item'), function(i){ return viewOf(i) === 'settings'; })[0]; if (prof) prof.parentNode.insertBefore(adm, prof.nextSibling);
    var v = el('div', 'page-view'); v.id = 'view-occasions'; var anchor = $('view-news-content'); if (anchor) anchor.parentNode.insertBefore(v, anchor);
    try { pageNames.occasions = 'واجب الزملاء'; } catch(e){}
  }
  var tb = document.querySelector('.topbar');
  if (tb && !tb.querySelector('.tb-out')){ var out = el('button', 'tb-out', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/></svg><span>تسجيل الخروج</span>'); out.type = 'button'; out.setAttribute('onclick', 'doLogout()'); tb.appendChild(out); }
  function gate(u){
    document.querySelectorAll('.sb-nav .sb-item').forEach(function(it){ var n = NEED[viewOf(it)]; it.classList.toggle('pt-off', !!n && !K.can(n, u)); });
    var a = $('sbAdmin'); if (a) a.classList.toggle('pt-off', !K.can('studio.access', u));
    var r = $('sbRole'); if (r && !r.parentNode.querySelector('.pt-role')) r.parentNode.appendChild(el('span', 'pt-role')); var rb = document.querySelector('.sb-user .pt-role'); if (rb) rb.textContent = K.role(u.role).name;
    document.querySelectorAll('.ph-badge').forEach(function(b, i){ if (i === 0) b.textContent = u.id; });
    avatars(u);
  }
  var tsi = document.querySelector('.tb-search input');
  if (tsi && !tsi.getAttribute('data-dir')){ tsi.setAttribute('data-dir', '1'); tsi.placeholder = 'ابحث عن موظف أو إدارة…'; tsi.addEventListener('keydown', function(e){ if (e.key !== 'Enter') return; e.preventDefault(); var q = tsi.value.trim(); if (!q) return; DR.q = q; DR.dept = ''; DR.v = 'people'; goTo('directory'); var di2 = $('drQ'); if (di2){ di2.value = q; $('drX').hidden = false; } dirList(); tsi.value = ''; }); }
  var gt = window.goTo; window.goTo = function(page){ var u = K.staffUser(), n = NEED[page]; if (u && n && !K.can(n, u)){ toast('هذه الصفحة ليست ضمن صلاحيات حسابك'); return; } var r = gt.apply(this, arguments); paintAll(); return r; };

  /* ---------- 3. my account card (profile) ---------- */
  /* the employee's picture: sidebar, top bar and profile; the profile avatar and a button change it */
  function avatars(u){
    var html = K.avatar('staff', u.id, 'kp-av-f');
    ['sbAvatar', 'tbAvatar'].forEach(function(id){ var e = $(id); if (!e) return; e.innerHTML = html; e.style.overflow = 'hidden'; e.style.padding = '0'; e.style.display = 'grid'; e.style.placeItems = 'center'; });
  }
  /* ---------- 2b. my personal page: a digital staff ID ---------- */
  var IC = {
    co: '<path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    doc: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16 9.6"/>'
  };
  function svg(k){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg>'; }
  var sidLoad = 0;
  function sidReady(cb){
    if (window.KPStaffID && window.qrcode) return cb();
    if (sidLoad) return setTimeout(function(){ sidReady(cb); }, 150);
    sidLoad = 1; var n = 2, ok = function(){ if (!--n){ sidLoad = 0; cb(); } };
    if (window.qrcode) ok(); else { var q = document.createElement('script'); q.src = '../assets/qrcode.min.js'; q.onload = ok; q.onerror = ok; document.head.appendChild(q); }
    if (window.KPStaffID) ok(); else { var t = document.createElement('script'); t.src = '../assets/staffid.js'; t.onload = ok; t.onerror = ok; document.head.appendChild(t); }
  }
  function since(j){
    if (!j) return {t: '—', y: 0, m: 0};
    var a = new Date(j), n = new Date(), m = (n.getFullYear() - a.getFullYear()) * 12 + n.getMonth() - a.getMonth(), y = Math.floor(m / 12), r = m % 12;
    return {t: y ? y + (r ? ' سنة و ' + r + ' شهر' : ' سنة') : (r ? r + ' شهر' : 'أقل من شهر'), y: y, m: m};
  }
  function idOf(u){ return {name: u.name, title: u.title || K.role(u.role).name, dept: u.dept, id: u.id, joined: u.joined, photo: K.avatar('staff', u.id), email: u.email, phone: u.phone}; }
  function verifyUrl(u){ return window.KPStaffID.url(u, new URL('staffid.html', location.href).href.split('#')[0]); }
  function profile(u){
    var view = $('view-profile'); if (!view) return;
    sidReady(function(){ paintProfile(u, view); });
  }
  var PFI = {id:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M14 10h4M14 14h4M6 16c.6-1.5 3.4-1.5 4 0"/>', job:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', ph:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>', lk:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'};
  function pfi(k){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + PFI[k] + '</svg>'; }
  function pfChk(u){ return [['email', !!u.email], ['job', !!(u.title && u.dept)], ['phone', !!u.phone], ['loc', !!u.loc], ['pw', !!u.pwChanged]]; }
  function pfTop(u, sn){
    var c = pfChk(u), done = c.filter(function(x){ return x[1]; }).length, pct = Math.round(done / c.length * 100), h = new Date().getHours(), t = '';
    if (!u.phone) t += '<div class="pf-td"><span>أضف رقم هاتفك ليتصل بك زملاؤك</span><button type="button" class="pf-tb" data-pr="ph">أضف</button></div>';
    if (!u.loc) t += '<div class="pf-td"><span>أضف موقع مكتبك (الطابق أو المكتب)</span><button type="button" class="pf-tb" data-pr="ph">أضف</button></div>';
    if (!u.pwChanged) t += '<div class="pf-td"><span>لم تغيّر كلمة المرور منذ أول دخول</span><button type="button" class="pf-tb o" data-pr="pw">غيّرها</button></div>';
    var rows = [['id', 'هويتي الرقمية', 'الهوية والمحفظة وصورتها', 'pf-rid'], ['job', 'بياناتي الوظيفية', 'الإدارة والمسمى وتاريخ المباشرة', ''], ['ph', 'بيانات التواصل', u.phone ? u.phone : 'الهاتف غير مسجّل', ''], ['lk', 'حسابي وكلمة المرور', u.prev ? 'آخر دخول: ' + K.date(u.prev.slice(0, 10)) : 'آخر دخول: هذه أول جلسة', '']];
    var map = {id: 'id', job: 'job', ph: 'ph', lk: 'pw'};
    return '<div class="pf-hello"><div class="pf-ring" style="--p:' + pct + '"><span class="num">' + pct + '%</span></div><div><h3>' + (h < 12 ? 'صباح الخير' : 'مساء الخير') + '، ' + E(u.name.split(' ')[0]) + '</h3><p>' + (pct === 100 ? 'ملفك مكتمل.' : 'اكتمال ملفك ' + pct + '%. أكمل ما ينقص ليسهل على زملائك الوصول إليك.') + '</p></div></div>' + t +
      '<div class="pf-rows">' + rows.map(function(r){ return '<button type="button" class="pf-row ' + r[3] + '" data-pr="' + map[r[0]] + '"><span class="pf-ri">' + pfi(r[0]) + '</span><span class="pf-rt"><b>' + r[1] + '</b><small class="num">' + E(r[2]) + '</small></span><svg class="pf-rc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>'; }).join('') + '</div>';
  }
  function pfBody(k, u){
    var kv = function(a, b, n){ return '<div class="pt-kv"><span>' + a + '</span><strong' + (n ? ' class="num"' : '') + '>' + b + '</strong></div>'; };
    if (k === 'job') return '<div class="pf-m">' + kv('الاسم الكامل', E(u.name)) + kv('المسمى الوظيفي', E(u.title || '—')) + kv('الإدارة', E(u.dept)) + kv('الرقم الوظيفي', E(u.id), 1) + kv('الدور في النظام', E(K.role(u.role).name)) + kv('تاريخ المباشرة', E(K.date(u.joined)), 1) + '</div>';
    if (k === 'ph') return '<div class="pf-m">' + kv('البريد الرسمي', E(u.email || '—')) + kv('الخط الساخن', '1880001', 1) + kv('المقر', 'المرقاب — المقر الرئيسي') + kv('حالة الحساب', u.status === 'active' ? 'فعّال' : 'موقوف') + '<form class="pf-edit" id="pfEd"><label>الهاتف<input name="p" inputmode="numeric" maxlength="8" value="' + E(u.phone || '') + '" placeholder="8 أرقام"></label><label>الداخلي<input name="x" inputmode="numeric" maxlength="6" value="' + E(u.ext || '') + '"></label><label>الموقع<input name="l" style="direction:rtl" value="' + E(u.loc || '') + '" placeholder="الطابق / المكتب"></label><button type="submit">حفظ بياناتي</button></form></div>';
    if (k === 'pw'){ var labels = {}; K.PERMS.forEach(function(g){ g[1].forEach(function(q){ labels[q[0]] = q[1]; }); });
      return '<div class="pf-m">' + kv('الرقم الوظيفي', E(u.id), 1) + kv('آخر دخول سابق', u.prev ? E(u.prev.replace('T', ' ').slice(0, 16)) : 'هذه أول جلسة', 1) + '<form class="pt-form" id="ptPw"><label>كلمة المرور الحالية<input type="password" name="o" autocomplete="current-password"></label><label>كلمة مرور جديدة (8 أحرف على الأقل)<input type="password" name="n" autocomplete="new-password"></label><button class="pt-btn k" type="submit">تغيير كلمة المرور</button></form><details class="pf-pm"><summary>ما يتيحه حسابك (' + K.permsOf(u).length + ')</summary><div class="pt-chips">' + K.permsOf(u).map(function(q){ return '<span>' + E(labels[q] || q) + '</span>'; }).join('') + '</div></details></div>'; }
    return '';
  }
  document.addEventListener('click', function(e){ var b = e.target.closest('[data-pr]'); if (!b) return; var u = K.staffUser(); if (!u) return; var k = b.getAttribute('data-pr'), host = $('ptProf');
    if (k === 'id'){ if (host) host.classList.toggle('idopen'); var c = host && host.querySelector('.pf-id'); if (c && host.classList.contains('idopen')) c.scrollIntoView({block: 'nearest'}); return; }
    showModal({job: 'بياناتي الوظيفية', ph: 'بيانات التواصل', pw: 'حسابي وكلمة المرور'}[k], pfBody(k, u)); });
  document.addEventListener('submit', function(e){ var f = e.target, me = K.staffUser(); if (!me) return;
    if (f.id === 'pfEd'){ e.preventDefault(); var ph = K.latin(f.p.value).replace(/\D/g, ''), ex = K.latin(f.x.value).replace(/\D/g, ''); if (ph && ph.length !== 8) return toast('الهاتف 8 أرقام'); me.phone = ph; me.ext = ex; me.loc = f.l.value.trim().slice(0, 60); K.log('تحديث بيانات تواصل ' + me.name); K.save(); closeModal(); toast('حُفظت بيانات تواصلك وتظهر في الدليل'); }
    else if (f.id === 'ptPw'){ e.preventDefault(); if (f.o.value !== me.pass) return toast('كلمة المرور الحالية غير صحيحة'); if (f.n.value.length < 8) return toast('كلمة المرور الجديدة 8 أحرف على الأقل'); me.pass = f.n.value; me.pwChanged = true; K.log('تغيير كلمة مرور ' + me.name); K.save(); closeModal(); toast('تغيّرت كلمة المرور'); } });
  function paintProfile(u, view){
    var d = K.db(), host = $('ptProf');
    if (!host){ host = el('div', 'pf'); host.id = 'ptProf'; view.insertBefore(host, view.firstChild); }
    var sn = since(u.joined), reqs = (d.requests || []).filter(function(r){ return r.staff === u.id; }), open = reqs.filter(function(r){ return !/معتمد|مرفوض|مكتمل|ملغ|منفّذ/.test(r.status || ''); }).length, unread = (d.circulars || []).filter(function(c){ return !(c.seenBy || {})[u.id]; }).length;
    var role = K.role(u.role).name, can = K.canPhoto(), url = verifyUrl(u), back = host.querySelector('.sid-card.back') ? true : false, h = new Date().getHours();
    var o = idOf(u); o.url = url; o.qr = KPStaffID.qr(url); o.back = back;
    var sig = JSON.stringify([u.pwChanged ? 1 : 0, u.prev, u.email, u.name, u.title, u.dept, u.phone, u.ext, u.loc, u.photo ? 1 : 0, u.status, sn.t, reqs.length, open, unread, can, back]);
    if (host.getAttribute('data-sig') === sig) return; host.setAttribute('data-sig', sig);
    host.innerHTML = '<div class="pf-id">' + KPStaffID.card(o) + '<div class="pf-act"><button type="button" data-pf="flip">اقلب الهوية</button><button type="button" class="y" data-pf="wallet">أضفها إلى المحفظة</button><button type="button" data-pf="png">احفظها كصورة</button><button type="button" data-pf="link">انسخ رابط التحقق</button></div>' +
      (can ? '' : '<div class="pf-lock">' + svg('lock') + '<span>' + (u.photo ? 'صورة الهوية تُحدَّث عبر الموارد البشرية' : 'صورتك تُضاف عبر الموارد البشرية') + '</span></div>') + '</div>' +
      '<div class="pf-side">' + pfTop(u, sn) +
      '<div class="pf-tiles"><div class="pf-tile"><i>' + svg('cal') + '</i><b class="num">' + (sn.y || sn.m || 0) + '</b><span>' + (sn.y ? 'سنوات في الخدمة' : 'أشهر في الخدمة') + '</span></div><div class="pf-tile"><i>' + svg('doc') + '</i><b class="num">' + reqs.length + '</b><span>طلباتي المرسلة</span></div><div class="pf-tile"><i>' + svg('ok') + '</i><b class="num">' + open + '</b><span>طلبات قيد الاعتماد</span></div><div class="pf-tile"><i>' + svg('bell') + '</i><b class="num">' + unread + '</b><span>تعاميم لم تقرأها</span></div></div></div>';
    if (!host.getAttribute('data-b')){ host.setAttribute('data-b', '1'); host.addEventListener('submit', function(e){ if (e.target.id !== 'pfEd') return; e.preventDefault(); var me = K.staffUser(), f = e.target, ph = K.latin(f.p.value).replace(/\D/g, ''), ex = K.latin(f.x.value).replace(/\D/g, ''); if (ph && ph.length !== 8) return toast('الهاتف 8 أرقام'); me.phone = ph; me.ext = ex; me.loc = f.l.value.trim().slice(0, 60); K.log('تحديث بيانات تواصل ' + me.name); K.save(); toast('حُفظت بيانات تواصلك وتظهر في الدليل'); });
      host.addEventListener('click', function(e){
      var b = e.target.closest('[data-pf]'), me = K.staffUser(); if (b && me){ var a = b.getAttribute('data-pf');
        if (a === 'flip'){ var c = KPStaffID.flip(host); if (c) setTimeout(function(){ host.setAttribute('data-sig', ''); }, 260); }
        else if (a === 'png'){ var oo = idOf(me); oo.url = verifyUrl(me); oo.photoUrl = me.photo || ''; KPStaffID.png(oo, function(data){ var l = document.createElement('a'); l.download = 'KPTC-ID-' + me.id + '.png'; l.href = data; document.body.appendChild(l); l.click(); l.remove(); toast('حُفظت الهوية كصورة'); }); }
        else if (a === 'wallet'){ var go = function(){ var oo = idOf(me), sn = since(me.joined); KPWallet.open({kind: 'staff', url: verifyUrl(me), id: me.id, name: me.name, title: oo.title, dept: me.dept, since: K.date(me.joined), photoUrl: me.photo || '', png: function(){ var o2 = idOf(me); o2.url = verifyUrl(me); o2.photoUrl = me.photo || ''; KPStaffID.png(o2, function(data){ var l = document.createElement('a'); l.download = 'KPTC-ID-' + me.id + '.png'; l.href = data; document.body.appendChild(l); l.click(); l.remove(); toast('حُفظت الهوية كصورة'); }); }}); }; if (window.KPWallet) go(); else { var ws = document.createElement('script'); ws.src = '../assets/wallet.js'; ws.onload = go; document.head.appendChild(ws); } }
        else if (a === 'link'){ try { navigator.clipboard.writeText(verifyUrl(me)); toast('نُسخ رابط التحقق'); } catch(x){ toast('تعذّر النسخ'); } }
        return; }
      var c2 = e.target.closest('[data-cp]'); if (c2 && c2.getAttribute('data-cp')){ try { navigator.clipboard.writeText(c2.getAttribute('data-cp')); toast('نُسخ'); } catch(x){} } }); }
  }
  /* ---------- 2c. staff directory: a real search over the staff register ---------- */
  var DR = {q: '', dept: '', v: 'people', open: ''};
  function nz(x){ return K.latin(String(x == null ? '' : x)).toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim(); }
  function mark(txt, toks){ var h = E(txt || ''); toks.forEach(function(t){ if (t.length < 2) return; try { h = h.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); } catch(x){} }); return h; }
  var DI = {mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', ph: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>', ext: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h2"/>', pin: '<path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'};
  function di(k){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + DI[k] + '</svg>'; }
  function people(){ var d = K.db(); var me0 = K.staffUser(); return Object.keys(d.staff).map(function(k){ var u = d.staff[k]; if ((u.hidePhone || u.hideExt) && !(me0 && me0.id === u.id)){ u = Object.assign({}, u); if (u.hidePhone) u.phone = ''; if (u.hideExt) u.ext = ''; } return u; }).filter(function(u){ return u.status === 'active'; }).sort(function(a, b){ return a.name.localeCompare(b.name, 'ar'); }); }
  function hay(u){ return nz([u.name, u.title, u.dept, u.id, u.email, u.phone, u.ext, u.loc, K.role(u.role).name].join(' ')); }
  var FV = {};
  function favGet(){ var me = K.staffUser(); if (!me) return []; var k = 'kp.dr.fav.' + me.id, v = null; try { v = JSON.parse(localStorage.getItem(k)); } catch(x){}
    if (!Array.isArray(v)){ var hd = people().filter(function(x){ return x.dept === me.dept && x.role === 'sup' && x.id !== me.id; })[0]; v = hd ? [hd.id] : []; try { localStorage.setItem(k, JSON.stringify(v)); } catch(x){} } return v; }
  function favSet(v){ var me = K.staffUser(); if (!me) return; try { localStorage.setItem('kp.dr.fav.' + me.id, JSON.stringify(v)); } catch(x){} }
  function favBox(all){ var ids = favGet(), L = ids.map(function(id){ return all.filter(function(x){ return x.id === id; })[0]; }).filter(Boolean);
    return '<div class="dr-fh"><b>المفضلة</b><span>' + L.length + '</span></div>' + (L.length ? '<div class="dr-fv">' + L.map(function(u){ var h = u.phone ? 'tel:' + u.phone : u.email ? 'mailto:' + u.email : ''; return '<div class="dr-fc"><div class="dr-av">' + K.avatar('staff', u.id) + '</div><b>' + E(u.name.split(' ').slice(0, 2).join(' ')) + '</b><small>' + E(u.title || K.role(u.role).name) + '</small>' + (h ? '<a class="dr-ib k" href="' + E(h) + '" aria-label="' + (u.phone ? 'اتصال' : 'مراسلة') + '">' + di(u.phone ? 'ph' : 'mail') + '</a>' : '') + '</div>'; }).join('') + '</div>' : '<p class="dr-fe">اضغط النجمة بجانب أي زميل ليظهر هنا، فتصل إليه بضغطة واحدة.</p>'); }
  function row(u, toks, me, fav){
    var op = DR.open === u.id;
    var det = op ? '<div class="dr-dt"><div class="dr-kv"><span>الإدارة</span><b>' + mark(u.dept, toks) + '</b></div>' + (u.email ? '<div class="dr-kv"><span>البريد</span><b dir="ltr">' + mark(u.email, toks) + '</b><button type="button" class="dr-cp" data-cp="' + E(u.email) + '">نسخ</button></div>' : '') + (u.phone ? '<div class="dr-kv"><span>الهاتف</span><b dir="ltr">' + mark(u.phone, toks) + '</b><button type="button" class="dr-cp" data-cp="' + E(u.phone) + '">نسخ</button></div>' : '') + (u.ext ? '<div class="dr-kv"><span>داخلي</span><b dir="ltr">' + mark(u.ext, toks) + '</b></div>' : '') + (u.loc ? '<div class="dr-kv"><span>الموقع</span><b>' + mark(u.loc, toks) + '</b></div>' : '') + (!u.phone && !u.email ? '<p class="dr-fe">لم تُسجَّل وسائل تواصل لهذا الموظف.</p>' : '') + '</div>' : '';
    return '<div class="dr-r' + (op ? ' op' : '') + '"><div class="dr-rw" data-row="' + E(u.id) + '" role="button" tabindex="0" aria-expanded="' + op + '"><div class="dr-av">' + K.avatar('staff', u.id) + '</div><div class="dr-rt"><b><span class="dr-nm">' + mark(u.name, toks) + '</span>' + (me ? '<span class="dr-me">أنت</span>' : '') + '<button type="button" class="dr-sb dr-st' + (fav ? ' on' : '') + '" data-star="' + E(u.id) + '" aria-pressed="' + !!fav + '" aria-label="' + (fav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة') + '"><svg viewBox="0 0 24 24" fill="' + (fav ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg></button></b><small>' + mark(u.title || K.role(u.role).name, toks) + ' · ' + mark(u.dept, toks) + '</small></div>' +
      (u.ext && !u.phone ? '<span class="dr-ex">داخلي ' + E(u.ext) + '</span>' : '') + (u.phone ? '<a class="dr-ib" href="tel:' + E(u.phone) + '" aria-label="اتصال">' + di('ph') + '</a>' : '') + (u.email ? '<a class="dr-ib" href="mailto:' + E(u.email) + '" aria-label="مراسلة">' + di('mail') + '</a>' : '') + '</div>' + det + '</div>';
  }
  function card(u, toks, me){
    var ct = '<li>' + di('mail') + (u.email ? '<span>' + mark(u.email, toks) + '</span><button type="button" data-cp="' + E(u.email) + '">نسخ</button>' : '<span class="no">لا بريد مسجّل</span>') + '</li>' +
      '<li>' + di('ph') + (u.phone ? '<span>' + mark(u.phone, toks) + '</span><button type="button" data-cp="' + E(u.phone) + '">نسخ</button>' : '<span class="no">لا هاتف مسجّل</span>') + '</li>' +
      (u.ext ? '<li>' + di('ext') + '<span>داخلي ' + mark(u.ext, toks) + '</span></li>' : '') + (u.loc ? '<li>' + di('pin') + '<span style="direction:rtl">' + mark(u.loc, toks) + '</span></li>' : '');
    return '<article class="dr-c"><div class="dr-h"><div class="dr-av">' + K.avatar('staff', u.id) + '</div><div style="min-width:0"><h4>' + mark(u.name, toks) + (me ? '<span class="dr-me">أنت</span>' : '') + '</h4><p>' + mark(u.title || K.role(u.role).name, toks) + '</p><span class="dr-d">' + mark(u.dept, toks) + '</span></div></div><ul class="dr-ct">' + ct + '</ul>' +
      '<div class="dr-ac">' + (u.email ? '<a class="p" href="mailto:' + E(u.email) + '">مراسلة</a>' : '') + (u.phone ? '<a href="tel:' + E(u.phone) + '">اتصال</a>' : '') + '</div></article>';
  }
  function deptCard(n, list, info){
    var head = list.filter(function(u){ return u.role === 'sup'; })[0], inf = info[n] || {};
    return '<article class="dr-c dr-dept"><div class="dr-h"><div class="dr-av" style="border-radius:14px;background:var(--kp-ink);color:var(--kp-sign,#FFC93C)">' + E(n.charAt(0)) + '</div><div style="min-width:0"><h4>' + E(n) + '</h4><p>' + list.length + ' موظف' + (head ? ' · ' + E(head.name) : '') + '</p></div></div>' +
      '<ul class="dr-ct"><li>' + di('ph') + (inf.p ? '<span>' + E(inf.p) + '</span><button type="button" data-cp="' + E(inf.p) + '">نسخ</button>' : '<span class="no">لم تُسجَّل أرقام الإدارة</span>') + '</li><li>' + di('mail') + (inf.e ? '<span>' + E(inf.e) + '</span><button type="button" data-cp="' + E(inf.e) + '">نسخ</button>' : '<span class="no">لم يُسجَّل بريد الإدارة</span>') + '</li></ul>' +
      '<div class="dr-st">' + list.slice(0, 6).map(function(u){ return '<div class="dr-av" title="' + E(u.name) + '">' + K.avatar('staff', u.id) + '</div>'; }).join('') + '</div>' +
      '<div class="dr-ac"><a class="p" href="#" data-dd="' + E(n) + '">عرض موظفي الإدارة</a>' + (inf.e ? '<a href="mailto:' + E(inf.e) + '">مراسلة الإدارة</a>' : '') + '</div></article>';
  }
  function directory(u){
    var view = $('view-directory'); if (!view) return; var host = $('ptDir');
    if (!host){
      view.innerHTML = ''; host = el('div', 'dr'); host.id = 'ptDir';
      host.innerHTML = '<div class="dr-top"><div class="dr-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg><input id="drQ" type="search" autocomplete="off" placeholder="ابحث بالاسم أو الإدارة أو المسمى أو الهاتف أو البريد أو الرقم الوظيفي…" aria-label="بحث في دليل الموظفين"><button type="button" class="dr-x" id="drX" hidden aria-label="مسح">×</button></div><div class="dr-seg"><button type="button" data-v="people" class="on">الموظفون</button><button type="button" data-v="depts">الإدارات</button></div></div><div id="drFav"></div><div class="dr-chips" id="drCh"></div><div class="dr-meta" id="drMeta"></div><div class="dr-grid" id="drGrid"></div>';
      view.appendChild(host);
      $('drQ').addEventListener('input', function(){ DR.q = this.value; $('drX').hidden = !this.value; dirList(); });
      $('drX').addEventListener('click', function(){ DR.q = ''; $('drQ').value = ''; this.hidden = true; dirList(); $('drQ').focus(); });
      host.addEventListener('click', function(e){
        var sg = e.target.closest('.dr-seg [data-v]'); if (sg){ DR.v = sg.getAttribute('data-v'); [].forEach.call(host.querySelectorAll('.dr-seg button'), function(b){ b.classList.toggle('on', b === sg); }); dirList(); return; }
        var ch = e.target.closest('[data-dp]'); if (ch){ DR.dept = ch.getAttribute('data-dp'); dirList(); return; }
        var dd = e.target.closest('[data-dd]'); if (dd){ e.preventDefault(); DR.v = 'people'; DR.dept = dd.getAttribute('data-dd'); [].forEach.call(host.querySelectorAll('.dr-seg button'), function(b){ b.classList.toggle('on', b.getAttribute('data-v') === 'people'); }); dirList(); return; }
        var sr = e.target.closest('[data-star]'); if (sr){ var sid = sr.getAttribute('data-star'), fl = favGet(), ix = fl.indexOf(sid); if (ix > -1) fl.splice(ix, 1); else fl.push(sid); favSet(fl); dirList(); return; }
        if (e.target.closest('a.dr-ib')) return;
        var rw = e.target.closest('[data-row]'); if (rw && !e.target.closest('[data-cp]')){ var rid = rw.getAttribute('data-row'); DR.open = DR.open === rid ? '' : rid; dirList(); return; }
        var cp = e.target.closest('[data-cp]'); if (cp){ try { navigator.clipboard.writeText(cp.getAttribute('data-cp')); toast('نُسخ'); } catch(x){} }
      });
      document.addEventListener('keydown', function(e){ if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.dr-rw')){ e.preventDefault(); e.target.click(); } });
      document.addEventListener('keydown', function(e){ if (e.key === '/' && $('view-directory').classList.contains('active') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){ e.preventDefault(); $('drQ').focus(); } });
    }
    dirList();
  }
  function dirList(){
    var host = $('ptDir'); if (!host) return; var me = K.staffUser(), all = people(), toks = nz(DR.q).split(' ').filter(Boolean), d = K.db(), info = d.deptInfo || {};
    var depts = K.DEPTS.filter(function(n){ return all.some(function(x){ return x.dept === n; }); });
    all.forEach(function(x){ if (depts.indexOf(x.dept) < 0) depts.push(x.dept); });
    var base = all.filter(function(x){ var h = hay(x); return toks.every(function(t){ return h.indexOf(t) > -1; }); });
    $('drCh').innerHTML = DR.v === 'people' ? '<button type="button" data-dp="" class="' + (DR.dept ? '' : 'on') + '">كل الإدارات<em class="num">' + base.length + '</em></button>' + depts.map(function(n){ var c = base.filter(function(x){ return x.dept === n; }).length; return c || DR.dept === n ? '<button type="button" data-dp="' + E(n) + '" class="' + (DR.dept === n ? 'on' : '') + '">' + E(n) + '<em class="num">' + c + '</em></button>' : ''; }).join('') : '';
    var list = base.filter(function(x){ return !DR.dept || x.dept === DR.dept; });
    if (DR.v === 'depts'){
      var ds = depts.filter(function(n){ var l = all.filter(function(x){ return x.dept === n; }), h = nz(n + ' ' + ((info[n] || {}).p || '') + ' ' + ((info[n] || {}).e || '')); return !toks.length || toks.every(function(t){ return h.indexOf(t) > -1; }) || l.some(function(x){ var hh = hay(x); return toks.every(function(t){ return hh.indexOf(t) > -1; }); }); });
      $('drFav').innerHTML = ''; $('drGrid').className = 'dr-grid'; $('drMeta').textContent = ds.length + ' إدارة'; $('drGrid').innerHTML = ds.length ? ds.map(function(n){ return deptCard(n, all.filter(function(x){ return x.dept === n; }), info); }).join('') : '<div class="dr-empty"><b>لا إدارة مطابقة</b>جرّب كلمة أخرى.</div>';
      return;
    }
    $('drMeta').textContent = list.length + (list.length === 1 ? ' نتيجة' : ' نتيجة') + (DR.q ? ' لـ «' + DR.q.trim() + '»' : ' من ' + all.length + ' موظف');
    var fv = favGet(); $('drFav').innerHTML = (!DR.q && !DR.dept) ? favBox(all) : ''; $('drGrid').className = 'dr-grid dr-list'; $('drGrid').innerHTML = list.length ? list.map(function(x){ return row(x, toks, me && me.id === x.id, fv.indexOf(x.id) > -1); }).join('') : '<div class="dr-empty"><b>لا نتائج</b>جرّب اسماً آخر أو جزءاً من الإدارة أو الهاتف. ويمكنك البحث بالرقم الوظيفي.</div>';
  }
  function account(u){
    var host = document.querySelector('#view-profile .profile-grid'); if (!host) return; var c = $('ptAcc'); if (!c){ c = el('div', 'fcard'); c.id = 'ptAcc'; c.style.gridColumn = '1/-1'; host.appendChild(c); }
    var labels = {}; K.PERMS.forEach(function(g){ g[1].forEach(function(p){ labels[p[0]] = p[1]; }); });
    c.innerHTML = '<div class="fcard-head">🔐 حسابي وصلاحياتي</div><div class="fcard-body" style="display:grid;gap:12px"><div class="pt-kv"><span>الرقم الوظيفي</span><strong>' + E(u.id) + '</strong></div><div class="pt-kv"><span>الدور</span><strong>' + E(K.role(u.role).name) + '</strong></div><div class="pt-kv"><span>الإدارة</span><strong>' + E(u.dept) + '</strong></div><div class="pt-kv"><span>آخر دخول سابق</span><strong>' + (u.prev ? E(u.prev.replace('T', ' ').slice(0, 16)) : 'هذه أول جلسة') + '</strong></div>' +
      '<div><div style="font-size:.78rem;font-weight:700;margin-bottom:6px">ما يتيحه حسابك (' + K.permsOf(u).length + ')</div><div class="pt-chips">' + K.permsOf(u).map(function(p){ return '<span>' + E(labels[p] || p) + '</span>'; }).join('') + '</div></div>' +
      '<form class="pt-form" id="ptPw" style="grid-template-columns:1fr 1fr auto;align-items:end"><label>كلمة المرور الحالية<input type="password" name="o" autocomplete="current-password"></label><label>كلمة مرور جديدة (8 أحرف على الأقل)<input type="password" name="n" autocomplete="new-password"></label><button class="pt-btn k" type="submit">تغيير كلمة المرور</button></form></div>';
    $('ptPw').onsubmit = function(e){ e.preventDefault(); var f = e.target; if (f.o.value !== u.pass) return toast('كلمة المرور الحالية غير صحيحة'); if (f.n.value.length < 8) return toast('كلمة المرور الجديدة 8 أحرف على الأقل'); u.pass = f.n.value; K.log('تغيير كلمة مرور ' + u.name); K.save(); f.reset(); toast('تغيّرت كلمة المرور'); };
  }

  /* ---------- 4. offers addressed to me ---------- */
  var NW = {cat: '', art: ''};
  function nwRead(u){ try { return JSON.parse(localStorage.getItem('kp.news.read.' + u.id)) || {}; } catch(x){ return {}; } }
  function nwMark(u, id){ var r = nwRead(u); r[id] = 1; try { localStorage.setItem('kp.news.read.' + u.id, JSON.stringify(r)); } catch(x){} }
  function news(u){
    var view = $('view-news'); if (!view) return; var host = $('ptNews'); if (!host){ host = el('div', 'nw'); host.id = 'ptNews'; view.insertBefore(host, view.firstChild); }
    var L = (K.db().news || []).filter(function(n){ return n.pub !== false; }).sort(function(a, b){ return a.d < b.d ? 1 : -1; }), rd = nwRead(u), img = function(n){ return n.img ? '../assets/' + E(n.img) : ''; };
    var cats = ['الكل']; L.forEach(function(n){ if (n.cat && cats.indexOf(n.cat) < 0) cats.push(n.cat); });
    var cur = NW.art && L.filter(function(n){ return n.id === NW.art; })[0];
    if (cur){ host.innerHTML = '<button type="button" class="nw-bk" data-nw="back">رجوع إلى الأخبار</button><article class="nw-ar">' + (cur.img ? '<img src="' + img(cur) + '" alt="">' : '') + '<span class="nw-cat">' + E(cur.cat || '') + '</span><h3>' + E(cur.title) + '</h3><time class="num">' + E(K.date(cur.d)) + '</time><p>' + E(cur.body || '') + '</p></article>'; return; }
    var F = L.filter(function(n){ return !NW.cat || n.cat === NW.cat; }), f = F[0], r = F.slice(1), nd = function(n){ return rd[n.id] ? '' : '<i class="nw-nd" title="غير مقروء"></i>'; };
    host.innerHTML = '<div class="nw-ch">' + cats.map(function(c){ var on = (c === 'الكل' && !NW.cat) || c === NW.cat; return '<button type="button" class="nw-c' + (on ? ' on' : '') + '" data-nw="cat" data-id="' + (c === 'الكل' ? '' : E(c)) + '">' + E(c) + '</button>'; }).join('') + '</div>' +
      (f ? '<button type="button" class="nw-hero" data-nw="open" data-id="' + E(f.id) + '">' + (f.img ? '<img src="' + img(f) + '" alt="">' : '') + '<span class="nw-hi"><span class="nw-cat y">' + E(f.cat || '') + '</span><b>' + nd(f) + E(f.title) + '</b><small class="num">' + E(K.date(f.d)) + '</small></span></button>' : '<p class="nw-em">لا أخبار منشورة في هذه الفئة.</p>') +
      '<div class="nw-gr">' + r.map(function(n){ return '<button type="button" class="nw-cd" data-nw="open" data-id="' + E(n.id) + '">' + (n.img ? '<img src="' + img(n) + '" alt="">' : '<span class="nw-ph"></span>') + '<span class="nw-t"><b>' + E(n.title) + '</b><small>' + nd(n) + '<span class="num">' + E(K.date(n.d)) + '</span><span class="nw-cat">' + E(n.cat || '') + '</span></small></span></button>'; }).join('') + '</div>';
  }
  document.addEventListener('click', function(e){ var b = e.target.closest('[data-nw]'); if (!b || !b.closest('#view-news')) return; var u = K.staffUser(); if (!u) return; var a = b.getAttribute('data-nw'), id = b.getAttribute('data-id');
    if (a === 'cat') NW.cat = id; else if (a === 'open'){ NW.art = id; nwMark(u, id); } else if (a === 'back') NW.art = '';
    news(u); var v = $('view-news'); if (v && v.scrollIntoView) v.scrollIntoView({block: 'nearest'}); });
  var PL = {open: ''};
  var PLI = {cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>', clk: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', ck: '<path d="M5 13l4 4L19 7"/>', cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>', dn: '<path d="M12 4v10m0 0-4-4m4 4 4-4M5 20h14"/>'};
  var PLD = [{id:'POL-1', t:'سياسة الإجازات', i:'cal', d:'2026-04-01', up:1, sum:['أنواع الإجازات والرصيد السنوي', 'خطوات طلب الإجازة من مكتب الخدمات', 'حالات الاستثناء']},
    {id:'POL-2', t:'سياسة الحضور والانصراف', i:'clk', d:'2026-03-01', up:1, sum:['ساعات العمل والدوام المرن', 'التأخير والاستئذان', 'إثبات الحضور']},
    {id:'POL-3', t:'قواعد السلوك الوظيفي', i:'ck', d:'2026-01-01', sum:['ضوابط التعامل', 'الزي الرسمي', 'الخصوصية']},
    {id:'POL-4', t:'سياسة المصروفات والتعويضات', i:'cash', d:'2025-12-01', sum:['حدود الصرف', 'إجراءات المطالبة', 'المستندات المطلوبة']}];
  function plSvg(k){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + PLI[k] + '</svg>'; }
  function policies(u){
    var view = $('view-policies'); if (!view) return; var host = $('ptPol'); if (!host){ host = el('div', 'pl'); host.id = 'ptPol'; view.insertBefore(host, view.firstChild); }
    var L = (K.db().policies && K.db().policies.length ? K.db().policies : PLD), ack = u.polAck || {}, n = L.filter(function(p){ return ack[p.id]; }).length;
    host.innerHTML = '<div class="pl-top"><b>أقررتَ بالاطلاع على <span class="num">' + n + '</span> من <span class="num">' + L.length + '</span></b><span class="pl-bar"><i style="width:' + Math.round(n / L.length * 100) + '%"></i></span></div>' + L.map(function(p){ var o = PL.open === p.id, a = ack[p.id];
      var st = a ? '<span class="pl-ch ok">أقررتُ بالاطلاع</span>' : p.up ? '<span class="pl-ch up">محدّثة</span>' : '<span class="pl-ch nw">جديدة</span>';
      return '<div class="pl-r' + (o ? ' op' : '') + '"><div class="pl-rw" data-pl="' + E(p.id) + '" role="button" tabindex="0" aria-expanded="' + o + '"><span class="pl-ic">' + plSvg(p.i || 'ck') + '</span><span class="pl-t"><b>' + E(p.t) + '</b><small>آخر تحديث: <span class="num">' + E(K.date(p.d)) + '</span></small></span>' + st + '</div>' +
        (o ? '<div class="pl-dt">' + ((p.sum || []).length ? '<b>أبرز ما فيها</b><ul>' + p.sum.map(function(x){ return '<li>' + E(x) + '</li>'; }).join('') + '</ul>' : '') + '<div class="pl-ac">' + (p.url ? '<a class="pl-b" href="' + E(p.url) + '" target="_blank" rel="noopener">' + plSvg('dn') + 'فتح الملف PDF</a>' : '<span class="pl-na">ملف السياسة الرسمي ترفعه الموارد البشرية قريباً.</span>') + (a ? '<span class="pl-ad num">أقررتَ بالاطلاع في ' + E(K.date(a)) + '</span>' : '<button type="button" class="pl-b y" data-plack="' + E(p.id) + '">أقرّ بالاطلاع</button>') + '</div></div>' : '') + '</div>'; }).join('') + '<p class="pl-nt">الملخصات الظاهرة عامة إلى حين رفع الموارد البشرية للسياسات الرسمية.</p>';
  }
  document.addEventListener('click', function(e){ if (!e.target.closest('#view-policies')) return; var u = K.staffUser(); if (!u) return;
    var k = e.target.closest('[data-plack]'); if (k){ var id = k.getAttribute('data-plack'); u.polAck = u.polAck || {}; u.polAck[id] = K.today(); K.log('إقرار بالاطلاع على سياسة ' + id); K.save(); toast('سُجّل إقرارك بالاطلاع'); policies(u); return; }
    var r = e.target.closest('[data-pl]'); if (r){ PL.open = PL.open === r.getAttribute('data-pl') ? '' : r.getAttribute('data-pl'); policies(u); } });
  document.addEventListener('keydown', function(e){ if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.pl-rw')){ e.preventDefault(); e.target.click(); } });
  /* ---- الإعدادات: مظهر، إشعارات، خصوصية الدليل، حساب ---- */
  var STD = {theme: 'light', fs: 'n', motion: true, n: {appr: true, mine: true, circ: true, offers: true, pay: true}};
  var STN = [['appr', 'طلبات تنتظر اعتمادي', 'تصلك عندما يحتاج طلب موافقتك'], ['mine', 'حالة طلباتي', 'اعتماد أو رفض أو ملاحظة على طلباتك'], ['circ', 'التعاميم والقرارات', 'التعاميم الجديدة من الإدارة'], ['offers', 'العروض والدعوات والتكريم', 'عرض جديد في المزايا أو دعوة أو تكريم'], ['pay', 'الراتب والمستلزمات', 'صرف الراتب وجاهزية طلب المستلزمات']];
  function stGet(u){ var v = {}; try { v = JSON.parse(localStorage.getItem('kp.st.' + u.id)) || {}; } catch(x){} return {theme: v.theme || STD.theme, fs: v.fs || 'n', motion: v.motion !== false, n: Object.assign({}, STD.n, v.n || {})}; }
  function stPut(u, s){ try { localStorage.setItem('kp.st.' + u.id, JSON.stringify(s)); } catch(x){} }
  function stApply(u){
    var s = u ? stGet(u) : STD, d = document.documentElement, dk = s.theme === 'dark' || (s.theme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    d.classList.toggle('kp-dk', dk); d.classList.toggle('kp-fl', s.fs === 'l'); d.classList.toggle('kp-rm', !s.motion);
  }
  K.onChange(function(){ if (!K.staffUser()) stApply(null); });
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(){ var u = K.staffUser(); if (u) stApply(u); }); } catch(x){}
  var stCss = document.createElement('style');
  stCss.textContent = [
    'html.kp-dk{filter:invert(1) hue-rotate(180deg);background:#fff}',
    'html.kp-dk img,html.kp-dk video,html.kp-dk canvas,html.kp-dk .sidebar,html.kp-dk .toast,html.kp-dk .modal-head,html.kp-dk .tb-avatar,html.kp-dk [style*="background-image"]{filter:invert(1) hue-rotate(180deg)}',
    'html.kp-dk .sidebar img{filter:none}',
    'html.kp-fl{font-size:112.5%}',
    'html.kp-rm *,html.kp-rm *::before,html.kp-rm *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}',
    '#view-settings{min-width:0}',
    '#modalBody{min-width:0;overflow-x:hidden}#modalBody *{max-width:100%}#modalBody input,#modalBody select{width:100%;min-width:0}',
    '.st-w{max-width:720px;margin:0 auto;display:flex;flex-direction:column;gap:6px;min-width:0}',
    '.st-h{font-size:1.15rem;font-weight:800;color:var(--navy);margin:0 0 2px}.st-l{font-size:.84rem;color:var(--gray);margin:0 0 8px}',
    '.st-s{font-size:.8rem;font-weight:700;color:var(--gray);margin:12px 4px 2px}',
    '.st-g{background:#fff;border:1.5px solid #E6E3DA;border-radius:16px;padding:2px 14px;min-width:0}',
    '.st-r{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #EEEBE2;min-width:0}.st-r:last-child{border:0}',
    '.st-t{flex:1;min-width:0}.st-t b{display:block;font-size:.92rem;color:var(--dark)}.st-t small{display:block;font-size:.78rem;color:var(--gray);margin-top:1px}',
    '.st-sw{flex:none;width:46px;height:27px;border-radius:99px;border:0;background:#CFCDE0;position:relative;padding:0;cursor:pointer;transition:background .15s}',
    '.st-sw::after{content:"";position:absolute;top:3px;inset-inline-end:3px;width:21px;height:21px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(20,19,58,.3);transition:inset .15s}',
    '.st-sw[aria-checked=true]{background:#1E7F55}.st-sw[aria-checked=true]::after{inset-inline-end:22px}',
    '.st-sw:focus-visible,.st-sg button:focus-visible,.st-bt:focus-visible{outline:2px solid var(--navy);outline-offset:2px}',
    '.st-sg{display:inline-flex;border:1.5px solid #D9D6E8;border-radius:11px;overflow:hidden;flex:none}',
    '.st-sg button{border:0;background:none;padding:6px 13px;font:inherit;font-size:.84rem;color:var(--dark);cursor:pointer}',
    '.st-sg button[aria-pressed=true]{background:var(--navy);color:#fff;font-weight:700}',
    '.st-bt{border:1.5px solid #D9D6E8;background:none;border-radius:10px;padding:6px 14px;font:inherit;font-size:.84rem;color:var(--navy);font-weight:700;cursor:pointer;flex:none}',
    '.st-bt.d{border-color:#C2352E;color:#C2352E}.st-bt.d.c{background:#C2352E;color:#fff}',
    '.st-nt{font-size:.76rem;color:var(--gray);margin:8px 4px 0;line-height:1.7}',
    '@media(max-width:700px){.st-t small{font-size:.76rem}.st-sg button{padding:6px 10px}}',
    'html.kp-app .st-sw{min-width:0!important;min-height:0!important;width:46px!important;height:27px!important;border-radius:99px!important;padding:0!important}',
    'html.kp-app .st-sg button,html.kp-app .st-bt{min-width:0!important;min-height:0!important}',
    'html.kp-app .st-sg button{border-radius:0!important}html.kp-app .st-bt{border-radius:10px!important}'
  ].join('\n');
  document.head.appendChild(stCss);
  function stSw(k, v){ return '<button type="button" class="st-sw" role="switch" data-sw="' + k + '" aria-checked="' + v + '" aria-label="تبديل"></button>'; }
  function stSg(k, opts, v){ return '<span class="st-sg" role="group">' + opts.map(function(o){ return '<button type="button" data-sg="' + k + '" data-v="' + o[0] + '" aria-pressed="' + (v === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</span>'; }
  function stRow(t, s, c){ return '<div class="st-r"><span class="st-t"><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span>' + c + '</div>'; }
  var stClr = 0;
  function settings(u){
    var host = $('ptSet'); if (!host) return;
    var s = stGet(u), h = '<div class="st-w"><h2 class="st-h">الإعدادات</h2><p class="st-l">تُحفظ تلقائياً على هذا الجهاز، ولا تحتاج زر حفظ.</p>' +
      '<div class="st-s">المظهر</div><div class="st-g">' +
      stRow('المظهر', 'فاتح أو داكن أو حسب جهازك', stSg('theme', [['light', 'فاتح'], ['dark', 'داكن'], ['auto', 'تلقائي']], s.theme)) +
      stRow('حجم الخط', 'يكبّر النصوص في البوابة', stSg('fs', [['n', 'عادي'], ['l', 'كبير']], s.fs)) +
      stRow('تقليل الحركة', 'يوقف الحركات والانتقالات', stSw('motion', !s.motion)) + '</div>' +
      '<div class="st-s">الإشعارات</div><div class="st-g">' + STN.map(function(x){ return stRow(x[1], x[2], stSw('n.' + x[0], s.n[x[0]])); }).join('') + '</div>' +
      '<p class="st-nt">التنبيهات العاجلة والتحديثات المهمة تظهر دائماً ولا تتأثر بهذه المفاتيح.</p>' +
      '<div class="st-s">الخصوصية في الدليل</div><div class="st-g">' +
      stRow('إظهار هاتفي في الدليل', 'يراه زملاؤك عند البحث', stSw('p.phone', !u.hidePhone)) +
      stRow('إظهار رقمي الداخلي', 'يظهر مع بياناتك في الدليل', stSw('p.ext', !u.hideExt)) + '</div>' +
      '<div class="st-s">الحساب</div><div class="st-g">' +
      stRow('كلمة المرور', u.pwChanged ? 'غُيّرت من قبل' : 'لم تُغيَّر منذ أول دخول', '<button type="button" class="st-bt" data-st="pw">تغيير</button>') +
      stRow('بيانات هذا الجهاز', 'المفضلة في الدليل وعلامات «مقروء» للأخبار', '<button type="button" class="st-bt d' + (stClr ? ' c' : '') + '" data-st="clr">' + (stClr ? 'تأكيد المسح' : 'مسح') + '</button>') + '</div></div>';
    if (host.getAttribute('data-h') !== h){ host.setAttribute('data-h', h); host.innerHTML = h; }
    if (!host.getAttribute('data-b')){
      host.setAttribute('data-b', '1');
      host.addEventListener('click', function(e){
        var me = K.staffUser(); if (!me) return;
        var sw = e.target.closest('[data-sw]'), sg = e.target.closest('[data-sg]'), ac = e.target.closest('[data-st]'), v = stGet(me);
        if (sw){
          var k = sw.getAttribute('data-sw');
          if (k === 'motion') v.motion = !v.motion;
          else if (k.indexOf('n.') === 0){ var id = k.slice(2); v.n[id] = !v.n[id]; }
          else if (k === 'p.phone'){ me.hidePhone = !me.hidePhone; K.log('تغيير خصوصية الهاتف في الدليل ' + me.name); }
          else if (k === 'p.ext'){ me.hideExt = !me.hideExt; K.log('تغيير خصوصية الداخلي في الدليل ' + me.name); }
          stPut(me, v); stApply(me); K.save(); settings(me); toast('تم الحفظ'); return;
        }
        if (sg){ v[sg.getAttribute('data-sg')] = sg.getAttribute('data-v'); stPut(me, v); stApply(me); settings(me); toast('تم الحفظ'); return; }
        if (ac){
          if (ac.getAttribute('data-st') === 'pw'){ showModal('حسابي وكلمة المرور', pfBody('pw', me)); return; }
          if (!stClr){ stClr = 1; settings(me); setTimeout(function(){ if (stClr){ stClr = 0; var m = K.staffUser(); if (m) settings(m); } }, 4000); return; }
          stClr = 0; try { localStorage.removeItem('kp.dr.fav.' + me.id); localStorage.removeItem('kp.news.read.' + me.id); } catch(x){}
          K.save(); settings(me); toast('مُسحت بيانات هذا الجهاز');
        }
      });
    }
  }
  var BF = {open: ''};
  var BFX = [['h', 'التأمين الصحي', 'تغطية شاملة للموظف والعائلة', 'أبرز هويتك الرقمية عند مقدّم الخدمة الصحية. وإن احتجت إضافة أحد أفراد عائلتك فقدّم طلباً عبر مكتب الخدمات.', 'id', 'اعرض هويتي'],
    ['h', 'تأمين الأسنان', 'خصم حصري للموظفين في مركز الأسنان المعتمد', 'أبرز هويتك الرقمية في مركز الأسنان المعتمد لتحصل على الخصم.', 'id', 'اعرض هويتي'],
    ['f', 'اللياقة البدنية', 'اشتراك مخفّض في نادٍ صحي', 'تظهر عروض اللياقة الحالية في «عروض وصلتك» أعلاه، وتحصل على رمزها بضغطة.', '', ''],
    ['b', 'خدمات الصيرفة', 'تحويلات مجانية للموظفين', 'راجع الموارد البشرية لتفعيل الخدمة على حساب راتبك.', 'forms', 'مكتب الخدمات'],
    ['t', 'اشتراك النقل', 'اشتراك شهري مجاني على جميع خطوط KPTC', 'استخدم هويتك الرقمية عند الركوب، أو راجع الموارد البشرية لتفعيل الاشتراك.', 'id', 'اعرض هويتي'],
    ['k', 'التدريب والتطوير', 'برامج تدريبية مدفوعة من الشركة', 'قدّم طلب دورة تدريبية من مكتب الخدمات، ويصل مديرك للاعتماد.', 'forms', 'مكتب الخدمات']];
  var BI = {h: '<path d="M12 21s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>', f: '<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>', b: '<path d="M3 10l9-6 9 6M5 10v8M19 10v8M9 10v8M15 10v8M3 20h18"/>', t: '<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 21l1-4M16 21l-1-4"/>', k: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM19 19v2H6"/>', ck: '<path d="M5 13l4 4L19 7"/>'};
  function bi(k){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + BI[k] + '</svg>'; }
  function fixList(){ return '<div class="pt-h"><div><h3>مزاياك الدائمة</h3><p>اضغط أي ميزة لترى كيف تستفيد منها. الخطوات عامة وتحدّثها الموارد البشرية.</p></div></div><div class="bf-l">' + BFX.map(function(x, i){ var o = BF.open === String(i);
    return '<div class="bf-r' + (o ? ' op' : '') + '"><div class="bf-rw" data-bf="' + i + '" role="button" tabindex="0" aria-expanded="' + o + '"><span class="bf-ic">' + bi(x[0]) + '</span><span class="bf-t"><b>' + x[1] + '</b><small>' + x[2] + '</small></span><svg class="bf-ch" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></div>' + (o ? '<div class="bf-dt"><b>كيف أستفيد؟</b><p>' + x[3] + '</p>' + (x[4] ? '<button type="button" class="bf-go" data-bfgo="' + x[4] + '">' + x[5] + '</button>' : '') + '</div>' : '') + '</div>'; }).join('') + '</div>'; }
  function wallet(u, d){ var cl = d.claims.filter(function(c){ return c.staff === u.id; }), ok = cl.filter(function(c){ return c.code && c.status !== 'مرفوض'; }), pend = cl.filter(function(c){ return !c.code && c.status !== 'مرفوض' && c.status !== 'مقبول' && c.status !== 'مستخدم'; });
    var ttl = function(c){ var b = d.benefits.filter(function(x){ return x.id === c.bid; })[0]; return b ? b.title : 'عرض'; };
    return '<div class="bf-w"><div class="bf-wh"><b>محفظتي</b><span class="num">' + ok.length + '</span></div>' + (ok.length ? '<div class="bf-car">' + ok.map(function(c){ return '<div class="bf-cd"><small>' + E(ttl(c)) + '</small><b class="num">' + E(c.code) + '</b><button type="button" class="bf-cp" data-bfcp="' + E(c.code) + '">نسخ الرمز</button></div>'; }).join('') + '</div>' : '<p class="bf-em">لا رموز بعد. استفد من عرض في الأسفل لتظهر رموزه هنا جاهزة لإبرازها.</p>') + pend.map(function(c){ return '<div class="bf-pn">بانتظار الاعتماد: ' + E(ttl(c)) + '</div>'; }).join('') + '</div>'; }
  document.addEventListener('click', function(e){
    var r = e.target.closest('[data-bf]'); if (r && r.closest('#view-benefits')){ BF.open = BF.open === r.getAttribute('data-bf') ? '' : r.getAttribute('data-bf'); var u1 = K.staffUser(); if (u1) offers(u1); return; }
    var g = e.target.closest('[data-bfgo]'); if (g){ var t = g.getAttribute('data-bfgo'); if (t === 'id'){ goTo('profile', null); setTimeout(function(){ var h = $('ptProf'); if (h && !h.classList.contains('idopen')) h.classList.add('idopen'); }, 200); } else goTo(t, null); return; }
    var c = e.target.closest('[data-bfcp]'); if (c){ try { navigator.clipboard.writeText(c.getAttribute('data-bfcp')); toast('نُسخ الرمز'); } catch(x){ toast('تعذّر النسخ'); } } });
  function offers(u){
    var view = $('view-benefits'); if (!view) return; var box = $('ptOffers'); if (!box){ box = el('div'); box.id = 'ptOffers'; view.insertBefore(box, view.firstChild); var st = el('div'); st.id = 'ptFix'; view.insertBefore(st, box.nextSibling); }
    var fx = $('ptFix'); if (fx) fx.innerHTML = fixList();
    var d = K.db(), L = K.benefitsFor(u), seen = u.seen || (u.seen = []);
    box.innerHTML = wallet(u, d) + '<div class="pt-h"><div><h3>عروض وصلتك</h3><p>ما وجّهته لك الإدارة أو مديرك، لك شخصياً أو لإدارتك أو للجميع.</p></div></div>' + (L.length ? '<div class="pt-grid">' + L.map(function(b){
      var c = d.claims.filter(function(x){ return x.bid === b.id && x.staff === u.id; })[0], a = b.aud || {mode:'all'}, left = Math.max(0, Math.round((new Date(b.until) - new Date(K.today())) / 864e5));
      return '<div class="of' + (b.type === 'external' ? ' ext' : '') + '"><div class="of-t">' + (a.mode === 'staff' ? '<span class="me">خاص بك</span>' : a.mode === 'depts' ? '<span class="me">لإدارتك</span>' : '<span>للجميع</span>') + '<span>' + (b.type === 'external' ? 'خارجي' : 'داخلي') + '</span>' + (seen.indexOf(b.id) < 0 ? '<span class="new">جديد</span>' : '') + '</div><h4>' + E(b.title) + '</h4><div class="of-v">' + E(b.value) + '</div><p>' + E(b.desc) + '</p><div class="of-d">' + (b.partner ? E(b.partner) + ' · ' : '') + 'من ' + E(nameOf(b.by)) + ' · ' + (left ? 'باقٍ ' + left + ' يوماً' : 'ينتهي اليوم') + '</div>' +
        (c ? (c.code && c.status !== 'مرفوض' ? '<div class="of-code"><span>رمز الاستفادة</span><b>' + E(c.code) + '</b></div>' : '') + '<div class="of-st ' + (c.status === 'مقبول' || c.status === 'مستخدم' ? 'ok' : c.status === 'مرفوض' ? 'no' : '') + '">' + E(c.status) + '</div>' + (c.msgs.length ? '<div class="of-th">' + c.msgs.map(function(m){ return '<div><b>' + (m.from === u.id ? 'أنت' : E(nameOf(m.from))) + ':</b> ' + E(m.text) + '</div>'; }).join('') + '</div>' : '') + '<div class="of-a"><button class="pt-btn" data-of="msg" data-id="' + c.id + '">راسل صاحب العرض</button></div>'
           : '<div class="of-a"><button class="pt-btn y" data-of="claim" data-id="' + b.id + '">' + (b.approve ? 'اطلب الاستفادة' : 'استفد الآن') + '</button></div>') + '</div>'; }).join('') + '</div>' : '<p style="color:var(--gray);margin-bottom:22px">لا عروض موجّهة لك الآن.</p>');
    if (document.querySelector('#view-benefits.active')){ var ch = false; L.forEach(function(b){ if (seen.indexOf(b.id) < 0){ seen.push(b.id); ch = true; } }); if (ch){ try { localStorage.setItem('kptc.db.v2', JSON.stringify(K.db())); } catch(e){} } }
    var item = [].filter.call(document.querySelectorAll('.sb-nav .sb-item'), function(i){ return viewOf(i) === 'benefits'; })[0], fresh = L.filter(function(b){ return seen.indexOf(b.id) < 0; }).length;
    if (item){ var bd = item.querySelector('.sb-badge') || item.appendChild(el('span', 'sb-badge')); bd.style.display = fresh ? '' : 'none'; bd.textContent = fresh; }
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-of]'); if (!b) return; var id = b.getAttribute('data-id'), d = K.db();
    if (b.getAttribute('data-of') === 'claim'){ var bn = d.benefits.filter(function(x){ return x.id === id; })[0];
      if (!bn.approve){ var r = K.claim(id); return toast(r.error || 'رمزك جاهز: ' + r.claim.code); }
      showModal('طلب الاستفادة — ' + bn.title, '<form class="pt-form" id="ptCl"><label>ملاحظة لمديرك (اختياري)<textarea name="t" rows="3" placeholder="مثال: أرغب بالالتحاق في دورة الشهر القادم"></textarea></label><button class="pt-btn y" type="submit">أرسل الطلب</button></form>');
      $('ptCl').onsubmit = function(ev){ ev.preventDefault(); var r2 = K.claim(id, ev.target.t.value.trim()); closeModal(); toast(r2.error || 'وصل طلبك وينتظر الاعتماد'); };
    } else { showModal('رسالة إلى صاحب العرض', '<form class="pt-form" id="ptMs"><label>رسالتك<textarea name="t" rows="3"></textarea></label><button class="pt-btn y" type="submit">إرسال</button></form>');
      $('ptMs').onsubmit = function(ev){ ev.preventDefault(); var t = ev.target.t.value.trim(); if (!t) return; d.claims.filter(function(x){ return x.id === id; })[0].msgs.push({from:K.staffUser().id, text:t, d:new Date().toISOString()}); K.save(); closeModal(); toast('وصلت رسالتك'); }; }
  });

  /* ---------- 5. واجب الزملاء ---------- */
  var KINDS = ['عزاء','زواج','مولود','ترقية','تخرج','شفاء','تقاعد','عودة من الحج أو العمرة'], ocF = 'all', ocOpen = '';
  var WORD = {'عزاء':['قدّمت العزاء','عظّم الله أجركم'], 'شفاء':['دعوت له','دعاء بالشفاء']};
  function word(k){ return WORD[k] || ['هنّأته','مبروك']; }
  function occasions(u){
    var view = $('view-occasions'); if (!view) return; var d = K.db(), L = d.occasions.filter(function(o){ return o.status === 'منشور'; }), mine = d.occasions.filter(function(o){ return o.by === u.id && o.status === 'بانتظار المراجعة'; });
    var todo = L.filter(function(o){ return !(o.marks || {})[u.id]; }).length, bd = $('ocBadge'); if (bd){ bd.style.display = todo ? '' : 'none'; bd.textContent = todo; }
    var S = L.filter(function(o){ return ocF === 'all' || (ocF === 'sad' ? o.kind === 'عزاء' : ocF === 'joy' ? o.kind !== 'عزاء' : !(o.marks || {})[u.id]); });
    function gap(o){ var x = new Date(o.date + 'T00:00:00'), y = new Date(K.today() + 'T00:00:00'); return Math.round((y - x) / 864e5); }
    var GR = ['قادمة', 'اليوم', 'أمس', 'هذا الأسبوع', 'أقدم'], gOf = function(o){ var g = gap(o); return g < 0 ? 0 : g === 0 ? 1 : g === 1 ? 2 : g <= 7 ? 3 : 4; };
    S.sort(function(a, b){ return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    var list = GR.map(function(g, gi){ var G = S.filter(function(o){ return gOf(o) === gi; }); if (!G.length) return '';
      return '<div class="oz-g">' + g + '</div>' + G.map(function(o){ var sad = o.kind === 'عزاء', m = o.marks || {}, ids = Object.keys(m), done = !!m[u.id], w = word(o.kind), op = ocOpen === o.id;
        return '<div class="oz-c' + (op ? ' op' : '') + '"><div class="oz-h"><span class="oz-k ' + (sad ? 's' : 'j') + '">' + E(o.kind) + '</span><span class="oz-t"><b>' + E(o.name) + '</b><small>' + (done ? 'شاركت' + (ids.length > 1 ? ' مع ' + (ids.length - 1) + ' آخرين' : '') : E(o.time || o.dept || o.kind)) + '</small></span><button type="button" class="oz-p' + (done ? ' d' : sad ? ' s' : '') + '" data-oc="mark" data-id="' + o.id + '">' + (done ? '✓ ' + w[0] : w[1]) + '</button><button type="button" class="oz-x" data-oc="book" data-id="' + o.id + '" aria-expanded="' + op + '" aria-label="التفاصيل">' + (op ? '−' : '+') + '</button></div>' +
          (op ? '<div class="oz-b"><p>' + E(o.text) + '</p><div class="oc-m"><span>' + E(o.dept || '') + '</span><span>' + K.date(o.date) + (o.time ? ' · ' + E(o.time) : '') + '</span>' + (o.place ? '<span>' + E(o.place) + '</span>' : '') + '</div>' + (ids.length ? '<div class="oz-w">' + ids.length + ' ' + (ids.length > 10 ? 'زميلاً شاركوا' : ids.length > 1 ? 'زملاء شاركوا' : 'زميل شارك') + '</div>' : '') +
            '<div class="oz-bk">' + ((o.book || []).length ? o.book.map(function(x){ return '<div><b>' + E(nameOf(x.from)) + '</b>' + E(x.text) + '</div>'; }).join('') : '<small>لا كلمات بعد. اكتب أول كلمة.</small>') + '</div>' +
            '<div class="oz-s"><input id="ocTx" autocomplete="off" placeholder="' + (sad ? 'كلمة مواساة تصل لزميلك' : 'كلمة تهنئة تصل لزميلك') + '"><button type="button" class="oz-p" data-oc="say" data-id="' + o.id + '">أضف</button></div>' + (o.place || o.time ? '<button type="button" class="oz-l" data-oc="cal" data-id="' + o.id + '">أضف للتقويم</button>' : '') + '</div>' : '') + '</div>'; }).join(''); }).join('');
    view.innerHTML = '<div class="pt-h"><div><h3>واجب الزملاء</h3><p>نقف مع زملائنا في الفرح والحزن. شارك بضغطة، واكتب كلمة تصل صاحبها في دفتره.</p></div><button class="pt-btn k" data-oc="new">أضف مناسبة</button></div>' +
      '<div class="oz-w2"><div class="oz-f">' + [['all','الكل'],['todo','لم أشارك بعد' + (todo ? ' (' + todo + ')' : '')],['sad','تعازٍ'],['joy','أفراح وتهانٍ']].map(function(t){ return '<button type="button" data-oc="f" data-id="' + t[0] + '" class="' + (ocF === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      (mine.length ? '<p class="oz-n">لديك ' + mine.length + ' مناسبة مقترحة تنتظر مراجعة الموارد البشرية.</p>' : '') + (list || '<p class="oz-e">لا مناسبات في هذا التصنيف.</p>') + '</div>';
  }
  function strip(u){
    var dash = $('view-dashboard'); if (!dash || !K.can('portal.occasions', u)) return; var s = $('ptStrip'); if (!s){ s = el('div', 'pt-strip'); s.id = 'ptStrip'; s.setAttribute('onclick', "goTo('occasions',null)"); var wb = dash.querySelector('.welcome-banner'); dash.insertBefore(s, wb ? wb.nextSibling : dash.firstChild); }
    var L = K.db().occasions.filter(function(o){ return o.status === 'منشور' && !(o.marks || {})[u.id]; }), o = L[0];
    s.style.display = o ? '' : 'none'; if (o) s.innerHTML = '<i>' + (o.kind === 'عزاء' ? '۞' : '✦') + '</i><div><b>واجب اليوم: ' + E(o.kind) + ' — ' + E(o.name) + '</b><small>' + E(o.text.slice(0, 90)) + '</small></div><span>' + (L.length > 1 ? '+' + (L.length - 1) + ' أخرى ←' : 'شارك ←') + '</span>';
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-oc]'); if (!b) return; var a = b.getAttribute('data-oc'), id = b.getAttribute('data-id'), d = K.db(), u = K.staffUser(), o = d.occasions.filter(function(x){ return x.id === id; })[0];
    if (a === 'f'){ ocF = id; occasions(u); }
    else if (a === 'mark'){ o.marks = o.marks || {}; if (o.marks[u.id]) delete o.marks[u.id]; else o.marks[u.id] = K.today(); K.save(); }
    else if (a === 'book'){ ocOpen = ocOpen === id ? '' : id; occasions(u); }
    else if (a === 'say'){ var t = $('ocTx').value.trim(); if (!t) return toast('اكتب كلمتك أولاً'); (o.book = o.book || []).push({from:u.id, text:t, d:K.today()}); o.marks = o.marks || {}; o.marks[u.id] = o.marks[u.id] || K.today(); K.save(); toast('أضيفت كلمتك إلى الدفتر'); try { document.activeElement.blur(); } catch(x){} K.save(); occasions(u); toast('أضيفت كلمتك إلى الدفتر'); }
    else if (a === 'cal'){ var dt = o.date.replace(/-/g, ''), ics = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//KPTC//Portal//AR\r\nBEGIN:VEVENT\r\nUID:' + o.id + '@kptc\r\nDTSTART;VALUE=DATE:' + dt + '\r\nSUMMARY:' + o.kind + ' — ' + o.name + '\r\nLOCATION:' + (o.place || '') + '\r\nDESCRIPTION:' + (o.time ? o.time + ' — ' : '') + o.text.replace(/\n/g, ' ') + '\r\nEND:VEVENT\r\nEND:VCALENDAR';
      var l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([ics], {type:'text/calendar'})); l.download = 'KPTC-' + o.id + '.ics'; document.body.appendChild(l); l.click(); l.remove(); toast('نزل ملف الموعد — افتحه ليُضاف إلى تقويمك'); }
    else if (a === 'new'){ var direct = K.can('occasions.post', u);
      showModal('أضف مناسبة', '<form class="pt-form" id="ptOc"><label>النوع<select name="kind">' + KINDS.map(function(k){ return '<option>' + k + '</option>'; }).join('') + '</select></label><label>صاحب المناسبة<input name="name" placeholder="اسم الزميل"></label><label>الإدارة<select name="dept">' + K.DEPTS.map(function(x){ return '<option' + (x === u.dept ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label><label>النص<textarea name="text" rows="3"></textarea></label><label>التاريخ<input type="date" name="date" value="' + K.today() + '"></label><label>الوقت والمكان (اختياري)<input name="place" placeholder="مثال: بعد العصر — ديوان العائلة، المنطقة"></label><button class="pt-btn y" type="submit">' + (direct ? 'انشر' : 'أرسل للمراجعة') + '</button><small style="color:var(--gray)">' + (direct ? 'تُنشر فوراً لكل الزملاء.' : 'تراجعها الموارد البشرية ثم تُنشر.') + '</small></form>');
      $('ptOc').onsubmit = function(ev){ ev.preventDefault(); var f = ev.target; if (!f.name.value.trim() || !f.text.value.trim()) return toast('اكتب صاحب المناسبة والنص'); d.occasions.unshift({id:K.id('O'), kind:f.kind.value, name:f.name.value.trim(), dept:f.dept.value, text:f.text.value.trim(), date:f.date.value, time:'', place:f.place.value.trim(), status:direct ? 'منشور' : 'بانتظار المراجعة', by:u.id, marks:{}, book:[]}); K.log('مناسبة مقترحة من ' + u.name); K.save(); closeModal(); toast(direct ? 'نُشرت المناسبة' : 'وصلت للموارد البشرية للمراجعة'); }; }
  });

  document.addEventListener('keydown', function(e){ if (e.key === 'Enter' && e.target.id === 'ocTx'){ e.preventDefault(); var bt = e.target.parentNode.querySelector('[data-oc=say]'); if (bt) bt.click(); } });
  function paintAll(){ var u = K.staffUser(); if (!u) return; try { gate(u); avatars(u); profile(u); directory(u); offers(u); news(u); policies(u); settings(u); stApply(u); occasions(u); strip(u); } catch(e){ console.error(e); } }
  K.onChange(function(){ var u = K.staffUser(); if (!u && $('portal').classList.contains('show')){ $('portal').classList.remove('show'); $('loginPage').style.display = 'flex'; return; } if (document.activeElement && /TEXTAREA|INPUT/.test(document.activeElement.tagName) && document.activeElement.closest('#view-occasions,#modalBody,#ptPw')) return; paintAll(); });
  var me = K.staffUser(); if (me) enter(me, true);
})();
