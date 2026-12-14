/* KPTC passport reader: reads the 2-line machine-readable zone (MRZ) of a passport photo, on the device.
   Nothing is uploaded and the photo is never stored. Check digits (ICAO 9303) decide whether a read is trusted. */
(function(){
  var W=[7,3,1];
  function val(c){ if(c==='<')return 0; var n=c.charCodeAt(0); if(n>=48&&n<=57)return n-48; if(n>=65&&n<=90)return n-55; return -1 }
  function chk(s){ var t=0; for(var i=0;i<s.length;i++){ var v=val(s[i]); if(v<0)return -1; t+=v*W[i%3] } return t%10 }
  var TO_NUM={O:'0',Q:'0',D:'0',I:'1',L:'1',Z:'2',S:'5',G:'6',B:'8'}, TO_ALPHA={'0':'O','1':'I','2':'Z','5':'S','6':'G','8':'B'};
  function num(s){ return s.split('').map(function(c){return TO_NUM[c]||c}).join('') }
  function alpha(s){ return s.split('').map(function(c){return TO_ALPHA[c]||c}).join('') }
  function clean(l){ return l.toUpperCase().replace(/[«‹〈\(\[\{]/g,'<').replace(/[\s]/g,'').replace(/[^A-Z0-9<]/g,'') }
  function fit(l){ return l.length>44?l.slice(0,44):(l+new Array(45-l.length).join('<')) }
  function ymd(s){ return {y:+s.slice(0,2),m:+s.slice(2,4),d:+s.slice(4,6)} }
  function parse(text){
    var lines=text.split(/\n+/).map(clean).filter(function(l){return l.length>=28});
    var l1=null,l2=null,i;
    for(i=0;i<lines.length;i++){ if(/^P[A-Z<]/.test(lines[i])&&lines[i].indexOf('<<')>0){ l1=lines[i]; l2=lines[i+1]||null; break } }
    if(!l1){ // line 2 alone is enough for most fields
      for(i=0;i<lines.length;i++){ if(/^[A-Z0-9<]{9}[0-9][A-Z<]{3}[0-9]{6}/.test(lines[i])){ l2=lines[i]; break } }
    }
    if(!l2) return null;
    l2=fit(l2);
    var docNo=l2.slice(0,9), docChk=l2[9], nat=alpha(l2.slice(10,13)), dob=num(l2.slice(13,19)), dobChk=l2[19], exp=num(l2.slice(21,27)), expChk=num(l2[27]);
    var SW={O:'0','0':'O',I:'1','1':'I',B:'8','8':'B',S:'5','5':'S',Z:'2','2':'Z'};
    if(chk(docNo)!==+num(docChk)){ for(var k=0;k<9;k++){ var c=docNo[k]; if(SW[c]){ var t=docNo.slice(0,k)+SW[c]+docNo.slice(k+1); if(chk(t)===+num(docChk)){docNo=t;break} } } }
    var docOk=chk(docNo)===+num(docChk), expOk=chk(exp)===+expChk, dobOk=chk(dob)===+num(dobChk);
    var out={docNo:docNo.replace(/</g,''),nat:nat,expiry:null,ok:{doc:docOk,exp:expOk,dob:dobOk},surname:'',given:''};
    var e=ymd(exp); if(e.m>=1&&e.m<=12&&e.d>=1&&e.d<=31){ out.expiry='20'+exp.slice(0,2)+'-'+exp.slice(2,4)+'-'+exp.slice(4,6) }
    if(l1){ l1=fit(l1); var nm=alpha(l1.slice(5)).split('<<'); out.surname=(nm[0]||'').replace(/</g,' ').trim(); out.given=(nm[1]||'').replace(/</g,' ').trim().split(' ')[0]||'' }
    out.trusted=docOk&&expOk;
    return out;
  }
  function loadImage(file){ return new Promise(function(res,rej){ var u=URL.createObjectURL(file),im=new Image(); im.onload=function(){URL.revokeObjectURL(u);res(im)}; im.onerror=function(){rej(new Error('img'))}; im.src=u }) }
  function prep(im,frac){ // grayscale + contrast stretch on the bottom `frac` of the photo
    var w=im.naturalWidth,h=im.naturalHeight,sy=Math.floor(h*(1-frac)),sh=h-sy,sc=Math.min(2,1800/w),cw=Math.round(w*sc),ch=Math.round(sh*sc);
    var c=document.createElement('canvas');c.width=cw;c.height=ch;var x=c.getContext('2d');x.drawImage(im,0,sy,w,sh,0,0,cw,ch);
    var d=x.getImageData(0,0,cw,ch),p=d.data,lo=255,hi=0,i,g;
    for(i=0;i<p.length;i+=4){g=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)|0;p[i]=p[i+1]=p[i+2]=g;if(g<lo)lo=g;if(g>hi)hi=g}
    var r=Math.max(1,hi-lo);for(i=0;i<p.length;i+=4){g=((p[i]-lo)*255/r)|0;p[i]=p[i+1]=p[i+2]=g}
    x.putImageData(d,0,0);return c;
  }
  var worker=null;
  function base(){ return new URL('../assets/ocr/',location.href).href }
  async function getWorker(onp){
    if(worker)return worker;
    worker=await Tesseract.createWorker('eng',1,{workerPath:base()+'worker.min.js',corePath:base(),langPath:base(),gzip:true,workerBlobURL:false,logger:function(m){onp&&m&&typeof m.progress==='number'&&onp(m.status,m.progress)}});
    await worker.setParameters({tessedit_char_whitelist:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<',preserve_interword_spaces:'0',tessedit_pageseg_mode:'6'});
    return worker;
  }
  async function read(file,onp){
    var im=await loadImage(file),w=await getWorker(onp),best=null;
    for(var f of [0.4,1]){
      var r=await w.recognize(prep(im,f)),p=parse(r.data.text||'');
      if(p&&(!best||(p.trusted&&!best.trusted)||(!best.docNo&&p.docNo)))best=p;
      if(best&&best.trusted)break;
    }
    return best;
  }
  window.KPTCScan={read:read,parse:parse,chk:chk};
})();
