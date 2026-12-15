/* أتكلم — site scripts */
(function(){
  'use strict';

  /* ---- mobile nav ---- */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('site-nav');
  if (nav && !nav.querySelector('a[href="languages.html"]')){
    var lgA = document.createElement('a'); lgA.href = 'languages.html'; lgA.textContent = 'اللغات';
    var wl = nav.querySelector('a[href="words.html"]');
    if (wl && wl.nextSibling) nav.insertBefore(lgA, wl.nextSibling); else nav.appendChild(lgA);
  }
  if (burger && nav){
    burger.addEventListener('click', function(){
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function(e){
      if (e.target.tagName === 'A') nav.classList.remove('open');
    });
  }

  /* ---- text to speech ---- */
  var synth = ('speechSynthesis' in window) ? window.speechSynthesis : null;
  var voices = [];
  function loadVoices(){ if (synth) voices = synth.getVoices() || []; }
  if (synth){ loadVoices(); synth.onvoiceschanged = loadVoices; }
  var current = null;
  function pick(lang){
    var base = lang.split('-')[0];
    var i, v;
    for (i=0;i<voices.length;i++){ v=voices[i]; if (v.lang && v.lang.replace('_','-') === lang) return v; }
    for (i=0;i<voices.length;i++){ v=voices[i]; if (v.lang && v.lang.indexOf(base) === 0) return v; }
    return null;
  }
  /* ---- which language to speak in ---- */
  var PAGE_LANG = {'alphabet-el.html': 'el-GR', 'el-numbers.html': 'el-GR', 'el-phrases.html': 'el-GR', 'el-conversations.html': 'el-GR', 'el-test.html': 'el-GR', 'grammar-el.html': 'el-GR', 'lang-el.html': 'el-GR', 'alphabet-nl.html': 'nl-NL', 'nl-numbers.html': 'nl-NL', 'nl-phrases.html': 'nl-NL', 'nl-conversations.html': 'nl-NL', 'nl-test.html': 'nl-NL', 'grammar-nl.html': 'nl-NL', 'lang-nl.html': 'nl-NL', 'alphabet-sv.html': 'sv-SE', 'sv-numbers.html': 'sv-SE', 'sv-phrases.html': 'sv-SE', 'sv-conversations.html': 'sv-SE', 'sv-test.html': 'sv-SE', 'grammar-sv.html': 'sv-SE', 'lang-sv.html': 'sv-SE', 
    'alphabet-fr.html': 'fr-FR', 'grammar-fr.html': 'fr-FR', 'fr-conversations.html': 'fr-FR',
    'fr-numbers.html': 'fr-FR', 'fr-words.html': 'fr-FR', 'fr-test.html': 'fr-FR', 'lang-fr.html': 'fr-FR',
    'grammar-de.html': 'de-DE', 'lang-de.html': 'de-DE', 'alphabet-de.html': 'de-DE',
    'de-conversations.html': 'de-DE', 'de-numbers.html': 'de-DE', 'de-phrases.html': 'de-DE', 'de-test.html': 'de-DE',
    'grammar-ru.html': 'ru-RU', 'lang-ru.html': 'ru-RU', 'alphabet-ru.html': 'ru-RU',
    'ru-conversations.html': 'ru-RU', 'ru-numbers.html': 'ru-RU', 'ru-phrases.html': 'ru-RU', 'ru-test.html': 'ru-RU',
    'grammar-tr.html': 'tr-TR', 'lang-tr.html': 'tr-TR', 'alphabet-tr.html': 'tr-TR',
    'tr-conversations.html': 'tr-TR', 'tr-numbers.html': 'tr-TR', 'tr-phrases.html': 'tr-TR', 'tr-test.html': 'tr-TR',
  'grammar-es.html': 'es-ES', 'lang-es.html': 'es-ES', 'alphabet-es.html': 'es-ES',
  'es-conversations.html': 'es-ES', 'es-numbers.html': 'es-ES', 'es-phrases.html': 'es-ES', 'es-test.html': 'es-ES',
  'grammar-it.html': 'it-IT', 'lang-it.html': 'it-IT', 'alphabet-it.html': 'it-IT',
  'it-conversations.html': 'it-IT', 'it-numbers.html': 'it-IT', 'it-phrases.html': 'it-IT', 'it-test.html': 'it-IT',
  'grammar-pt.html': 'pt-PT', 'lang-pt.html': 'pt-PT', 'alphabet-pt.html': 'pt-PT',
  'pt-conversations.html': 'pt-PT', 'pt-numbers.html': 'pt-PT', 'pt-phrases.html': 'pt-PT', 'pt-test.html': 'pt-PT',
  'grammar-pl.html': 'pl-PL', 'lang-pl.html': 'pl-PL', 'alphabet-pl.html': 'pl-PL',
  'pl-conversations.html': 'pl-PL', 'pl-numbers.html': 'pl-PL', 'pl-phrases.html': 'pl-PL', 'pl-test.html': 'pl-PL',
    'lang-en.html': 'en-US'
  };
  function pageLang(){
    var f = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    return PAGE_LANG[f] || 'en-US';
  }
  function speak(text, btn){
    if (!synth){ if (btn) btn.title = 'الصوت مش متاح على المتصفح دا'; return; }
    try { synth.cancel(); } catch(e){}
    var u = new SpeechSynthesisUtterance(text);
    var lg = (btn && btn.getAttribute('data-lang')) || pageLang();
    u.lang = lg; u.rate = 0.9;
    var v = pick(lg) || (lg === 'en-US' ? pick('en-GB') : null); if (v) u.voice = v;
    if (btn){
      if (current) current.classList.remove('playing');
      current = btn; btn.classList.add('playing');
      u.onend = u.onerror = function(){ btn.classList.remove('playing'); if (current === btn) current = null; };
    }
    synth.speak(u);
  }
  /* ---- recorded audio: real files first, device voice as fallback ---- */
  var AUDIO = { state: 0, map: {}, broken: false, idx: null, count: 0, range: {}, gap: false }, player = null;
  /* ---- visible marker when a recorded file fails, instead of silent fallback ---- */
  function markBroken(btn, text, why){
    try { console.warn('[audio] recorded audio failed (' + why + '), using device voice:', text); } catch(e){}
    if (!btn || btn.getAttribute('data-audio-warn')) return;
    btn.setAttribute('data-audio-warn', '1');
    var s = document.createElement('span');
    s.className = 'audio-warn';
    s.textContent = '⚠';
    s.title = 'الملف الصوتي مش محمّل — بيتشغل بصوت المتصفح مؤقتًا';
    s.style.cssText = 'font-size:11px;color:#b45309;margin-inline-start:4px;cursor:help';
    if (btn.parentNode) btn.parentNode.insertBefore(s, btn.nextSibling);
  }
  /* ---- no recording for this text: mark it, never fall back to the device voice ---- */
  function markMissing(btn, text){
    try { console.warn('[audio] no recorded audio for:', text); } catch(e){}
    if (!btn || btn.getAttribute('data-audio-warn')) return;
    btn.setAttribute('data-audio-warn', '1');
    var s = document.createElement('span');
    s.className = 'audio-warn';
    s.textContent = '⚠';
    s.title = 'التسجيل الصوتي للكلمة دي مش متوفر بعد — مفيش صوت بديل';
    s.style.cssText = 'font-size:11px;color:#b45309;margin-inline-start:4px;cursor:help';
    if (btn.parentNode) btn.parentNode.insertBefore(s, btn.nextSibling);
  }
  var lastFb = { btn: null, t: 0 };
  function fallback(btn, text, why){
    var now = Date.now();
    if (btn && lastFb.btn === btn && now - lastFb.t < 800) return;  /* one fallback per click, no stutter */
    lastFb = { btn: btn, t: now };
    markBroken(btn, text, why);
    speak(text, btn);
  }
  function audioBase(){
    var f = (location.pathname.split('/').pop() || 'index.html').toLowerCase(), lg = pageLang();
    /* the generic page picks its language with ?l=, so the audio base follows that when the file itself is not mapped */
    if (!PAGE_LANG[f]){
      try { var q = (new URLSearchParams(location.search).get('l') || '').toLowerCase(); if (q) lg = q; } catch(e){}
    }
    return 'audio/' + lg.split('-')[0] + '/';
  }
  /* one request: ok(json) on 2xx, else fail('absent'|'error'|'parse') */
  function audioGet(name, ok, fail){
    try {
      var x = new XMLHttpRequest();
      x.open('GET', audioBase() + name, true);
      x.onload = function(){
        if (x.status >= 200 && x.status < 300){
          var parsed = null;
          try { parsed = JSON.parse(x.responseText) || {}; } catch(e){ fail('parse'); return; }
          ok(parsed);
        } else if (x.status === 404){ fail('absent'); }
        else { fail('error'); }
      };
      x.onerror = function(){ fail('error'); };
      x.send();
    } catch(e){ fail('error'); }
  }
  /* core: the base manifest holds every non-dictionary recording for the language.
     dictionary shards are never walked up front; each lookup fetches the one shard it needs. */
  function loadAudioManifest(){
    if (AUDIO.state) return;
    AUDIO.state = 1;
    audioGet('manifest.json', function(map){
      AUDIO.map = map;
      AUDIO.state = 2;
    }, function(kind){
      /* absent: no recordings for this language yet, device voice is the intended path, no marker */
      /* parse: unreadable manifest, same as before: no map, no marker */
      if (kind === 'error'){ AUDIO.map = {}; AUDIO.broken = true; }
      else if (kind === 'parse'){ AUDIO.map = {}; }
      AUDIO.state = 0;
    });
  }
  /* ---- dictionary shards: alphabetical ranges, fetched on demand ---- */
  /* comparison key for the shard ranges: case- and accent-insensitive, so "détente" sits with "detente" */
  function foldKey(s){
    s = String(s).toLowerCase();
    try { if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch(e){}
    return s;
  }
  function cmpKey(a, b){
    a = foldKey(a); b = foldKey(b);
    return a < b ? -1 : (a > b ? 1 : 0);
  }
  /* the ranges a previous visit already learned, so a repeat visit fetches one shard instead of searching */
  function rangeKey(){ return 'atk-dict-ranges:' + pageLang().split('-')[0] + ':' + AUDIO.count; }
  function loadRanges(){
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      var raw = window.localStorage.getItem(rangeKey()), o = raw ? JSON.parse(raw) : null, i;
      if (!o) return;
      for (i in o){ if (o[i] && o[i][0]) AUDIO.range[i] = { first: o[i][0], last: o[i][1], n: 0 }; }
    } catch(e){}
  }
  function saveRange(i, r){
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      var k = rangeKey(), raw = window.localStorage.getItem(k), o = raw ? JSON.parse(raw) : {};
      o[i] = [r.first, r.last];
      window.localStorage.setItem(k, JSON.stringify(o));
    } catch(e){}
  }
  /* cb(ok, absent) — absent: a shard the index lists returned 404, which is a load error, never "not recorded" */
  function ensureShard(i, cb){
    var known = AUDIO.range[i];
    if (known && known.n){ cb(true, false); return; }
    var name = AUDIO.idx && AUDIO.idx[i - 1];
    if (!name){ cb(false, true); return; }
    audioGet(String(name), function(part){
      var first = '', last = '', n = 0, k;
      for (k in part){
        if (!Object.prototype.hasOwnProperty.call(part, k)) continue;
        if (!n) first = k;
        last = k; n++;
        AUDIO.map[k] = part[k];
      }
      AUDIO.range[i] = { first: first, last: last, n: n };
      if (n) saveRange(i, AUDIO.range[i]);
      cb(true, false);
    }, function(kind){
      AUDIO.broken = true;
      if (kind === 'absent') AUDIO.gap = true;
      cb(false, kind === 'absent');
    });
  }
  function loadIndex(cb){
    if (AUDIO.idx){ cb(true); return; }
    audioGet('manifest-index.json', function(idx){
      AUDIO.idx = (idx && idx.shards) || [];
      AUDIO.count = AUDIO.idx.length;
      loadRanges();
      cb(true);
    }, function(kind){
      /* no index file at all: this language has no dictionary shards */
      if (kind !== 'absent') AUDIO.broken = true;
      AUDIO.idx = [];
      AUDIO.count = 0;
      cb(false);
    });
  }
  /* find the entry for text in the dictionary shards, fetching only the shards the search needs */
  function resolveDict(text, cb){
    var hit = AUDIO.map[text];
    if (hit){ cb(hit, false); return; }
    loadIndex(function(has){
      if (!has || !AUDIO.count){ cb(null, AUDIO.gap); return; }
      var lo = 1, hi = AUDIO.count, cand = 0;
      /* after narrowing: fetch the candidate shard and its immediate neighbours, in case a boundary is off */
      function finish(){
        var base = cand || Math.min(Math.max(lo, 1), AUDIO.count);
        var offs = cand ? [0, 1, -1, 2, -2] : [0, -1, 1, -2, 2];
        (function next(k){
          if (k >= offs.length){ cb(null, AUDIO.gap); return; }
          var n = base + offs[k];
          if (n < 1 || n > AUDIO.count){ next(k + 1); return; }
          ensureShard(n, function(ok, absent){
            if (absent) AUDIO.gap = true;
            if (AUDIO.map[text]){ cb(AUDIO.map[text], AUDIO.gap); return; }
            next(k + 1);
          });
        })(0);
      }
      (function step(){
        if (cand || lo > hi){ finish(); return; }
        var mid = (lo + hi) >> 1;
        var known = AUDIO.range[mid] && AUDIO.range[mid].first;
        var use = function(){
          if (AUDIO.map[text]){ cb(AUDIO.map[text], AUDIO.gap); return; }
          var r = AUDIO.range[mid];
          if (!r || !r.first){ lo = mid + 1; step(); return; }
          if (cmpKey(text, r.first) < 0){ hi = mid - 1; step(); return; }
          if (cmpKey(text, r.last) > 0){ lo = mid + 1; step(); return; }
          cand = mid; finish();
        };
        if (known){ use(); return; }
        ensureShard(mid, function(ok, absent){
          if (absent) AUDIO.gap = true;
          if (AUDIO.map[text]){ cb(AUDIO.map[text], AUDIO.gap); return; }
          if (!ok){ lo = mid + 1; step(); return; }
          use();
        });
      })();
    });
  }
  function playRecorded(src, btn, text){
    var a;
    try { a = new Audio(src); } catch(e){ return false; }
    if (player){ try { player.pause(); } catch(e){} }
    player = a;
    var done = function(){
      if (btn){ btn.classList.remove('playing'); if (current === btn) current = null; }
      player = null;
    };
    a.onended = done;
    a.onerror = function(){ done(); fallback(btn, text, 'file-error'); };
    if (btn){ if (current) current.classList.remove('playing'); current = btn; btn.classList.add('playing'); }
    var p = a.play();
    if (p && p.catch) p.catch(function(){ done(); fallback(btn, text, 'file-blocked'); });
    return true;
  }
  var PACKS = {};
  function playEntry(entry, btn, text){
    if (typeof entry === 'string') return playRecorded(audioBase() + entry, btn, text);
    var key = entry && entry.p, num = entry && entry.n;
    if (!key || !num) return false;
    var use = function(txt){
      var lines = txt.split('\n'), line = null, i;
      for (i = 0; i < lines.length; i++){
        if (lines[i].slice(0, lines[i].indexOf(' ')) === num){ line = lines[i]; break; }
      }
      if (!line){ fallback(btn, text, 'item-not-in-pack'); return; }
      try {
        var bin = atob(line.slice(line.indexOf(' ') + 1));
        var buf = new Uint8Array(bin.length), j;
        for (j = 0; j < bin.length; j++) buf[j] = bin.charCodeAt(j);
        var url = URL.createObjectURL(new Blob([buf], {type: 'audio/ogg'}));
        if (!playRecorded(url, btn, text)) fallback(btn, text, 'blob-play');
      } catch (e){ fallback(btn, text, 'decode'); }
    };
    if (PACKS[key]) { use(PACKS[key]); return true; }
    try {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', audioBase() + key, true);
      xhr.onload = function(){
        if (xhr.status >= 200 && xhr.status < 300){ PACKS[key] = xhr.responseText; use(xhr.responseText); }
        else { fallback(btn, text, 'pack-http-' + xhr.status); }
      };
      xhr.onerror = function(){ fallback(btn, text, 'pack-network'); };
      xhr.send();
    } catch (e){ return false; }
    return true;
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-say]');
    if (!b) return;
    e.preventDefault();
    var text = (b.getAttribute('data-say') || '').replace(/\s+/g, ' ').trim();
    var entry = AUDIO.map[text];
    if (entry){
      if (!playEntry(entry, b, text)) fallback(b, text, 'bad-manifest-entry');
      return;
    }
    if (AUDIO.broken) { fallback(b, text, 'manifest-unavailable'); return; }
    if (AUDIO.state !== 2) { speak(text, b); return; }  /* core still loading or unavailable: device voice, no marker */
    /* not in the core: look it up in the dictionary shards, fetching only the shard(s) that lookup needs */
    resolveDict(text, function(found, gap){
      if (found){ if (!playEntry(found, b, text)) fallback(b, text, 'bad-manifest-entry'); return; }
      if (gap || AUDIO.broken){ fallback(b, text, 'manifest-unavailable'); return; }
      markMissing(b, text);  /* searched the shards and this text was never recorded */
    });
  });

  loadAudioManifest();

  /* ---- words filter ---- */
  var search = document.getElementById('word-search');
  if (search){
    var rows = Array.prototype.slice.call(document.querySelectorAll('#words .row[data-t]'));
    var cats = Array.prototype.slice.call(document.querySelectorAll('#words .cat'));
    var empty = document.getElementById('word-empty');
    var norm = function(s){ return (s||'').toLowerCase().replace(/[\u064B-\u0652]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه'); };
    search.addEventListener('input', function(){
      var q = norm(search.value.trim());
      var shown = 0;
      rows.forEach(function(r){
        var hit = !q || norm(r.getAttribute('data-t')).indexOf(q) > -1;
        r.hidden = !hit; if (hit) shown++;
      });
      cats.forEach(function(c){
        var sec = c.closest('section') || c;
        var any = sec.querySelector('.row[data-t]:not([hidden])');
        c.hidden = !any;
        var t = c.nextElementSibling;
        if (t && t.classList.contains('table')) t.hidden = !any;
      });
      if (empty) empty.hidden = shown > 0;
    });
  }

  /* ---- quiz ---- */
  var quizEl = document.getElementById('quiz');
  if (quizEl){
    var data = JSON.parse(document.getElementById('quiz-data').textContent);
    var KEY = 'atakallam_quiz_v1' + (quizEl.getAttribute('data-quiz-key') ? ':' + quizEl.getAttribute('data-quiz-key') : '');
    var state = { unlocked: 1, scores: {} };
    try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.unlocked) state = s; } catch(e){}
    var cur = 0, order = [], qi = 0, score = 0, answered = false;
    var elStages = document.getElementById('stages');
    var elBox = document.getElementById('qbox');
    var elBar = document.querySelector('.bar i');
    var elCount = document.getElementById('qcount');

    function save(){ try { localStorage.setItem(KEY, JSON.stringify(state)); } catch(e){} }
    function renderStages(){
      elStages.innerHTML = '';
      data.forEach(function(st, i){
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'stage' + (i >= state.unlocked ? ' locked' : '') + (i === cur ? ' on' : '') + (state.scores[i] != null ? ' done' : '');
        b.innerHTML = '<b>' + (i+1) + '</b>' + st.title + (state.scores[i] != null ? '<div class="en" style="font-size:.85rem;color:#3d5742">' + state.scores[i] + '/10</div>' : (i >= state.unlocked ? '<div style="font-size:.8rem">مقفول</div>' : ''));
        b.addEventListener('click', function(){
          if (i >= state.unlocked) return;
          cur = i; start(); renderStages();
        });
        elStages.appendChild(b);
      });
    }
    function start(){
      order = data[cur].qs.map(function(q,i){ return i; });
      for (var i=order.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=order[i]; order[i]=order[j]; order[j]=t; }
      qi = 0; score = 0; answered = false;
      state.cur = cur; save();
      next();
    }
    function next(){
      answered = false;
      if (qi >= order.length){ finish(); return; }
      var q = data[cur].qs[order[qi]];
      elCount.textContent = 'سؤال ' + (qi+1) + ' من ' + order.length;
      elBar.style.width = (qi / order.length * 100) + '%';
      elBox.innerHTML = '';
      var qd = document.createElement('div'); qd.className = 'q'; qd.innerHTML = q.q;
      if (q.speak){
        var sb = document.createElement('button'); sb.type='button'; sb.className='spk'; sb.style.display='inline-flex'; sb.style.marginInlineStart='10px';
        sb.setAttribute('data-say', q.speak); sb.setAttribute('aria-label','اسمع الكلمة');
        sb.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3z"/><path d="M16.5 8.6a4.5 4.5 0 0 1 0 6.8l-1-1.2a3.2 3.2 0 0 0 0-4.4l1-1.2z"/></svg>';
        qd.appendChild(sb);
      }
      elBox.appendChild(qd);
      var opts = document.createElement('div'); opts.className = 'opts';
      q.opts.forEach(function(o, idx){
        var b = document.createElement('button'); b.type='button'; b.className='opt'; b.textContent = o;
        b.addEventListener('click', function(){
          if (answered) return; answered = true;
          var right = idx === q.a;
          if (right){ score++; b.classList.add('right'); } else {
            b.classList.add('wrong');
            Array.prototype.forEach.call(opts.children, function(c, ci){ if (ci === q.a) c.classList.add('right'); });
          }
          var f = elBox.querySelector('.qfoot');
          var m = f.querySelector('.msg');
          m.textContent = right ? 'صح ✅' : 'الاختيار الصح مظلل';
          m.className = 'msg ' + (right ? 'ok' : 'no');
          var nb = f.querySelector('.next');
          nb.hidden = false; nb.focus();
        });
        opts.appendChild(b);
      });
      elBox.appendChild(opts);
      var foot = document.createElement('div'); foot.className='qfoot';
      foot.innerHTML = '<span class="msg" aria-live="polite"></span><button type="button" class="btn btn-primary btn-sm next" hidden>السؤال اللي بعده</button>';
      foot.querySelector('.next').addEventListener('click', function(){ qi++; next(); });
      elBox.appendChild(foot);
    }
    function finish(){
      elBar.style.width = '100%';
      state.scores[cur] = Math.max(state.scores[cur] || 0, score);
      if (score >= 7 && state.unlocked < Math.min(cur + 2, data.length)) state.unlocked = Math.min(cur + 2, data.length);
      save(); renderStages();
      elCount.textContent = 'خلصت';
      elBox.innerHTML = '<div class="q">نتيجتك في «' + data[cur].title + '»: ' + score + ' من ' + order.length + '</div>' +
        '<p class="lede">' + (score >= 7 ? 'تمام، المرحلة اللي بعدها اتفتحت.' : 'محتاج 7 صح عشان تفتح المرحلة اللي بعدها. جرّب تاني بعد ما تراجع الدرس.') + '</p>' +
        '<div class="qfoot"><button type="button" class="btn btn-ghost btn-sm" id="retry">جرّب تاني</button><button type="button" class="btn btn-primary btn-sm" id="nextstage">اختار مرحلة</button></div>';
      elBox.querySelector('#retry').addEventListener('click', start);
      elBox.querySelector('#nextstage').addEventListener('click', function(){ elStages.scrollIntoView({behavior:'smooth'}); });
    }
    if (state.cur != null && state.cur > 0 && state.cur < state.unlocked) cur = state.cur;
    renderStages();
    start();
  }

  /* ---- PWA ---- */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0){
    window.addEventListener('load', function(){
      navigator.serviceWorker.register('sw.js').catch(function(){});
    });
  }
  var installBtn = document.getElementById('install');
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function(e){
    e.preventDefault(); deferred = e;
    if (installBtn) installBtn.hidden = false;
  });
  if (installBtn){
    installBtn.addEventListener('click', function(){
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function(){ deferred = null; installBtn.hidden = true; });
    });
  }
})();

