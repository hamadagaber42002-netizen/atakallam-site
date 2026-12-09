/* Renders the grammar and conversation pages from their JSON assets.
   The page carries only the shell; the rows live in assets/data/<code>-<kind>.json
   so each page stays small enough to publish. Markup matches the earlier
   server-rendered pages class for class, so styles.css and app.js work unchanged. */
(function () {
  var root = document.getElementById('pd-root');
  if (!root) return;
  var kind = root.getAttribute('data-kind');
  var src = root.getAttribute('data-src');
  var SPK = '<button type="button" class="spk" aria-label="اسمع" title="اسمع">'
    + '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'
    + '<path d="M3 9v6h4l5 5V4L7 9H3z"/>'
    + '<path d="M16.5 8.6a4.5 4.5 0 0 1 0 6.8l-1-1.2a3.2 3.2 0 0 0 0-4.4l1-1.2z"/>'
    + '<path d="M18.8 6a8 8 0 0 1 0 12l-1-1.2a6.6 6.6 0 0 0 0-9.6l1-1.2z"/></svg></button>';

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function spkBtn(text) {
    var t = document.createElement('template');
    t.innerHTML = SPK;
    var b = t.content.firstChild;
    b.setAttribute('data-say', text);
    return b;
  }
  function fail() {    var w = el('div', 'wrap');
    var tip = el('div', 'tip', 'تعذّر تحميل محتوى الصفحة. حدّث الصفحة أو تحقق من الاتصال.');
    w.appendChild(tip);
    root.appendChild(w);
  }

  function renderGrammar(d) {
    var frag = document.createDocumentFragment();
    d.levels.forEach(function (lv) {
      var sec = el('section');
      sec.id = lv.lv.toLowerCase();
      var wrap = el('div', 'wrap');
      var h2 = el('h2');
      h2.appendChild(document.createTextNode('المستوى '));
      h2.appendChild(el('span', 'ltr', lv.lv));
      h2.appendChild(document.createTextNode(' — ' + lv.name + ' '));
      var cnt = el('span', null, '· ' + lv.rules.length + ' قاعدة');
      cnt.setAttribute('style', 'font-size:.62em;font-weight:600;color:var(--ink-soft)');
      h2.appendChild(cnt);
      wrap.appendChild(h2);
      lv.rules.forEach(function (r) {
        var h3 = el('h3', null, r.t);
        h3.setAttribute('style', 'margin-top:26px');
        wrap.appendChild(h3);
        var p = el('p', 'lede');
        p.innerHTML = r.d;
        wrap.appendChild(p);
        var tbl = el('div', 'table');
        tbl.setAttribute('style', 'margin-bottom:30px');
        r.ex.forEach(function (ex) {
          var row = el('div', 'row');
          row.appendChild(el('div', 'en', ex[0]));
          row.appendChild(el('div', 'pron', ex[1]));
          row.appendChild(el('div', 'ar', ex[2]));
          row.appendChild(spkBtn(ex[0]));
          tbl.appendChild(row);
        });
        wrap.appendChild(tbl);
      });
      sec.appendChild(wrap);
      frag.appendChild(sec);
    });
    root.appendChild(frag);
  }

  function renderConvos(d) {
    var sec = el('section');
    var wrap = el('div', 'wrap');
    var tip = el('div', 'tip', d.tip);
    tip.setAttribute('style', 'margin-bottom:20px');
    wrap.appendChild(tip);
    d.dlgs.forEach(function (x, i) {
   The page carries only the shell; the rows live in assets/data/<code>-<kind>.json
   so each page stays small enough to publish. Markup matches the earlier
   server-rendered pages class for class, so styles.css and app.js work unchanged. */
(function () {
  var root = document.getElementById('pd-root');
  if (!root) return;
  var kind = root.getAttribute('data-kind');
  var src = root.getAttribute('data-src');
  var SPK = '<button type="button" class="spk" aria-label="اسمع" title="اسمع">'
    + '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'
    + '<path d="M3 9v6h4l5 5V4L7 9H3z"/>'
    + '<path d="M16.5 8.6a4.5 4.5 0 0 1 0 6.8l-1-1.2a3.2 3.2 0 0 0 0-4.4l1-1.2z"/>'
    + '<path d="M18.8 6a8 8 0 0 1 0 12l-1-1.2a6.6 6.6 0 0 0 0-9.6l1-1.2z"/></svg></button>';

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function spkBtn(text) {
    var t = document.createElement('template');
    t.innerHTML = SPK;
    var b = t.content.firstChild;
    b.setAttribute('data-say', text);
    return b;
  }
  function fail() {    var w = el('div', 'wrap');
    var tip = el('div', 'tip', 'تعذّر تحميل محتوى الصفحة. حدّث الصفحة أو تحقق من الاتصال.');
    w.appendChild(tip);
    root.appendChild(w);
  }

  function renderGrammar(d) {
    var frag = document.createDocumentFragment();
    d.levels.forEach(function (lv) {
      var sec = el('section');
      sec.id = lv.lv.toLowerCase();
      var wrap = el('div', 'wrap');
      var h2 = el('h2');
      h2.appendChild(document.createTextNode('المستوى '));
      h2.appendChild(el('span', 'ltr', lv.lv));
      h2.appendChild(document.createTextNode(' — ' + lv.name + ' '));
      var cnt = el('span', null, '· ' + lv.rules.length + ' قاعدة');
      cnt.setAttribute('style', 'font-size:.62em;font-weight:600;color:var(--ink-soft)');
      h2.appendChild(cnt);
      wrap.appendChild(h2);
      lv.rules.forEach(function (r) {
        var h3 = el('h3', null, r.t);
        h3.setAttribute('style', 'margin-top:26px');
        wrap.appendChild(h3);
        var p = el('p', 'lede');
        p.innerHTML = r.d;
        wrap.appendChild(p);
        var tbl = el('div', 'table');
        tbl.setAttribute('style', 'margin-bottom:30px');
        r.ex.forEach(function (ex) {
          var row = el('div', 'row');
          row.appendChild(el('div', 'en', ex[0]));
          row.appendChild(el('div', 'pron', ex[1]));
          row.appendChild(el('div', 'ar', ex[2]));
          row.appendChild(spkBtn(ex[0]));
          tbl.appendChild(row);
        });
        wrap.appendChild(tbl);
      });
      sec.appendChild(wrap);
      frag.appendChild(sec);
    });
    root.appendChild(frag);
  }

  function renderConvos(d) {
    var sec = el('section');
    var wrap = el('div', 'wrap');
    var tip = el('div', 'tip', d.tip);
    tip.setAttribute('style', 'margin-bottom:20px');
    wrap.appendChild(tip);
    d.dlgs.forEach(function (x, i) {
      var c = el('div', 'convo');
      c.id = 'c' + (i + 1);
      var h3 = el('h3', null, (i + 1) + '. ' + x.title + ' ');
      var sm = el('small', null, x.lv);
      sm.setAttribute('style', 'color:var(--ink-soft);font-size:.7em;font-weight:400');
      h3.appendChild(sm);
      c.appendChild(h3);
      x.lines.forEach(function (l) {
        var bub = el('div', 'bubble');
        bub.appendChild(el('div', 'av', String(l[0]).slice(0, 2)));
        var body = el('div', 'body');
        body.appendChild(el('div', 'who', l[0]));
        body.appendChild(el('div', 'en', l[1]));
        body.appendChild(el('div', 'pron', l[2]));
        body.appendChild(el('div', 'ar', l[3]));
        var acts = el('div', 'acts');
        acts.appendChild(spkBtn(l[1]));
        body.appendChild(acts);
        bub.appendChild(body);
        c.appendChild(bub);
      });
      wrap.appendChild(c);
    });
    sec.appendChild(wrap);
    root.appendChild(sec);
  }

  function jumpToHash() {
    var h = location.hash;
    if (!h || h.length < 2) return;
    var t = document.getElementById(decodeURIComponent(h.slice(1)));
    if (t && t.scrollIntoView) t.scrollIntoView();
  }

  fetch(src).then(function (r) {
    if (!r.ok) throw new Error('http ' + r.status);
    return r.json();
  }).then(function (d) {
    if (kind === 'grammar') renderGrammar(d); else renderConvos(d);
    /* a deep link (#a1, #b2) arrives before the rows exist, so honour it now,
       and again once the webfonts have settled so the offset is right */
    jumpToHash();
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(jumpToHash);
    }
  }).catch(fail);
})();
