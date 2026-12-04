/* أتكلم — language pages */
(function(){
  'use strict';
  var root=document.getElementById('lg-root'); if(!root||!window.ATK_LANGS) return;
  var LANGS=window.ATK_LANGS, code=(new URLSearchParams(location.search).get('l')||'').toLowerCase();
  var L=null; for(var i=0;i<LANGS.length;i++) if(LANGS[i].c===code) L=LANGS[i];
  var SVG='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3z"/><path d="M16.5 8.6a4.5 4.5 0 0 1 0 6.8l-1-1.2a3.2 3.2 0 0 0 0-4.4l1-1.2z"/><path d="M18.8 6a8 8 0 0 1 0 12l-1-1.2a6.6 6.6 0 0 0 0-9.6l1-1.2z"/></svg>';
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function setHead(t,l){document.getElementById('lg-title').textContent=t;document.getElementById('lg-lede').textContent=l;document.getElementById('lg-crumb').textContent=t.replace(/^.*؟ /,'');document.title=t+' — أتكلم';}
  if(!L){ setHead('اللغة مش موجودة','اختار لغة من صفحة اللغات.'); root.innerHTML='<a class="btn btn-primary" href="languages.html">كل اللغات</a>'; return; }
  var tag='<span class="lg-nat" dir="auto">'+esc(L.nat)+'</span>';
  if(!L.ready){
    setHead(L.ar,'');
    document.getElementById('lg-lede').innerHTML='اللغة '+esc(L.ar)+' ('+esc(L.nat)+') قريباً على أتكلم.';
    root.innerHTML='<div class="tip" style="margin-bottom:18px"><strong>قريباً.</strong> محتوى اللغة دي لسه متجهزش، ومش هنعرض كلمات أو جمل غير مراجعة. الأقسام الأربعة هتظهر هنا لما تبقى جاهزة.</div><div class="chips lg-tabs"><span class="chip lg-off">قاموس <small>قريباً</small></span><span class="chip lg-off">كلمات <small>قريباً</small></span><span class="chip lg-off">جمل <small>قريباً</small></span><span class="chip lg-off">محادثات <small>قريباً</small></span></div><p><a class="btn btn-ghost" href="languages.html">رجوع لكل اللغات</a></p>';
    return;
  }
  var n=L.n, fmt=function(x){return x.toLocaleString('en-US');};
  setHead(L.ar,'قاموس فيه '+fmt(n.dict)+' كلمة بمعانيها العربية، و'+n.words+' كلمة مختارة بالمواضيع، و'+n.sents+' جملة، و'+n.dlgs+' محادثات.');
  var tabs=[['dict','قاموس'],['words','كلمات'],['sents','جمل'],['dlg','محادثات']];
  root.innerHTML='<div class="chips lg-tabs" role="tablist">'+tabs.map(function(t){return '<button type="button" class="chip" role="tab" data-tab="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div><div id="lg-panel"></div>'+
   '<p class="lg-note">القاموس مبني على بيانات <a href="https://www.wiktionary.org/" rel="noopener">Wiktionary</a> عبر <a href="https://kaikki.org/" rel="noopener">kaikki.org</a> (Wiktextract)، ومرخّص CC BY-SA 4.0. المعاني العربية مأخوذة من جداول الترجمة في Wiktionary وممكن يكون فيها أخطاء. «كلمات» و«جمل» و«محادثات» مكتوبة ومراجعة يدوياً.</p>';
  var panel=document.getElementById('lg-panel'), cur=null, data=null, dict=null, dictState='idle';
  function say(t,btn){ return '<button type="button" class="spk" data-say="'+esc(t)+'" data-lang="'+L.tts+'" aria-label="اسمع" title="اسمع">'+SVG+'</button>'; }
  function loadCur(cb){ if(data) return cb(); fetch('assets/lang/'+L.c+'.json').then(function(r){return r.json();}).then(function(d){data=d;cb();}).catch(function(){panel.innerHTML='<div class="tip">مقدرناش نحمّل المحتوى. جرّب تاني لما النت يرجع.</div>';}); }
  function rows(list){ return '<div class="table">'+list.map(function(w){return '<div class="row"><div class="en lg-t" dir="ltr">'+esc(w[0])+'</div><div class="pron">'+esc(w[1])+'</div><div class="ar">'+esc(w[2])+'</div>'+say(w[0])+'</div>';}).join('')+'</div>'; }
  function showWords(){ loadCur(function(){ var g=data.words; panel.innerHTML='<nav class="toc lg-toc" aria-label="المواضيع">'+g.map(function(x,i){return '<a href="#t'+i+'">'+esc(x.t)+' <span class="lg-cnt">('+x.r.length+')</span></a>';}).join('')+'</nav>'+g.map(function(x,i){return '<section id="t'+i+'" style="padding:16px 0"><h2 class="cat">'+esc(x.t)+'</h2>'+rows(x.r)+'</section>';}).join(''); }); }
  function showSents(){ loadCur(function(){ var g=data.sents; panel.innerHTML=g.map(function(x){return '<section style="padding:12px 0">'+(g.length>1?'<h2 class="cat">'+esc(x.t)+'</h2>':'')+'<div class="phrases">'+x.r.map(function(w){return '<div class="phrase"><div class="en lg-t" dir="ltr">'+esc(w[0])+'</div><div class="pron">'+esc(w[1])+'</div><div class="ar">'+esc(w[2])+'</div>'+say(w[0])+'</div>';}).join('')+'</div></section>';}).join(''); }); }
  function showDlg(){ loadCur(function(){ panel.innerHTML=data.dlgs.map(function(d){ var who={},k=0; return '<div class="convo"><h3>'+esc(d.title)+'</h3>'+d.lines.map(function(l){ if(!(l[0] in who)) who[l[0]]=(k++)%2; return '<div class="bubble'+(who[l[0]]?' b':'')+'"><div class="av">'+esc(l[0].slice(0,1))+'</div><div class="body"><div class="who">'+esc(l[0])+'</div><div class="en lg-t" dir="ltr" style="text-align:start">'+esc(l[1])+'</div><div class="pron">'+esc(l[2])+'</div><div class="ar">'+esc(l[3])+'</div><div class="acts">'+say(l[1])+'</div></div></div>';}).join('')+'</div>';}).join(''); }); }
  /* dictionary */
  var AR=/[\u064B-\u065F\u0670\u0640]/g;
  function normAr(s){return s.replace(AR,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي');}
  function normT(s){return s.replace(/\u0301/g,'').toLowerCase();}
  var ART=/^(der|die|das) /;
  var POSN={n:'اسم',v:'فعل',a:'صفة',d:'ظرف',p:'حرف جر',r:'ضمير',c:'أداة ربط',i:'تعجب',u:'رقم',f:'عبارة',t:'أداة',l:'أداة',x:''};
  function buildDict(cb){
    if(dict) return cb();
    dictState='loading';
    var p1=new Promise(function(res){loadCur(res);});
    var p2=fetch('assets/dict/dict-'+L.c+'.json').then(function(r){return r.json();});
    Promise.all([p1,p2]).then(function(v){
      var raw=v[1], out=[], seen={};
      data.words.forEach(function(g){g.r.forEach(function(w){ var bare=normT(w[0].replace(ART,'')); seen[bare]=1; out.push({t:w[0],art:'',pr:w[1],ar:w[2],en:'',pos:'',cur:1,nt:bare,na:normAr(w[2]),ne:''}); });});
      raw.forEach(function(e){ var nt=normT(e[0]); if(seen[nt]) return; out.push({t:e[0],art:e[1],pr:e[2],ar:e[3],en:e[4],pos:e[5],cur:0,nt:nt,na:normAr(e[3]),ne:e[4].toLowerCase()}); });
      dict=out; dictState='ready'; cb();
    }).catch(function(){ dictState='idle'; panel.innerHTML='<div class="tip">مقدرناش نحمّل القاموس. جرّب تاني لما النت يرجع.</div>'; });
  }
  function showDict(){
    panel.innerHTML='<div class="lg-search"><input id="lg-q" type="search" autocomplete="off" placeholder="اكتب كلمة بالعربي أو بـ'+esc(L.ar.replace(/^ال/,''))+'…" aria-label="ابحث في القاموس"><div id="lg-meta" class="lg-meta">بنحمّل القاموس (حوالي 2 ميجا)…</div></div><div id="lg-res"></div>';
    var q=document.getElementById('lg-q'), res=document.getElementById('lg-res'), meta=document.getElementById('lg-meta'), shown=60, timer=null;
    function render(){
      var s=q.value.trim();
      if(!dict) return;
      if(!s){ meta.textContent=fmt(dict.length)+' كلمة في القاموس. اكتب عشان تدوّر.'; res.innerHTML=''; return; }
      var isAr=/[\u0600-\u06FF]/.test(s), ns=isAr?normAr(s):normT(s).replace(ART,''), hits=[];
      for(var i=0;i<dict.length;i++){
        var e=dict[i], r=-1;
        if(isAr){
          if(e.na.indexOf(ns)<0) continue;
          var ps=e.na.split(' ، ');
          for(var k=0;k<ps.length;k++){ var pj=ps[k].indexOf(ns), pr=-1;
            if(pj===0) pr=(ps[k].length===ns.length)?(k===0?0:1):2;
            else if(pj>0) pr=(ps[k].charAt(pj-1)===' ')?3:4;
            if(pr>=0&&(r<0||pr<r)) r=pr; }
        } else {
          var f=e.nt, j=f.indexOf(ns);
          if(j===0) r=(f.length===ns.length)?0:2;
          else if(j>0) r=(f.charAt(j-1)===' ')?3:4;
          else if(e.ne&&e.ne.indexOf(ns)>=0) r=5;
        }
        if(r>=0) hits.push([r,e.cur?0:1,e]);
      }
      hits.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]||a[2].t.length-b[2].t.length;});
      meta.textContent=hits.length?('لقينا '+fmt(hits.length)+' نتيجة'+(hits.length>shown?' (بنعرض أول '+shown+')':'')):'مفيش نتيجة. جرّب كتابة تانية.';
      var h='<div class="table">'+hits.slice(0,shown).map(function(x){var e=x[2]; var pos=POSN[e.pos]||''; return '<div class="row"><div class="en lg-t" dir="ltr">'+(e.art?'<span class="lg-art">'+e.art+'</span> ':'')+esc(e.t)+(e.cur?' <span class="lg-badge ok sm">مختارة</span>':'')+'</div><div class="pron">'+esc(e.pr)+'</div><div class="ar">'+esc(e.ar)+(e.en||pos?'<small class="lg-sub">'+esc(e.en)+(e.en&&pos?' · ':'')+pos+'</small>':'')+'</div>'+say((e.art?e.art+' ':'')+e.t)+'</div>';}).join('')+'</div>';
      if(hits.length>shown) h+='<p style="text-align:center"><button type="button" class="btn btn-ghost btn-sm" id="lg-more">عرض المزيد</button></p>';
      res.innerHTML=h;
      var m=document.getElementById('lg-more'); if(m) m.onclick=function(){shown+=120;render();};
    }
    q.addEventListener('input',function(){shown=60;clearTimeout(timer);timer=setTimeout(render,120);});
    buildDict(function(){ if(cur==='dict'){ render(); q.focus({preventScroll:true}); } });
  }
  function go(t){
    cur=t; var bs=root.querySelectorAll('.lg-tabs .chip'); for(var i=0;i<bs.length;i++){var on=bs[i].getAttribute('data-tab')===t; bs[i].classList.toggle('on',on); bs[i].setAttribute('aria-selected',on?'true':'false');}
    if(t==='dict') showDict(); else if(t==='words') showWords(); else if(t==='sents') showSents(); else showDlg();
  }
  root.querySelector('.lg-tabs').addEventListener('click',function(e){var b=e.target.closest('[data-tab]'); if(!b) return; history.replaceState(null,'','#'+b.getAttribute('data-tab')); go(b.getAttribute('data-tab'));});
  var h=(location.hash||'').replace('#',''); go(/^(dict|words|sents|dlg)$/.test(h)?h:'dict');
})();