window.addEventListener('load',function(){var s=document.getElementById('word-search');var m=location.search.match(/[?&]q=([^&]*)/);if(s&&m){s.value=decodeURIComponent(m[1].replace(/\+/g,' '));s.dispatchEvent(new Event('input'));}});

(function(){
  var pages=[['alphabet','الحروف'],['numbers','الأرقام'],['words','الكلمات'],['phrases','الجمل'],['conversations','المحادثات'],['grammar','القواعد'],['test','الاختبار'],['lessons','خطة 30 يوم']];
  var cur=(location.pathname.split('/').pop()||'index.html').replace('.html','');
  if(!pages.some(function(p){return p[0]===cur;}))return;
  var main=document.getElementById('main');if(!main)return;
  var bar=document.createElement('nav');bar.className='sections-bar';bar.setAttribute('aria-label','الأقسام');
  var w=document.createElement('div');w.className='wrap';
  var h=document.createElement('a');h.href='index.html#sections';h.textContent='كل الأقسام';w.appendChild(h);
  pages.forEach(function(p){var a=document.createElement('a');a.href=p[0]+'.html';a.textContent=p[1];if(p[0]===cur){a.className='on';a.setAttribute('aria-current','page');}w.appendChild(a);});
  bar.appendChild(w);main.insertBefore(bar,main.firstChild);
  var on=w.querySelector('.on');if(on&&on.scrollIntoView)on.scrollIntoView({inline:'center',block:'nearest'});
})();

