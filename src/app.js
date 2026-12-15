(function(){var q=location.search,d=document.documentElement;if(!/[?&]app=1/.test(q))return;var u=(q.match(/[?&]ux=(\d)/)||[])[1]||'1',t=(q.match(/[?&]sat=(\d+)/)||[])[1]||'0',b=(q.match(/[?&]sab=(\d+)/)||[])[1]||'0';d.classList.add('kp-app','ux'+u);d.setAttribute('data-page',(location.pathname.split('/').pop()||'').replace(/\.html$/,''));d.style.setProperty('--sat',t+'px');d.style.setProperty('--sab',b+'px')})();
/* app mode: floor for tiny text so nothing on a phone is smaller than 12.5px */
(function(){var d=document.documentElement;if(!d.classList.contains('kp-app'))return;var busy=0;
function fix(){busy=0;var els=document.body?document.body.querySelectorAll('*'):[];for(var i=0;i<els.length;i++){var e=els[i];if(e.__fl)continue;var t=e.tagName;if(t==='SCRIPT'||t==='STYLE'||t==='svg'||t==='path'||t==='g'||t==='IMG')continue;var has=false;for(var n=e.firstChild;n;n=n.nextSibling){if(n.nodeType===3&&n.nodeValue.trim().length>0){has=true;break}}if(!has)continue;var fs=parseFloat(getComputedStyle(e).fontSize);if(fs<12.5&&fs>0){e.style.setProperty('font-size','12.5px','important');e.__fl=1}}}
function sched(){if(busy)return;busy=1;setTimeout(fix,250)}
function go(){fix();try{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true})}catch(x){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();window.addEventListener('load',function(){setTimeout(fix,600)})})();
/* app mode: wide data tables become stacked cards (cells get their column title) */
(function(){var d=document.documentElement;if(!d.classList.contains('kp-app'))return;var busy=0;
function run(){busy=0;var ts=document.querySelectorAll('table:not(.kp-st):not(.kp-keep)');for(var i=0;i<ts.length;i++){var t=ts[i];var hs=t.querySelectorAll('thead th');if(hs.length<4)continue;var labs=[];for(var k=0;k<hs.length;k++)labs.push(hs[k].textContent.trim());var rows=t.querySelectorAll('tbody tr');for(var r=0;r<rows.length;r++){var cs=rows[r].children;for(var c=0;c<cs.length;c++){if(labs[c])cs[c].setAttribute('data-l',labs[c])}}t.classList.add('kp-st')}}
function sched(){if(busy)return;busy=1;setTimeout(run,200)}
function go(){run();try{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true})}catch(x){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();
/* siteadmin on a phone: the tool list lives in a full-screen menu opened from a sticky button */
(function(){var d=document.documentElement;if(!d.classList.contains('kp-app')||d.getAttribute('data-page')!=='siteadmin')return;
function go(){var a=document.querySelector('body>aside:not(.fh)');if(!a||document.getElementById('kpNavBar'))return;var bar=document.createElement('div');bar.id='kpNavBar';bar.innerHTML='<button type="button" id="kpNavBtn"><i></i>الأدوات</button><span id="kpNavT"></span>';document.body.insertBefore(bar,document.body.firstChild);
var btn=document.getElementById('kpNavBtn'),T=document.getElementById('kpNavT');
function set(on){d.classList.toggle('kp-nav-open',on)}
btn.addEventListener('click',function(){set(!d.classList.contains('kp-nav-open'))});
a.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.nv-l button');if(b){setTimeout(function(){T.textContent=(b.textContent||'').trim().slice(0,28);set(false);window.scrollTo(0,0)},60)}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();setInterval(go,1500)})();
/* subs on a phone: stay on the plans after "add to cart" and show a sticky checkout bar */
(function(){var d=document.documentElement;if(!d.classList.contains('kp-app')||d.getAttribute('data-page')!=='subs')return;
function money(n){return n.toFixed(3)}
function go(){if(typeof addToCart==='function'&&!window.__kpAT){window.__kpAT=1;var o=addToCart;window.addToCart=function(t){o.apply(this,arguments);setTimeout(function(){var h=document.querySelectorAll('.hero-tab')[0];if(h&&t!=='school')h.click()},720)}}
var bar=document.getElementById('kpCartBar');if(!bar){bar=document.createElement('div');bar.id='kpCartBar';bar.innerHTML='<div><b id="kpCN"></b><span>إجمالي السلة</span></div><button type="button" id="kpCB">إتمام الدفع</button>';document.body.appendChild(bar);document.getElementById('kpCB').addEventListener('click',function(){if(typeof openModal==='function')openModal()})}
var n=0,tot=0;try{n=cart.length;tot=cart.reduce(function(s,i){return s+i.price},0)}catch(e){}
bar.classList.toggle('on',n>0&&!(document.getElementById('payOverlay')||{classList:{contains:function(){return false}}}).classList.contains('show'));document.getElementById('kpCN').textContent=money(tot)+' د.ك · '+n+(n>1?' عناصر':' عنصر')}
setInterval(go,400)})();
/* numeric keypad for code / card fields */
(function(){var d=document.documentElement;if(!d.classList.contains('kp-app'))return;
function fixIn(){var s=document.querySelectorAll('input.otp-input,input[placeholder*="••"],input[placeholder="MM/YY"],input[type=tel]');for(var i=0;i<s.length;i++){if(!s[i].getAttribute('inputmode'))s[i].setAttribute('inputmode','numeric')}}
setInterval(fixIn,900)})();
/* winch: the real ETA is set by the tow centre, so do not show "— minutes" */
(function(){var d=document.documentElement;if(!d.classList.contains('kp-app')||d.getAttribute('data-page')!=='winch')return;
setInterval(function(){var e=document.getElementById('mEta');if(e&&/^\s*—/.test(e.textContent))e.textContent='يؤكدها المركز عند الاتصال'},400)})();
/* routes: after a search jump straight to the results list */
(function(){var d=document.documentElement;if(!d.classList.contains('kp-app')||d.getAttribute('data-page')!=='routes')return;
function go(){['doSearch','quickSearch'].forEach(function(n){if(typeof window[n]==='function'&&!window['__kp'+n]){window['__kp'+n]=1;var o=window[n];window[n]=function(){var r=o.apply(this,arguments);setTimeout(function(){var s=document.querySelector('.sidebar');if(s)s.scrollIntoView({behavior:'smooth',block:'start'})},650);return r}}})}
setInterval(go,500)})();
/* v37: reclient units -> show 4 then "show more" */
(function(){if(!document.documentElement.classList.contains('kp-app'))return;
setInterval(function(){var g=document.getElementById('unitsGrid');if(!g||document.documentElement.dataset.page!=='reclient')return;
var n=g.children.length,b=document.getElementById('kpMore');
if(n<=4){if(b)b.remove();return}
if(!b){b=document.createElement('button');b.id='kpMore';b.type='button';b.className='kp-more';g.after(b);
b.onclick=function(){g.classList.toggle('kp-all');upd()}}
function upd(){b.textContent=g.classList.contains('kp-all')?'عرض أقل':'عرض كل الوحدات ('+g.children.length+')'}upd()},700)})();
/* v38: real fleet photo inside each page hero (phone only) */
(function(){var de=document.documentElement;if(!de.classList.contains('kp-app'))return;
var M={subs:'coach-2.jpg',umrah:'umrah-art.jpg',vip:'coach-1.jpg',winch:'tow-1.jpg',workshop:'hq.jpg',lost:'coach-door.jpg',ads:'kbus-side.jpg',reclient:'kbus-depot.jpg',tenant:'hq.jpg',tenders:'kbus-street.jpg',careers:'workshop-1.jpg',pdi:'workshop-2.jpg',account:'kbus-ev.jpg',realestate:'hq.jpg',routes:'kbus-network-map.jpg'};
function go(){var pg=de.dataset.page,f=M[pg];if(!f)return;var h=document.querySelector('.kp-hero');if(!h||h.querySelector('.kp-ph'))return;
var d=document.createElement('div');d.className='kp-ph';var i=new Image();i.src='../assets/'+f;i.alt='';i.loading='eager';i.onerror=function(){d.remove()};d.appendChild(i);var t=h.querySelector('h1'),host=(t&&t.closest('[class*=wrap],[class*=inner],[class*=content],[class*=left],.container'))||h;if(!h.contains(host))host=h;if(host===h)d.style.margin='18px 16px 0';host.appendChild(d)}
if(document.readyState!=='loading')go();else document.addEventListener('DOMContentLoaded',go);setTimeout(go,600)})();
/* v38: long headlines get a slightly smaller size so they stay at <=4 lines */
(function(){var de=document.documentElement;if(!de.classList.contains('kp-app'))return;
function f(){document.querySelectorAll('.kp-hero h1,.hero h1').forEach(function(h){if((h.textContent||'').trim().length>26)h.classList.add('kp-long')})}
if(document.readyState!=='loading')f();else document.addEventListener('DOMContentLoaded',f);setTimeout(f,500)})();
/* v40: nothing on the phone is smaller than 12px */
(function(){if(!document.documentElement.classList.contains('kp-app'))return;var t;
function fix(){document.querySelectorAll('body *').forEach(function(e){if(e.children.length>8||!e.firstChild)return;var has=false;for(var n=e.firstChild;n;n=n.nextSibling)if(n.nodeType===3&&n.nodeValue.trim()){has=true;break}if(!has)return;var s=parseFloat(getComputedStyle(e).fontSize);if(s&&s<12)e.style.fontSize='12px'})}
function sched(){clearTimeout(t);t=setTimeout(fix,500)}
if(document.readyState!=='loading')sched();else document.addEventListener('DOMContentLoaded',sched);
try{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true})}catch(x){}})();
/* v41: secondary sections fold into "more" accordions (content stays in the DOM) */
(function(){var de=document.documentElement;if(!de.classList.contains('kp-app'))return;
var F={reclient:[['#locations','مواقع المساحات'],['#why','لماذا KPTC؟'],['.cta-sec','تواصل معنا']],ads:[['.stats-section','أرقام الإعلان على الحافلات'],['.brands-section','علامات تعلن معنا']],tenant:[['#notifications','إشعاراتي']],pdi:[['#scope','ما يشمله الفحص'],['#how','كيف يتم الفحص']],careers:[['.why','لماذا تعمل معنا؟']],media:[['#gallery','نوافذ الحافلة'],['#video','شاشات الحافلة'],['#pubs','كشك المطبوعات'],['#about','عدّاد السنين'],['#csr','إشارات الطريق'],['#gov','حق الاطلاع'],['#press','للصحفيين']],tenders:[['ol.how','كيف تشارك في مناقصة؟']],home:[['.hero-side','لوحة الحافلات القادمة']],subs:[['.compare-section','مقارنة البطاقات']],lost:[['.lf-info','كيف تعمل خدمة المفقودات؟']]};
function title(el){var h=el.querySelector('h2,h3,.sec-title,.stn-t,summary');var t=h&&h.textContent.trim();return t||'المزيد'}
function run(){var L=F[de.dataset.page];if(!L)return;L.forEach(function(pr){var s=pr[0];document.querySelectorAll(s).forEach(function(el){if(el.dataset.kf||el.closest('.kp-fold'))return;var d=document.createElement('details');d.className='kp-fold';var m=document.createElement('summary');m.textContent=pr[1]||title(el);el.parentNode.insertBefore(d,el);d.appendChild(m);d.appendChild(el);el.dataset.kf='1'})})}
function openFor(){var id=(location.hash||'').slice(1);if(!id)return;var t=document.getElementById(id);var d=t&&t.closest('.kp-fold');if(d)d.open=true}
if(document.readyState!=='loading')run();else document.addEventListener('DOMContentLoaded',run);setTimeout(run,700);setTimeout(run,1800);window.addEventListener('hashchange',openFor)})();

/* v41: heavy ink-outlined boxes -> soft white cards */
(function(){if(!document.documentElement.classList.contains('kp-app'))return;
function soft(){document.querySelectorAll('div,section,article').forEach(function(e){if(e.classList.contains('kp-soft')||e.closest('.tb,.ab,.bb-c,.ride-w,.stamp,.modal,.kp-3d'))return;var c=getComputedStyle(e);if(parseFloat(c.borderTopWidth)>=2&&c.borderTopStyle==='solid'&&c.borderTopColor==='rgb(20, 19, 58)'&&e.offsetWidth>100&&e.offsetHeight>50)e.classList.add('kp-soft')})}
setTimeout(soft,800);setTimeout(soft,2000)})();
;(function(){try{if(!document.documentElement.classList.contains('kp-app'))return;document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('.hero-tab').forEach(function(b){b.childNodes.forEach(function(n){if(n.nodeType===3)n.nodeValue=n.nodeValue.replace(/[\u{1F300}-\u{1FAFF}☀-➿]️?\s*/gu,'')})})})}catch(e){}})();
/* ===== v48 motion system: press feedback, staggered reveal, smooth accordions ===== */
;(function(){try{
  if(!document.documentElement.classList.contains('kp-app'))return;
  var RM=matchMedia('(prefers-reduced-motion:reduce)').matches; if(RM)return;
  var E='cubic-bezier(.22,1,.36,1)', can=!!Element.prototype.animate;
  if(!can)return;
  /* 1. press feedback on tappable things (WAAPI, so it never fights page CSS) */
  var PRESS='button,a.btn,.btn,[class*="btn-"],[role=button],.chip,.fchip,.hero-tab,.mtab,.stab,.view-btn,.sub-card,.trip-card,.kx-task,.card[onclick],[class*=card][onclick],a[class*=card],summary,label.opt,.opt';
  var cur=null,anim=null;
  addEventListener('pointerdown',function(e){
    var t=e.target.closest&&e.target.closest(PRESS); if(!t||t.disabled)return;
    if(t.matches('input,select,textarea'))return;
    cur=t; try{anim&&anim.cancel()}catch(_){}
    anim=t.animate([{scale:'1'},{scale:'.96'}],{duration:130,easing:'ease-out',fill:'forwards'});
  },{passive:true,capture:true});
  function rel(){ if(!cur)return; var t=cur,a=anim; cur=null; anim=null;
    try{ var s=t.animate([{scale:'.96'},{scale:'1.015'},{scale:'1'}],{duration:320,easing:E}); a&&a.cancel(); s.onfinish=function(){}}catch(_){} }
  addEventListener('pointerup',rel,{passive:true,capture:true});
  addEventListener('pointercancel',rel,{passive:true,capture:true});
  addEventListener('scroll',function(){ if(cur){try{anim&&anim.cancel()}catch(_){} cur=null;anim=null} },{passive:true});
  /* 2. staggered reveal for cards as they enter the screen (visible by default; nothing is hidden if JS fails) */
  var SEL='article.job,.job,.kp-st tr,.tw>*,.unit,.loc-card,.row-card,.sub-card,.trip-card,.kx-task,.kpi-c,.stat-card,.lf-item,.lf-card,.ride-card,.unit-card,.tender-card,.job-card,.ct-card,.ctype,.prob,.pos-card,.pkg,.package,.bus-card,.vip-card,.news-card,.press-card,.card:not(.nw-card),.board-card,[class$="-card"]:not(.nw-card):not(.login-card),section>.wrap>div>div,.fold-body>*';
  var seen=new WeakSet(), q=0, tmr=0;
  var io=new IntersectionObserver(function(es){
    es.forEach(function(en){ if(!en.isIntersecting)return; var el=en.target; io.unobserve(el);
      if(seen.has(el))return; seen.add(el);
      var r=el.getBoundingClientRect(); if(r.height<28||r.height>760)return;
      var d=Math.min(q++,6)*55; clearTimeout(tmr); tmr=setTimeout(function(){q=0},160);
      try{el.animate([{opacity:0,translate:'0 22px'},{opacity:1,translate:'0 0'}],{duration:520,delay:d,easing:E,fill:'backwards'})}catch(_){}
    });
  },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  function scan(root){ (root||document).querySelectorAll(SEL).forEach(function(el){ if(!seen.has(el)&&!el.__kpo){el.__kpo=1;io.observe(el)} }) }
  var st; new MutationObserver(function(){clearTimeout(st);st=setTimeout(scan,120)}).observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',function(){scan()}); setTimeout(scan,400);
  /* 3. smooth accordions (animate height of the body instead of snapping) */
  document.addEventListener('click',function(e){
    var s=e.target.closest&&e.target.closest('details.kp-fold>summary'); if(!s)return;
    var d=s.parentElement; if(d.__kpAnim)return; e.preventDefault();
    var body=[].slice.call(d.children).filter(function(c){return c!==s}); var wrap=d.querySelector(':scope>.kp-fold-body')||null;
    var opening=!d.open; d.__kpAnim=1;
    function hOf(){return body.reduce(function(a,c){return a+c.getBoundingClientRect().height},0)}
    if(opening){ d.open=true; var h=hOf(); d.style.overflow='hidden';
      var a=d.animate([{height:s.offsetHeight+'px'},{height:(s.offsetHeight+h)+'px'}],{duration:380,easing:E});
      body.forEach(function(c){c.animate([{opacity:0,translate:'0 -8px'},{opacity:1,translate:'0 0'}],{duration:380,easing:E})});
      a.onfinish=a.oncancel=function(){d.style.overflow='';d.__kpAnim=0};
    } else { var h2=hOf(); d.style.overflow='hidden';
      var a2=d.animate([{height:(s.offsetHeight+h2)+'px'},{height:s.offsetHeight+'px'}],{duration:300,easing:E});
      a2.onfinish=a2.oncancel=function(){d.open=false;d.style.overflow='';d.__kpAnim=0};
    }
  });
}catch(e){}})();
