/* أتكلم — language pages */
(function(){
  'use strict';
  var root=document.getElementById('lg-root'); if(!root||!window.ATK_LANGS) return;
  var LANGS=window.ATK_LANGS, code=((window.ATK_FORCE_LANG||new URLSearchParams(location.search).get('l'))||'').toLowerCase();
  var L=null; for(var i=0;i<LANGS.length;i++) if(LANGS[i].c===code) L=LANGS[i];
  var SVG='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3z"/><path d="M16.5 8.6a4.5 4.5 0 0 1 0 6.8l-1-1.2a3.2 3.2 0 0 0 0-4.4l1-1.2z"/><path d="M18.8 6a8 8 0 0 1 0 12l-1-1.2a6.6 6.6 0 0 0 0-9.6l1-1.2z"/></svg>';
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function lsGet(k,d){ try{ var v=window.localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
  function lsSet(k,v){ try{ window.localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
  function setHead(t,l){document.getElementById('lg-title').textContent=t;document.getElementById('lg-lede').textContent=l;document.getElementById('lg-crumb').textContent=t.replace(/^.*؟ /,'');document.title=t+' — أتكلم';}
  function arCount(n,one,dual,plur,sing){ n=Number(n)||0; if(n===1) return one; if(n===2) return dual; var m=n%100; if(m>=3&&m<=10) return fmt(n)+' '+plur; return fmt(n)+' '+sing; }
  if(!L){ setHead('اللغة غير متاحة','اختار لغة من صفحة اللغات.'); root.innerHTML='<a class="btn btn-primary" href="languages.html">كل اللغات</a>'; return; }
  if(!L.ready){
    setHead(L.ar,'');
    document.getElementById('lg-lede').innerHTML='اللغة '+esc(L.ar)+' ('+esc(L.nat)+') قريباً على أتكلم.';
    root.innerHTML='<div class="tip" style="margin-bottom:18px"><strong>قريباً.</strong> محتوى هذه اللغة لم يُجهَّز بعد، ولن نعرض كلمات أو جملاً غير مراجعة. ستظهر الأقسام الأربعة هنا حين تصبح جاهزة.</div><div class="chips lg-tabs"><span class="chip lg-off">قاموس <small>قريباً</small></span><span class="chip lg-off">كلمات <small>قريباً</small></span><span class="chip lg-off">جمل <small>قريباً</small></span><span class="chip lg-off">محادثات <small>قريباً</small></span></div><p><a class="btn btn-ghost" href="languages.html">رجوع لكل اللغات</a></p>';
    return;
  }

  var n=L.n, fmt=function(x){return x.toLocaleString('en-US');};
  var AR=/[\u064B-\u065F\u0670\u0640]/g;
  function normAr(s){return s.replace(AR,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي');}
  function normT(s){return s.replace(/\u0301/g,'').toLowerCase();}
  var ART=/^(der|die|das) /;
  var POSN={n:'اسم',v:'فعل',a:'صفة',d:'ظرف',p:'حرف جر',r:'ضمير',c:'أداة ربط',i:'تعجب',u:'رقم',f:'عبارة',t:'أداة',l:'أداة',x:''};
  var ALPHA={en:'ABCDEFGHIJKLMNOPQRSTUVWXYZ',de:'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ',ru:'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'};
  var LVCODES=['A1','A2','B1','B2','C1','C2','N'];
  var CARDCODES=['A1','A2','B1','B2','C1','C2'];
  var LVNAME={A1:'مبتدئ أول',A2:'مبتدئ',B1:'متوسط',B2:'متوسط متقدم',C1:'متقدم',C2:'إتقان',N:'كلمات نادرة'};
  var LVNOTE={es:"كيف قُسمت المستويات في الإسبانية: لا توجد بعد قائمة مفردات رسمية نعتمدها لهذه اللغة، فالمستويات هنا تقدير منّا حسب شيوع الكلمة وموضوعها (أساسيات المحادثة أولاً ثم الحياة اليومية ثم العمل والدراسة ثم المستويات المتقدمة)، وليست مأخوذة من قائمة مرجعية. والكلمات المختارة والجمل والمحادثات مكتوبة ومراجَعة يدوياً.",en:"كيف قُسمت المستويات: كل كلمة موجودة في قائمة Oxford 3000/5000 أخذت مستواها من القائمة نفسها (oxfordlearnersdictionaries.com/wordlists/oxford3000-5000)، وهي المرجع عند أي اختلاف. والكلمات التي ليست في القائمة مستوىها تقدير من تكرارها في الكلام اليومي، لا من قائمة مرجعية، وتظهر بعدها علامة ~ في صف الكلمة. وما لا مستوى له يبقى في القاموس دون مستوى.",de:"كيف قُسمت المستويات في الألمانية: كل كلمة في قوائم Goethe-Institut الرسمية (Wortlisten A1 و A2 و B1) أخذت مستواها من القائمة نفسها. والبقية موزّعة على نطاقات تكرار من قائمة مبنية على OpenSubtitles 2018 (github.com/hermitdave/FrequencyWords): A1 أول 600 كلمة، A2 من 601 إلى 1500، B1 من 1501 إلى 3000، B2 من 3001 إلى 5000، C1 من 5001 إلى 8000، C2 من 8001 إلى آخر القائمة، وتظهر بعد هذه الكلمات علامة ~. ولم نجد على موقع Goethe قائمة مفردات رسمية لمستوى B2 (قوائمه المنشورة تنتهي عند B1)، فكل ما هو B2 هنا من التكرار. وما ليس في أي قائمة يبقى دون مستوى.",ru:"كيف قُسمت المستويات في الروسية: من «Новый частотный словарь русской лексики» (Ляшевская و Шаров، dict.ruslang.ru) وفيه 19,816 كلمة مرتبة بالتكرار: A1 أول 600 كلمة، A2 من 601 إلى 1500، B1 من 1501 إلى 3000، B2 من 3001 إلى 5000، C1 من 5001 إلى 8000، C2 من 8001 إلى آخر القائمة. وكل كلمة ليست في القائمة تبقى دون مستوى."};
  var PER=120;

  var data=null, dict=null, rawLen=0, groups=null, letters=null, cur='dict', scrollFns=[];
  var mem=lsGet('atk.dict.mem.'+L.c,{});
  if(!mem||typeof mem!=='object'||Array.isArray(mem)) mem={};
  var FIX=lsGet('atk.fix.'+L.c,{});
  if(!FIX||typeof FIX!=='object'||Array.isArray(FIX)) FIX={};
  var curLv=lsGet('atk.lv.'+L.c,null);
  if(curLv&&!LVNAME[curLv]) curLv=null;
  var urlLv=(new URLSearchParams(location.search).get('lv')||'').toUpperCase();
  if(LVNAME[urlLv]) curLv=urlLv;
  if(curLv==='N') curLv=null;

  function saveMem(){ lsSet('atk.dict.mem.'+L.c,mem); }
  function saveFix(){ lsSet('atk.fix.'+L.c,FIX); paintFixCount(); }
  function fixN(){ return Object.keys(FIX).length; }
  function paintFixCount(){ var b=document.getElementById('lg-fixbtn'); if(!b) return; var n=fixN(); b.innerHTML='تصحيحاتي <b>'+fmt(n)+'</b>'; b.classList.toggle('on',n>0); }
  function editBtn(k,f,p,a,lab,isTitle){
    var has=!!FIX[k];
    return '<button type="button" class="lg-ed-btn'+(has?' on':'')+'" data-ek="'+esc(k)+'" data-ef="'+esc(f||'')+'" data-ep="'+esc(p||'')+'" data-ea="'+esc(a||'')+'" data-el="'+esc(lab||'')+'"'+(isTitle?' data-et="1"':'')+' aria-label="عدّل" title="عدّل">'+(has?'✓':'✎')+'</button>';
  }
  function lvMemCount(k){ var c=0; if(!dict) return 0; for(var i=0;i<dict.length;i++){ var e=dict[i]; if(e.lv===k && mem[e.nt+'|'+e.ar]) c++; } return c; }
  function byLv(x){ return !curLv || x.lv===curLv; }

  function dictClause(){
    if(!HASDICT) return '';
    var heads=fmt(rawLen||n.dict), browsed=(dict&&dict.length)||0;
    var s='قاموس فيه '+heads+' كلمة بمعانيها العربية';
    if(browsed && browsed!==Number(heads)) return s+'، وتبويب القاموس يعرض '+fmt(browsed)+' مدخلاً (كلمات القاموس مع كلمات المواضيع المختارة)، و';
    return s+'، و';
  }
  var HASDICT=(n.dict||0)>0;
  setHead(L.ar,dictClause()+arCount(n.words,'كلمة مختارة بالمواضيع','كلمتان مختارتان بالمواضيع','كلمات مختارة بالمواضيع','كلمة مختارة بالمواضيع')+'، و'+arCount(n.sents,'جملة واحدة','جملتان','جمل','جملة')+'، و'+arCount(n.dlgs,'محادثة واحدة','محادثتان','محادثات','محادثة')+'.');
  var tabs=(HASDICT?[['dict','قاموس']]:[]).concat([['words','كلمات'],['sents','جمل'],['dlg','محادثات']]);
  root.innerHTML='<section id="lg-levels" class="lg-levels"></section>'+
    '<div class="chips lg-tabs" role="tablist">'+tabs.map(function(t){return '<button type="button" class="chip" role="tab" data-tab="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div><div id="lg-panel"></div>'+
    (HASDICT?'<p class="lg-note">القاموس مبني على بيانات <a href="https://www.wiktionary.org/" rel="noopener">Wiktionary</a> عبر <a href="https://kaikki.org/" rel="noopener">kaikki.org</a> (Wiktextract)، ومرخّص CC BY-SA 4.0. المعاني العربية مأخوذة من جداول الترجمة في Wiktionary وقد تحوي أخطاء. تقسيم المستويات مبني على تكرار الكلمة في الكلام اليومي (قوائم تكرار مفتوحة المصدر) — أي أنه تقريبي ويبدأ بالأشيع. «كلمات» و«جمل» و«محادثات» مكتوبة ومراجَعة يدوياً.</p>':'<p class="lg-note">القاموس الكبير لهذه اللغة قيد الإعداد ولم يُنشر بعد، لأننا لا ننشر معاني غير مضمونة. الكلمات المختارة والجمل والمحادثات أدناه مكتوبة ومراجَعة يدوياً وهي المرجع الآن.</p>');
  var panel=document.getElementById('lg-panel');
  var fbtn=document.createElement('button'); fbtn.type='button'; fbtn.className='chip lg-fixbtn'; fbtn.id='lg-fixbtn';
  root.querySelector('.lg-tabs').appendChild(fbtn); paintFixCount(); fbtn.addEventListener('click',function(){ openFixPanel(); });

  function say(t){ return '<button type="button" class="spk" data-say="'+esc(t)+'" data-lang="'+L.tts+'" aria-label="اسمع" title="اسمع">'+SVG+'</button>'; }
  function realCounts(){ if(!data||!data.levels) return; var w=0,s=0,d=0,k;
    for(k in data.levels){ w+=data.levels[k].w||0; s+=data.levels[k].s||0; d+=data.levels[k].d||0; }
    var lead=dictClause();
    setHead(L.ar,lead+arCount(w,'كلمة مختارة بالمواضيع','كلمتان مختارتان بالمواضيع','كلمات مختارة بالمواضيع','كلمة مختارة بالمواضيع')+'، و'+arCount(s,'جملة واحدة','جملتان','جمل','جملة')+'، و'+arCount(d,'محادثة واحدة','محادثتان','محادثات','محادثة')+'.'); }
  function loadCur(cb){ if(data){cb();realCounts();return;}
    function ok(d){ data=d; cb(); realCounts(); }
    function fail(){ panel.innerHTML='<div class="tip">تعذّر تحميل المحتوى. حاول مرة أخرى عند عودة الاتصال.</div>'; }
    function get(u){ return fetch(u).then(function(r){ if(!r.ok) throw new Error('404'); return r.json(); }); }
    get('assets/lang/'+L.c+'.json').then(ok).catch(function(){
      /* big languages ship as three parts so each stays small enough to publish */
      Promise.all(['1','2','3'].map(function(k){ return get('assets/lang/'+L.c+'-'+k+'.json'); })).then(function(parts){
        var d={words:[],sents:[],dlgs:[],levels:{},lvstr:'',estr:''};
        parts.forEach(function(p){ for(var k in p){ if(k==='words'||k==='sents'||k==='dlgs'){ d[k]=d[k].concat(p[k]); } else { d[k]=p[k]; } } });
        ok(d);
      }).catch(fail);
    });
  }

  /* ---------- levels ---------- */
  function renderLevels(){
    var host=document.getElementById('lg-levels'); if(!host) return;
    if(!data){ host.innerHTML=''; return; }
    var lv=data.levels||{};
    function statsTxt(x){ return arCount(x.w,'كلمة مختارة واحدة','كلمتان مختارتان','كلمات مختارة','كلمة مختارة')+' · '+arCount(x.s,'جملة واحدة','جملتان','جمل','جملة')+' · '+arCount(x.d,'محادثة واحدة','محادثتان','محادثات','محادثة'); }
    function stats(x){ return '<span>'+arCount(x.w,'كلمة مختارة واحدة','كلمتان مختارتان','كلمات مختارة','كلمة مختارة')+'</span><span>'+arCount(x.s,'جملة واحدة','جملتان','جمل','جملة')+'</span><span>'+arCount(x.d,'محادثة واحدة','محادثتان','محادثات','محادثة')+'</span>'; }
    function card(k){
      var x=lv[k]||{w:0,s:0,d:0,dict:0}, tot=x.w+x.dict, got=lvMemCount(k), pct=tot?Math.min(100,Math.round(got*100/tot)):0;
      var thin=(!x.s&&!x.d)?'<span class="lg-lv-thin">'+(HASDICT?('لا توجد جمل ولا محادثات في هذا المستوى بعد — القاموس فيه '+fmt(x.dict)+' كلمة'):'لا توجد جمل ولا محادثات في هذا المستوى بعد')+'</span>':'';
      return '<button type="button" class="lg-lv'+(curLv===k?' on':'')+'" data-lv="'+k+'" aria-pressed="'+(curLv===k?'true':'false')+'">'+
        '<span class="lg-lv-top"><span class="lg-lv-code">'+k+'</span><span class="lg-lv-name">'+LVNAME[k]+'</span></span>'+
        '<span class="lg-lv-stats">'+stats(x)+'</span>'+
        (HASDICT?'<span class="lg-lv-dict">قاموس '+fmt(x.dict)+' كلمة</span>':'')+thin+
        '<span class="lg-lv-bar" aria-hidden="true"><i style="width:'+pct+'%"></i></span>'+
        '<span class="lg-lv-pct">حفظت '+fmt(got)+' من '+fmt(tot)+'</span></button>';
    }
    var a1=lv.A1||{w:0,s:0,d:0,dict:0};
    var start='<button type="button" class="lg-start-box'+(curLv==='A1'?' on':'')+'" data-lv="A1" aria-pressed="'+(curLv==='A1'?'true':'false')+'">'+
      '<span class="lg-start-q">هل تبدأ من الصفر؟</span>'+
      '<span class="lg-start-cta">اضغط هنا <span aria-hidden="true">←</span></span>'+
      '<span class="lg-start-sub">سنبدأ بك من أول مستوى (A1): '+statsTxt(a1)+'، وقاموس '+fmt(a1.dict)+' كلمة.</span></button>';
    var chosen=curLv?('المستوى المختار الآن: <b>'+curLv+' — '+LVNAME[curLv]+'</b>. يمكنك تغييره في أي وقت دون أن تفقد ما حفظته.'):'لم تختر مستوى بعد، فكل المستويات ظاهرة أدناه. اختر مستواك وسنتذكر اختيارك في الزيارة القادمة.';
    host.innerHTML='<div class="lg-lv-head"><h2>المستويات</h2><p>كل مستوى على حدة: كلمات وجمل ومحادثات وقاموس. كل المستويات مفتوحة، واختيارك يُحفظ.</p></div>'+
      '<div class="lg-start"><div class="lg-start-col">'+start+'</div>'+
      '<div class="lg-start-col"><div class="lg-start-h">أو اختر مستواك<span>إن لم تكن مبتدئاً، فانتقل إلى المستوى الذي يناسبك — من A2 إلى C2.</span></div>'+
      '<div class="lg-lv-grid">'+CARDCODES.map(card).join('')+'</div></div></div>'+
      '<p class="lg-lv-all"><button type="button" class="chip'+(curLv?'':' on')+'" data-lv="">كل المستويات</button><span class="lg-lv-hint">'+chosen+'</span></p>'+
      (LVNOTE[L.c]?'<p class="lg-lv-hint lg-lv-note">'+LVNOTE[L.c]+'</p>':'');
    host.onclick=function(ev){ var b=ev.target.closest('[data-lv]'); if(!b) return; setLv(b.getAttribute('data-lv')||null); };
  }
  function setLv(k){
    curLv=k||null; lsSet('atk.lv.'+L.c,curLv); renderLevels(); go(cur);
    var t=document.querySelector('.lg-tabs'); if(t) t.scrollIntoView({block:'start'});
  }

  /* ---------- curated tabs ---------- */
  function rows(list){ return '<div class="table">'+list.map(function(w){
    var k='w|'+w[0], f=FIX[k]||{}, t=f.t||w[0], pr=f.pr||w[1], ar=f.ar||w[2];
    return '<div class="row lg-row'+(FIX[k]?' lg-fixed':'')+'"><div class="ar">'+esc(ar)+'</div><div class="act">'+say(t)+editBtn(k,t,pr,ar,w[0])+'</div><div class="lg-wl"><div class="en lg-t" dir="ltr">'+esc(t)+'</div><div class="pron" dir="ltr">'+esc(pr)+'</div></div></div>';
  }).join('')+'</div>'; }
  function lvEmpty(what){ return '<div class="tip">لا توجد '+what+' في مستوى '+(curLv||'')+' بعد. اختر مستوى آخر من الأعلى، أو <button type="button" class="btn btn-ghost btn-sm" id="lg-clear">اعرض كل المستويات</button></div>'; }
  function bindClear(){ var b=document.getElementById('lg-clear'); if(b) b.onclick=function(){ setLv(null); }; }
  function browseHostHtml(tag){
    return '<div class="lg-toolbar"><button type="button" class="lg-mem lg-hide" aria-pressed="false">إخفاء المحفوظة</button><span class="lg-memc lg-memcount"></span></div>'+
      '<nav class="lg-alpha" aria-label="حروف اللغة" hidden></nav><div class="lg-pos" hidden></div><div class="lg-res"></div>';
  }
  function showWords(){
    loadCur(function(){ renderLevels(); var g=data.words.filter(byLv);
      panel.innerHTML=(g.length?('<nav class="toc lg-toc" aria-label="المواضيع">'+g.map(function(x,i){return '<a href="#t'+i+'">'+esc(x.t)+' <span class="lg-cnt">('+x.r.length+')</span></a>';}).join('')+'</nav>'+g.map(function(x,i){return '<section id="t'+i+'" style="padding:16px 0"><h2 class="cat">'+esc(x.t)+' <span class="lg-badge sm">'+x.lv+'</span></h2>'+rows(x.r)+'</section>';}).join('')):lvEmpty('كلمات مختارة'))+
        (HASDICT?('<section class="lg-morewords" style="padding:26px 0 6px"><h2 class="cat">باقي كلمات القاموس <span class="lg-badge sm">'+(curLv||'كل المستويات')+'</span></h2>'+
        '<p class="lg-meta">بعد الكلمات المختارة، هذه كل كلمات القاموس'+(curLv?' في المستوى ده':'')+' — نفس التصفح بالحروف، وتُحمَّل الكلمات تدريجياً مع النزول.</p>'+
        '<div id="lg-wbrowse">'+browseHostHtml()+'</div></section>'):'');
      bindClear();
      if(HASDICT) buildDict(function(){ if(cur==='words') browseInto(document.getElementById('lg-wbrowse'),'words'); });
    });
  }
  function showSents(){ loadCur(function(){ renderLevels(); var g=data.sents.filter(byLv);
panel.innerHTML=g.length?g.map(function(x){return '<section style="padding:12px 0"><h2 class="cat">'+esc(x.t)+' <span class="lg-badge sm">'+x.lv+'</span></h2><div class="phrases">'+x.r.map(function(w){var k='w|'+w[0], f=FIX[k]||{}, t=f.t||w[0], pr=f.pr||w[1], ar=f.ar||w[2];return '<div class="phrase lg-phrase'+(FIX[k]?' lg-fixed':'')+'"><div class="ar">'+esc(ar)+'</div><div class="act">'+say(t)+editBtn(k,t,pr,ar,w[0])+'</div><div class="lg-wl"><div class="en lg-t" dir="ltr">'+esc(t)+'</div><div class="pron" dir="ltr">'+esc(pr)+'</div></div></div>';}).join('')+'</div></section>';}).join(''):lvEmpty('جمل');
    bindClear(); }); }
  function showDlg(){
    loadCur(function(){
      renderLevels();
      var all=data.dlgs.filter(byLv);
      var sits=[]; all.forEach(function(x){ var s=x.sit||x.title; if(sits.indexOf(s)<0) sits.push(s); });
      var shown=8, sit='';
      panel.innerHTML='<div class="lg-dhead"><div class="lg-meta" id="lg-dmeta"></div></div>'+
        '<div class="chips lg-sit" role="group" aria-label="المواقف"><button type="button" class="chip on" data-sit="">كل المواقف</button>'+
        sits.map(function(s){return '<button type="button" class="chip" data-sit="'+esc(s)+'">'+esc(s)+'</button>';}).join('')+'</div>'+
        '<div id="lg-dwrap"></div>';
      var wrap=document.getElementById('lg-dwrap'), meta=document.getElementById('lg-dmeta');
      function list(){ return sit?all.filter(function(x){return (x.sit||x.title)===sit;}):all; }
      function dlgHtml(d,idx){
        var tk='t|'+d.title, tf=FIX[tk]||{}, dtitle=tf.title||d.title, dsit=tf.sit||d.sit||'';
        var who={},k=0, rows='';
        d.lines.forEach(function(l,li){
          if(!(l[0] in who)) who[l[0]]=(k++)%2;
          var lk='l|'+d.title+'|'+li, lf=FIX[lk]||{}, ft=lf.t||l[1], fp=lf.pr||l[2], fa=lf.ar||l[3];
          rows+='<div class="bubble'+(who[l[0]]?' b':'')+(FIX[lk]?' lg-fixed':'')+'"><div class="av">'+esc(l[0].slice(0,1))+'</div><div class="body"><div class="who">'+esc(l[0])+'</div><div class="lg-bgrid"><div class="lg-bright"><div class="ar">'+esc(fa)+'</div><div class="acts">'+say(ft)+editBtn(lk,ft,fp,fa,l[0])+'</div></div><div class="lg-bleft"><div class="en lg-t" dir="ltr">'+esc(ft)+'</div><div class="pron" dir="ltr">'+esc(fp)+'</div></div></div></div></div>';
        });
        var full=d.lines.map(function(l,li){ var lf=FIX['l|'+d.title+'|'+li]||{}; return '<li><div class="lg-fr" dir="ltr">'+esc(lf.t||l[1])+'</div><div class="lg-fa">'+esc(lf.ar||l[3])+'</div></li>';}).join('');
        return '<div class="convo lg-dlg" data-i="'+idx+'"><h3>'+esc(dtitle)+' <span class="lg-badge sm">'+d.lv+'</span>'+((dsit&&dsit!==dtitle)?' <span class="lg-sitlab">'+esc(dsit)+'</span>':'')+' '+editBtn(tk,dtitle,'',dsit,'عنوان المحادثة',true)+'</h3>'+
          '<div class="lg-dact"><button type="button" class="btn btn-ghost btn-sm" data-mode="full">قراءة كاملة</button><button type="button" class="btn btn-ghost btn-sm" data-play="1">اسمع المحادثة كلها</button></div>'+
          '<div class="lg-bubbles">'+rows+'</div><ol class="lg-full" hidden>'+full+'</ol></div>';
      }
      function render(){
        var arr=list(), slice=arr.slice(0,shown);
        meta.textContent=arCount(arr.length,'محادثة واحدة','محادثتان','محادثات','محادثة')+(curLv?' في مستوى '+curLv:'')+(sit?' — '+sit:'')+(arr.length>shown?' (نعرض أول '+shown+')':'');
        wrap.innerHTML=slice.map(dlgHtml).join('')+(arr.length>shown?'<p style="text-align:center;margin:14px 0"><button type="button" class="btn btn-ghost btn-sm" id="lg-dmore">عرض '+arCount(Math.min(8,arr.length-shown),'محادثة أخرى','محادثتان أخريان','محادثات أخرى','محادثة أخرى')+'</button></p>':'<p class="lg-meta" style="text-align:center">انتهت المحادثات — '+arCount(arr.length,'محادثة واحدة','محادثتان','محادثات','محادثة')+'.</p>');
        var m=document.getElementById('lg-dmore'); if(m) m.onclick=function(){ shown+=8; render(); };
      }
      /* ---- play a whole dialogue from the recorded clips: never the device voice ---- */
      var AQ = { man: null, packs: {} };
      function aqBase(){ return 'audio/' + L.c + '/'; }
      function aqManifest(){
        if(AQ.man) return Promise.resolve(AQ.man);
        return fetch(aqBase() + 'manifest.json').then(function(r){ if(!r.ok) throw new Error('404'); return r.json(); })
          .then(function(m){ AQ.man = m; return m; });
      }
      function aqPack(p){
        if(AQ.packs[p]) return Promise.resolve(AQ.packs[p]);
        return fetch(aqBase() + p).then(function(r){ if(!r.ok) throw new Error('404'); return r.text(); })
          .then(function(t){
            var byId = {}, arr = t.split('\n'), i, j, l;
            for(i=0;i<arr.length;i++){ l=arr[i]; if(!l) continue; j=l.indexOf(' '); byId[l.slice(0,j)] = l.slice(j+1); }
            AQ.packs[p] = byId; return byId;
          });
      }
      function aqUrl(e){
        return aqPack(e.p).then(function(byId){
          var b64 = byId[e.n]; if(!b64) throw new Error('no line');
          var bin = atob(b64), n = bin.length, u8 = new Uint8Array(n), i;
          for(i=0;i<n;i++) u8[i] = bin.charCodeAt(i);
          return URL.createObjectURL(new Blob([u8], {type:'audio/ogg'}));
        });
      }
      function playAll(d,btn){
        var label = btn.textContent, i = 0, lines = d.lines || [];
        btn.disabled = true; btn.textContent = 'بيتشغل…';
        function done(){ btn.disabled = false; btn.textContent = label; }
        /* only used for a language that ships no recordings at all, so nothing else breaks */
        function ttsAll(){
          if(!('speechSynthesis' in window)){ btn.disabled = false; btn.textContent = 'الصوت غير متاح هنا'; return; }
          window.speechSynthesis.cancel();
          (function next(){
            if(i >= lines.length){ done(); return; }
            var u = new SpeechSynthesisUtterance(lines[i][1]); u.lang = L.tts; u.rate = 0.92;
            u.onend = u.onerror = function(){ i++; next(); };
            window.speechSynthesis.speak(u);
          })();
        }
        aqManifest().then(function(man){
          (function step(){
            if(i >= lines.length){ done(); return; }
            var li = i, lf = FIX['l|' + d.title + '|' + li] || {}, text = lf.t || lines[li][1];
            i++;
            var e = man[text];
            if(!e){ step(); return; }   /* a line with no recording is skipped: no device voice here */
            aqUrl(e).then(function(url){
              var a = new Audio(url);
              a.onended = a.onerror = function(){ try{ URL.revokeObjectURL(url); }catch(err){} step(); };
              a.play().catch(function(){ step(); });
            }).catch(function(){ step(); });
          })();
        }).catch(function(){ i = 0; ttsAll(); });
      }
      wrap.addEventListener('click',function(ev){
        var t=ev.target.closest('.lg-dact [data-mode]');
        if(t){ var card=t.closest('.lg-dlg'), b=card.querySelector('.lg-bubbles'), f=card.querySelector('.lg-full');
          var showFull=f.hidden; f.hidden=!showFull; b.hidden=showFull; t.textContent=showFull?'رجوع للفقاعات':'قراءة كاملة'; return; }
        var p=ev.target.closest('[data-play]');
        if(p){ var c=p.closest('.lg-dlg'), d=list()[+c.getAttribute('data-i')]; if(d) playAll(d,p); }
      });
      panel.querySelector('.lg-sit').addEventListener('click',function(ev){
        var b=ev.target.closest('[data-sit]'); if(!b) return;
        sit=b.getAttribute('data-sit'); shown=8;
        var bs=panel.querySelectorAll('.lg-sit .chip'); for(var i=0;i<bs.length;i++) bs[i].classList.toggle('on', bs[i]===b);
        render();
      });
      var scrollFn=function(){
        if(!panel.offsetParent) return;
        var arr=list(); if(shown>=arr.length) return;
        if(window.innerHeight+window.pageYOffset>=document.documentElement.scrollHeight-700){ shown+=8; render(); }
      };
      scrollFns.push(scrollFn); window.addEventListener('scroll',scrollFn,{passive:true});
      render();
    });
  }

  /* ---------- dictionary data ---------- */
  function foldKey(s){
    var c=s.charAt(0);
    if(L.c==='de') c=c.replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss');
    if(L.c==='fr') c=c.replace(/[àâäå]/g,'a').replace(/ç/g,'c').replace(/[éèêë]/g,'e').replace(/[îï]/g,'i').replace(/[ôö]/g,'o').replace(/[ùûü]/g,'u').replace(/ÿ/g,'y').replace(/œ/g,'oe').replace(/æ/g,'ae');
    return c.toUpperCase().charAt(0);
  }
  function buildDict(cb){
    if(dict){ rebuildGroups(); return cb(); }
    var p1=new Promise(function(res){loadCur(res);});
    var p2=fetch('assets/dict/dict-'+L.c+'.json').then(function(r){return r.json();});
    Promise.all([p1,p2]).then(function(v){
      var raw=v[1], lvs=data.lvstr||'', estr=data.estr||'', out=[], seen={}, ptDict=(L.c==='pt'), seenFull={};
      rawLen=raw.length;
      try{ realCounts(); }catch(e){}
      data.words.forEach(function(g){g.r.forEach(function(w){ var bare=normT(w[0].replace(ART,'')), k='w|'+w[0], f=FIX[k]||{}; seen[bare]=1; if(ptDict) seenFull[normT(w[0])]=1; out.push({t:f.t||w[0],art:'',pr:(function(v){return /[\u0600-\u06FF]/.test(v||'')?'':(v||'');})(f.pr||w[1]),prAr:(function(v){return /[\u0600-\u06FF]/.test(v||'')?(v||''):'';})(f.pr||w[1]),ar:f.ar||w[2],en:'',pos:'',cur:1,lv:g.lv||'A2',nt:bare,na:normAr(f.ar||w[2]),ne:'',ok:k}); });});
      raw.forEach(function(e,i){ var nt=normT(e[0]); if(ptDict ? seenFull[normT((e[1]?e[1]+' ':'')+e[0])] : seen[nt]) return; var c=lvs.charAt(i)||'7', k='d|'+e[0], f=FIX[k]||{}; out.push({t:f.t||e[0],art:e[1],pr:f.pr||e[2],ar:f.ar||e[3],en:e[4],pos:e[5],prAr:e[6]||'',cur:0,lv:LVCODES[(parseInt(c,10)||7)-1],est:(estr.charAt(i)==='1'),nt:nt,na:normAr(f.ar||e[3]),ne:(e[4]||'').toLowerCase(),ok:k}); });
      var loc=L.c==='ru'?'ru':(L.c==='de'?'de':'en');
      out.sort(function(a,b){ return a.nt.localeCompare(b.nt,loc); });
      dict=out; rebuildGroups(); try{ realCounts(); }catch(e){} cb();
    }).catch(function(){ panel.innerHTML='<div class="tip">تعذّر تحميل القاموس. حاول مرة أخرى عند عودة الاتصال.</div>'; });
  }
  function rebuildGroups(){
    groups={};
    var src=curLv?dict.filter(function(e){return e.lv===curLv;}):dict;
    src.forEach(function(e){ var k=foldKey(e.nt); (groups[k]||(groups[k]=[])).push(e); });
    var order=(ALPHA[L.c]||ALPHA.en).split('');
    var extra=Object.keys(groups).filter(function(k){ return order.indexOf(k)<0; }).sort();
    letters=order.concat(extra);
  }

  /* ---------- browse UI (used by قاموس and كلمات) ---------- */
  function browseInto(host,keySuffix){
    if(!host) return null;
    var alpha=host.querySelector('.lg-alpha'), pos=host.querySelector('.lg-pos'), res=host.querySelector('.lg-res');
    var hideBtn=host.querySelector('.lg-hide'), memc=host.querySelector('.lg-memc');
    var posKey='atk.dict.pos.'+L.c+'.'+(curLv||'all')+'.'+keySuffix;
    var saved=lsGet(posKey,null);
    var hideMem=lsGet('atk.dict.hidemem.'+L.c,false)===true;
    var curLetter=null, rendered=PER, resumed='';
    function keyOf(e){ return e.nt+'|'+e.ar; }
    function listFor(){ var arr=(groups&&groups[curLetter])||[]; if(!hideMem) return arr; return arr.filter(function(e){ return !mem[keyOf(e)]; }); }
    function offsetBefore(k){ var t=0; for(var i=0;i<letters.length;i++){ if(letters[i]===k) break; t+=(groups[letters[i]]||[]).length; } return t; }
    function paintMem(){
      if(memc){ var c=Object.keys(mem).length; memc.textContent=c?('حفظت '+fmt(c)+' كلمة'):'لم تحفظ أي كلمة بعد — اضغط «حفظتها» على أي كلمة.'; }
      if(hideBtn){ hideBtn.setAttribute('aria-pressed',hideMem?'true':'false'); hideBtn.textContent=hideMem?'وريني المحفوظة':'إخفاء المحفوظة'; hideBtn.disabled=Object.keys(mem).length?false:true; }
    }
    function paintAlpha(){
      if(!alpha) return;
      alpha.hidden=false;
      alpha.innerHTML=letters.map(function(k){ var c=(groups[k]||[]).length, cls=(c?'':'lg-empty')+(k===curLetter?' on':'');
        return '<button type="button" data-l="'+esc(k)+'" dir="auto"'+(cls?' class="'+cls+'"':'')+(k===curLetter?' aria-current="true"':'')+'>'+esc(k)+'<small>'+fmt(c)+'</small></button>';
      }).join('');
    }
    function paintPos(arr){
      if(!pos) return;
      pos.hidden=false;
      var start=offsetBefore(curLetter), shown=Math.min(rendered,arr.length), total=0;
      for(var i=0;i<letters.length;i++) total+=(groups[letters[i]]||[]).length;
      var hid=0; if(hideMem) hid=(groups[curLetter]||[]).length-arr.length;
      pos.innerHTML='<span>حرف <b dir="auto">'+esc(curLetter)+'</b> · تعرض <b>'+fmt(shown)+'</b> من <b>'+fmt(arr.length)+'</b> كلمة'+(hid?' <small>(و'+fmt(hid)+' محفوظة مخفية)</small>':'')+'</span>'+
        '<span>في '+(curLv?'المستوى '+curLv:'القائمة')+': مدخل <b>'+fmt(Math.min(start+shown,total))+'</b> من <b>'+fmt(total)+'</b></span>'+(resumed?'<span>'+esc(resumed)+'</span>':'');
    }
    function rowHtml(e,i){
      var pn=POSN[e.pos]||'', k=keyOf(e), on=mem[k]?1:0, ek=e.ok||'';
      return '<div class="lg-drow'+(ek&&FIX[ek]?' lg-fixed':'')+'" data-i="'+i+'">'+
        '<div class="lg-dm">'+esc(e.ar)+(e.en||pn?'<small>'+esc(e.en)+(e.en&&pn?' · ':'')+pn+'</small>':'')+'</div>'+
        '<div class="lg-dacts">'+say((e.art?e.art+' ':'')+e.t)+editBtn(ek,e.t,e.pr,e.ar,e.t)+'<button type="button" class="lg-mem lg-mk" data-k="'+esc(k)+'" data-lv="'+esc(e.lv||'')+'" aria-pressed="'+(on?'true':'false')+'">'+(on?'محفوظة ✓':'حفظتها')+'</button></div>'+
        '<div class="lg-dcol"><div class="lg-dw" dir="ltr">'+(e.art?'<span class="lg-art">'+esc(e.art)+'</span> ':'')+esc(e.t)+(e.cur?' <span class="lg-badge ok sm">مختارة</span>':'')+(e.est?'<span class="lg-est" title="مستوى تقديري من التكرار، لا من قائمة مرجعية">~</span>':'')+'</div>'+
        (e.pr?'<div class="lg-dpr" dir="ltr">'+esc(e.pr)+'</div>':'')+(e.prAr?'<div class="lg-dpr lg-dpar" dir="rtl">'+esc(e.prAr)+'</div>':'')+'</div></div>';
    }
    function savePos(){ lsSet(posKey,{l:curLetter,r:rendered,t:Date.now()}); }
    function renderList(){
      var arr=listFor(), slice=arr.slice(0,rendered);
      if(!arr.length){
        var allHere=((groups&&groups[curLetter])||[]).length;
        res.innerHTML='<div class="tip">'+(allHere
          ? 'كل كلمات حرف <b dir="auto">'+esc(curLetter)+'</b> محفوظة ومخفية — اضغط «وريني المحفوظة» لعرضها.'
          : 'لا توجد كلمات تحت حرف <b dir="auto">'+esc(curLetter)+'</b> في القاموس بعد.')+'</div>';
        paintPos(arr);
        return;
      }
      var h='<div class="lg-dlist">'+slice.map(rowHtml).join('')+'</div>';
      if(arr.length>rendered) h+='<p style="text-align:center;margin:14px 0"><button type="button" class="btn btn-ghost btn-sm" id="lg-more">عرض '+fmt(Math.min(PER,arr.length-rendered))+' كلمة أخرى</button></p>';
      else h+='<p class="lg-meta" style="text-align:center">خلص حرف <span dir="auto">'+esc(curLetter)+'</span> — '+fmt(arr.length)+' كلمة. اختار حرف تاني من فوق.</p>';
      res.innerHTML=h;
      var m=document.getElementById('lg-more'); if(m) m.onclick=function(){ rendered+=PER; renderList(); savePos(); };
      paintPos(arr);
    }
    function pickLetter(k){ curLetter=k; rendered=PER; resumed=''; paintAlpha(); renderList(); savePos(); }
    res.addEventListener('click',function(ev){
      var b=ev.target.closest('.lg-mk'); if(!b) return;
      var k=b.getAttribute('data-k'), on=b.getAttribute('aria-pressed')==='true';
      if(on){ delete mem[k]; } else { mem[k]=b.getAttribute('data-lv')||''; }
      b.setAttribute('aria-pressed',on?'false':'true'); b.textContent=on?'حفظتها':'محفوظة ✓';
      saveMem(); paintMem(); renderLevels();
    });
    if(alpha) alpha.addEventListener('click',function(ev){
      var b=ev.target.closest('[data-l]'); if(!b) return;
      pickLetter(b.getAttribute('data-l'));
      if(res) res.scrollIntoView({block:'start'});
    });
    if(hideBtn) hideBtn.addEventListener('click',function(){ hideMem=!hideMem; lsSet('atk.dict.hidemem.'+L.c,hideMem); paintMem(); renderList(); });
    var scrollFn=function(){
      if(!dict||!res.offsetParent) return;
      var arr=listFor();
      if(rendered>=arr.length) return;
      if(window.innerHeight+window.pageYOffset>=document.documentElement.scrollHeight-700){ rendered+=PER; renderList(); savePos(); }
    };
    scrollFns.push(scrollFn); window.addEventListener('scroll',scrollFn,{passive:true});
    if(saved&&saved.l&&groups[saved.l]){ curLetter=saved.l; rendered=Math.max(PER,saved.r||PER); resumed='كمّلت من حرف '+saved.l+' كما توقفت في المرة السابقة.'; }
    else { curLetter=letters.filter(function(k){ return (groups[k]||[]).length; })[0]; rendered=PER; }
    paintMem(); paintAlpha(); renderList();
    return {res:res,alpha:alpha,pos:pos,renderList:renderList,paintMem:paintMem};
  }

  /* ---------- dictionary tab ---------- */
  function showDict(){
    panel.innerHTML='<div class="lg-src"><b>مصدر القاموس:</b> <a href="https://www.wiktionary.org/" target="_blank" rel="noopener">Wiktionary</a> عبر <a href="https://kaikki.org/" target="_blank" rel="noopener">kaikki.org</a> — ترخيص CC BY-SA 4.0. المعاني العربية متطابقة مع معاني Wiktionary الإنجليزية، فقد تكون عامة أو ناقصة: الكلمة التي لها أكثر من معنى تظهر بمعنى واحد فقط. إن لم يطابق المعنى السياق، فراجع Wiktionary. القائمة تضم كذلك كلمات المواضيع المختارة التي ليست في القاموس، فعدد مدخلات القائمة أكبر من عدد كلمات القاموس.</div><div class="lg-search"><input id="lg-q" type="search" autocomplete="off" placeholder="ابحث في القاموس (اختياري) — أو تصفّح أدناه" aria-label="ابحث في القاموس"><div id="lg-meta" class="lg-meta">جارٍ تحميل القاموس ('+fmt(n.dict)+' كلمة)…</div></div>'+
      '<div id="lg-dbrowse">'+browseHostHtml()+'</div><div id="lg-sres"></div>';
    var q=document.getElementById('lg-q'), meta=document.getElementById('lg-meta'), host=document.getElementById('lg-dbrowse'), sres=document.getElementById('lg-sres');
    var ui=null, shownS=60, timer=null;
    function searchNow(){
      var s=q.value.trim();
      if(!s){ sres.innerHTML=''; host.hidden=false; if(ui){ ui.alpha.hidden=false; ui.pos.hidden=false; ui.renderList(); } meta.textContent=fmt(rawLen||dict.length)+' كلمة في القاموس'+(curLv?' — تعرض مستوى '+curLv:'')+'. تصفّح بالحروف، أو استخدم خانة البحث إن أردت كلمة معينة.'; return; }
      if(ui){ ui.alpha.hidden=true; ui.pos.hidden=true; }
      host.hidden=true;
      var isAr=/[\u0600-\u06FF]/.test(s), ns=isAr?normAr(s):normT(s).replace(ART,''), hits=[], src=dict; /* البحث بيشمل كل المستويات دايماً */
      for(var i=0;i<src.length;i++){
        var e=src[i], r=-1;
        if(isAr){
          if(e.na.indexOf(ns)<0) continue;
          var ps=e.na.split(' ، ');
          for(var k2=0;k2<ps.length;k2++){ var pj=ps[k2].indexOf(ns), pr=-1;
            if(pj===0) pr=(ps[k2].length===ns.length)?(k2===0?0:1):2;
            else if(pj>0) pr=(ps[k2].charAt(pj-1)===' ')?3:4;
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
      meta.textContent=hits.length?('لقينا '+fmt(hits.length)+' نتيجة في كل المستويات'+(hits.length>shownS?' (نعرض أول '+shownS+')':'')+'. امسح البحث للعودة إلى التصفح.'):'لا نتائج في القاموس كله'+(curLv?' (البحث بيشمل كل المستويات، مش المستوى المختار بس)':'')+'. جرّب كتابة أخرى، أو امسح البحث وتصفّح بالحروف.';
      var h='<div class="lg-dlist">'+hits.slice(0,shownS).map(function(x,i){
        var e=x[2], pn=POSN[e.pos]||'', k=e.nt+'|'+e.ar, on=mem[k]?1:0, ek=e.ok||'';
        return '<div class="lg-drow'+(ek&&FIX[ek]?' lg-fixed':'')+'"><div class="lg-dm">'+esc(e.ar)+(e.en||pn?'<small>'+esc(e.en)+(e.en&&pn?' · ':'')+pn+'</small>':'')+'</div>'+
          '<div class="lg-dacts">'+say((e.art?e.art+' ':'')+e.t)+editBtn(ek,e.t,e.pr,e.ar,e.t)+'<button type="button" class="lg-mem lg-mk" data-k="'+esc(k)+'" data-lv="'+esc(e.lv||'')+'" aria-pressed="'+(on?'true':'false')+'">'+(on?'محفوظة ✓':'حفظتها')+'</button></div>'+
          '<div class="lg-dcol"><div class="lg-dw" dir="ltr">'+(e.art?'<span class="lg-art">'+esc(e.art)+'</span> ':'')+esc(e.t)+(e.cur?' <span class="lg-badge ok sm">مختارة</span>':'')+(e.est?'<span class="lg-est" title="مستوى تقديري من التكرار، لا من قائمة مرجعية">~</span>':'')+'</div>'+(e.pr?'<div class="lg-dpr" dir="ltr">'+esc(e.pr)+'</div>':'')+(e.prAr?'<div class="lg-dpr lg-dpar" dir="rtl">'+esc(e.prAr)+'</div>':'')+'</div></div>';
        return '<div class="lg-drow"><div class="lg-dm">'+esc(e.ar)+(e.en||pn?'<small>'+esc(e.en)+(e.en&&pn?' · ':'')+pn+'</small>':'')+'</div>'+
          '<div class="lg-dacts">'+say((e.art?e.art+' ':'')+e.t)+'<button type="button" class="lg-mem lg-mk" data-k="'+esc(k)+'" data-lv="'+esc(e.lv||'')+'" aria-pressed="'+(on?'true':'false')+'">'+(on?'محفوظة ✓':'حفظتها')+'</button></div>'+
          '<div class="lg-dcol"><div class="lg-dw" dir="ltr">'+(e.art?'<span class="lg-art">'+esc(e.art)+'</span> ':'')+esc(e.t)+(e.cur?' <span class="lg-badge ok sm">مختارة</span>':'')+(e.est?'<span class="lg-est" title="مستوى تقديري من التكرار، لا من قائمة مرجعية">~</span>':'')+'</div>'+(e.pr?'<div class="lg-dpr" dir="ltr">'+esc(e.pr)+'</div>':'')+(e.prAr?'<div class="lg-dpr lg-dpar" dir="rtl">'+esc(e.prAr)+'</div>':'')+'</div></div>';
      }).join('')+'</div>';
      if(hits.length>shownS) h+='<p style="text-align:center;margin:14px 0"><button type="button" class="btn btn-ghost btn-sm" id="lg-more-s">عرض المزيد</button></p>';
      sres.innerHTML=h;
      var ms=document.getElementById('lg-more-s'); if(ms) ms.onclick=function(){ shownS+=120; searchNow(); };
    }
    sres.addEventListener('click',function(ev){
      var b=ev.target.closest('.lg-mk'); if(!b) return;
      var k=b.getAttribute('data-k'), on=b.getAttribute('aria-pressed')==='true';
      if(on){ delete mem[k]; } else { mem[k]=b.getAttribute('data-lv')||''; }
      b.setAttribute('aria-pressed',on?'false':'true'); b.textContent=on?'حفظتها':'محفوظة ✓';
      saveMem(); if(ui) ui.paintMem(); renderLevels();
    });
    q.addEventListener('input',function(){ shownS=60; clearTimeout(timer); timer=setTimeout(searchNow,140); });
    buildDict(function(){
      if(cur!=='dict') return;
      ui=browseInto(host,'dict');
      var none=curLv&&!dict.some(function(e){return e.lv===curLv;});
      meta.textContent=none?('لا كلمات في القاموس في المستوى '+curLv+' — اختار مستوى تاني من فوق، أو اضغط «كل المستويات» لعرض كل الكلمات.'):(fmt(rawLen||dict.length)+' كلمة في القاموس'+(curLv?' — تعرض مستوى '+curLv:'')+'. تصفّح بالحروف، أو استخدم خانة البحث إن أردت كلمة معينة.');
    });
  }

  function refreshKeepScroll(){ var y=window.pageYOffset; go(cur); window.scrollTo(0,y); }
  function closeEditors(){ var eds=document.querySelectorAll('.lg-ed'); for(var i=0;i<eds.length;i++) eds[i].parentNode.removeChild(eds[i]); }
  function openEditor(btn){
    closeEditors();
    var k=btn.getAttribute('data-ek'), isT=btn.getAttribute('data-et')==='1';
    var f=btn.getAttribute('data-ef')||'', pr=btn.getAttribute('data-ep')||'', a=btn.getAttribute('data-ea')||'';
    var row=btn.closest('.lg-drow')||btn.closest('.row')||btn.closest('.phrase')||btn.closest('.bubble')||btn.closest('h3');
    if(!row||!k) return;
    var ed=document.createElement('div'); ed.className='lg-ed'; ed.setAttribute('data-k',k);
    ed.innerHTML='<div class="lg-ed-f"><label>'+(isT?'عنوان المحادثة':'النص الأجنبي')+'</label><input class="lg-ed-t" dir="ltr" value="'+esc(f)+'"></div>'+
      (isT?'':'<div class="lg-ed-f"><label>النطق</label><input class="lg-ed-p" dir="ltr" value="'+esc(pr)+'"></div>')+
      '<div class="lg-ed-f"><label>'+(isT?'الموقف':'المعنى العربي')+'</label><input class="lg-ed-a" dir="rtl" value="'+esc(a)+'"></div>'+
      '<div class="lg-ed-b"><button type="button" class="btn btn-primary btn-sm" data-esave>حفظ</button><button type="button" class="btn btn-ghost btn-sm" data-ecancel>إلغاء</button>'+(FIX[k]?'<button type="button" class="btn btn-ghost btn-sm" data-erevert>رجّع الأصلي</button>':'')+'</div>';
    row.parentNode.insertBefore(ed, row.nextSibling);
    var inp=ed.querySelector('input'); if(inp){ inp.focus(); inp.select(); }
  }
  function fixText(){
    var out=[];
    Object.keys(FIX).sort().forEach(function(k){
      var v=FIX[k]||{};
      if(k.charAt(0)==='t'){ out.push('['+k.slice(2)+'] '+(v.title||'')+' / '+(v.sit||'')); return; }
      if(k.charAt(0)==='l'){ out.push(k.split('|')[1]+': '+(v.t||'')+' -> '+(v.ar||'')); return; }
      out.push((v.t||'')+' -> '+(v.ar||''));
    });
    return out.join('\n');
  }
  function copyFix(btn){
    var txt=fixText();
    function done(ok){ btn.textContent=ok?'اتنسخ ✓':'مقدرتش أنسخ'; setTimeout(function(){ btn.textContent='انسخ التصحيحات كنص'; },2200); }
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(function(){done(true);},function(){done(false);}); return; }
    var ta=document.createElement('textarea'); ta.value=txt; ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select(); var ok=false; try{ ok=document.execCommand('copy'); }catch(e){}
    document.body.removeChild(ta); done(ok);
  }
  function openFixPanel(){
    closeEditors();
    var keys=Object.keys(FIX);
    var host=document.createElement('div'); host.className='lg-fixpanel';
    host.innerHTML='<div class="lg-fixpanel-in"><div class="lg-fixpanel-h"><h3>تصحيحاتي ('+fmt(keys.length)+')</h3><button type="button" class="lg-ed-x" data-eclose aria-label="اقفل">✕</button></div>'+
      (keys.length?'<ul class="lg-fixlist">'+keys.map(function(k){ var v=FIX[k]||{};
        var lab=k.charAt(0)==='t'?(v.title||''):(k.charAt(0)==='l'?(k.split('|')[1]+': '):'')+(v.t||'');
        var val=k.charAt(0)==='t'?(v.sit||''):(v.ar||'');
        return '<li><div class="lg-fl-t" dir="auto">'+esc(lab)+'</div><div class="lg-fl-a">'+esc(val)+'</div><button type="button" class="lg-ed-x" data-edel="'+esc(k)+'" aria-label="امسح التصحيح">✕</button></li>';
      }).join('')+'</ul>':'<p class="lg-meta">لا توجد تصحيحات بعد. اضغط علامة ✎ بجانب أي كلمة أو سطر واكتب الصواب.</p>')+
      '<div class="lg-fixpanel-b"><button type="button" class="btn btn-primary btn-sm" data-ecopy>انسخ التصحيحات كنص</button><button type="button" class="btn btn-ghost btn-sm" data-eclose>اقفل</button></div></div>';
    document.body.appendChild(host);
  }
  document.addEventListener('click',function(ev){
    var b=ev.target.closest('[data-ek]');
    if(b){ ev.preventDefault(); openEditor(b); return; }
    var sv=ev.target.closest('[data-esave]');
    if(sv){
      var ed=sv.closest('.lg-ed'), k=ed.getAttribute('data-k');
      var t=ed.querySelector('.lg-ed-t').value.trim(), a=ed.querySelector('.lg-ed-a').value.trim();
      var pEl=ed.querySelector('.lg-ed-p'), pr=pEl?pEl.value.trim():'';
      if(!t||!a){ ed.classList.add('lg-ed-err'); return; }
      if(k.charAt(0)==='t'){ FIX[k]={title:t,sit:a,at:Date.now()}; } else { FIX[k]={t:t,pr:pr,ar:a,at:Date.now()}; }
      saveFix(); closeEditors(); refreshKeepScroll(); return;
    }
    var cn=ev.target.closest('[data-ecancel]'); if(cn){ closeEditors(); return; }
    var rv=ev.target.closest('[data-erevert]');
    if(rv){ var ed2=rv.closest('.lg-ed'); delete FIX[ed2.getAttribute('data-k')]; saveFix(); closeEditors(); refreshKeepScroll(); return; }
    var cl=ev.target.closest('[data-eclose]');
    if(cl){ var pn=cl.closest('.lg-fixpanel'); if(pn) pn.parentNode.removeChild(pn); return; }
    var dl=ev.target.closest('[data-edel]');
    if(dl){ delete FIX[dl.getAttribute('data-edel')]; saveFix(); var pp=dl.closest('.lg-fixpanel'); if(pp) pp.parentNode.removeChild(pp); openFixPanel(); refreshKeepScroll(); return; }
    var cp=ev.target.closest('[data-ecopy]'); if(cp){ copyFix(cp); return; }
  });
  document.addEventListener('keydown',function(ev){ if(ev.key==='Escape'){ closeEditors(); var pn=document.querySelector('.lg-fixpanel'); if(pn) pn.parentNode.removeChild(pn); } });


  function go(t){
    if(t==='dict'&&!HASDICT) t='words';
    cur=t; scrollFns.forEach(function(f){ window.removeEventListener('scroll',f); }); scrollFns=[];
    var bs=root.querySelectorAll('.lg-tabs .chip'); for(var i=0;i<bs.length;i++){var on=bs[i].getAttribute('data-tab')===t; bs[i].classList.toggle('on',on); bs[i].setAttribute('aria-selected',on?'true':'false');}
    if(t==='dict') showDict(); else if(t==='words') showWords(); else if(t==='sents') showSents(); else showDlg();
  }
  root.querySelector('.lg-tabs').addEventListener('click',function(e){var b=e.target.closest('[data-tab]'); if(!b) return; history.replaceState(null,'','#'+b.getAttribute('data-tab')); go(b.getAttribute('data-tab'));});
  loadCur(function(){ renderLevels(); });
  var h=(location.hash||'').replace('#',''); go(/^(dict|words|sents|dlg)$/.test(h)?h:(HASDICT?'dict':'words'));
})();