/* ---- theme switcher: 6 palettes x light/dark, saved in localStorage ---- */
(function(){
  'use strict';
  var KEY='atakallam_theme_v1';
  var PAL=[['a','كحلي وعنبري','#0F2547','#F5A524'],['b','أخضر وكريمي','#12392A','#E8D9B0'],['c','عنابي ورملي','#4A1220','#E6CFA3'],['d','فحمي ومرجاني','#262A33','#E5604D'],['e','نيلي ونعناع','#1E1B5E','#5EE6B8'],['f','أبيض وتركواز','#0B7C86','#FFFFFF']];
  var st={p:'a',m:'light'};
  try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&PAL.some(function(x){return x[0]===s.p;})){st.p=s.p;st.m=(s.m==='dark')?'dark':'light';}}catch(e){}
  var root=document.documentElement;
  function apply(){
    root.setAttribute('data-palette',st.p);root.setAttribute('data-mode',st.m);
    try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}
    var tc=document.querySelector('meta[name="theme-color"]');
    var c=getComputedStyle(root).getPropertyValue('--dark').trim();if(tc&&c)tc.setAttribute('content',c);
    var sc=document.querySelector('meta[name="color-scheme"]');if(sc)sc.setAttribute('content',st.m);
    sync();
  }
  var panel,btn;
  function sync(){
    if(!panel)return;
    Array.prototype.forEach.call(panel.querySelectorAll('.th-sw button'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-p')===st.p?'true':'false');});
    Array.prototype.forEach.call(panel.querySelectorAll('.th-mode button'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-m')===st.m?'true':'false');});
  }
  root.classList.add('th-init');apply();
  setTimeout(function(){root.classList.remove('th-init');},400);
  function build(){
    btn=document.createElement('button');btn.type='button';btn.className='th-btn';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','th-panel');
    btn.innerHTML='<i></i><span>الألوان</span>';
    panel=document.createElement('div');panel.id='th-panel';panel.className='th-panel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','تغيير الألوان');
    var h=document.createElement('h4');h.textContent='اختار ألوان الموقع';panel.appendChild(h);
    var sw=document.createElement('div');sw.className='th-sw';
    PAL.forEach(function(x){
      var b=document.createElement('button');b.type='button';b.setAttribute('data-p',x[0]);b.setAttribute('aria-label',x[1]);
      var d=document.createElement('span');d.className='th-dot';d.style.background='linear-gradient(135deg,'+x[2]+' 0 50%,'+x[3]+' 50%)';
      var t=document.createElement('span');t.textContent=x[1];b.appendChild(d);b.appendChild(t);
      b.addEventListener('click',function(){st.p=x[0];apply();});sw.appendChild(b);
    });
    panel.appendChild(sw);
    var md=document.createElement('div');md.className='th-mode';
    [['light','☀ فاتح'],['dark','☾ داكن']].forEach(function(x){
      var b=document.createElement('button');b.type='button';b.setAttribute('data-m',x[0]);b.textContent=x[1];
      b.addEventListener('click',function(){st.m=x[0];apply();});md.appendChild(b);
    });
    panel.appendChild(md);
    document.body.appendChild(panel);document.body.appendChild(btn);
    btn.addEventListener('click',function(){var o=panel.hidden;panel.hidden=!o;btn.setAttribute('aria-expanded',o?'true':'false');});
    document.addEventListener('click',function(e){if(!panel.hidden&&!panel.contains(e.target)&&!btn.contains(e.target)){panel.hidden=true;btn.setAttribute('aria-expanded','false');}});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){panel.hidden=true;btn.focus();}});
    sync();
  }
  if(document.body)build();else document.addEventListener('DOMContentLoaded',build);
})();
