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
