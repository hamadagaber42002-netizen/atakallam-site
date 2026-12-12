const VERSION = 'atakallam-v422';
const PRECACHE = ["./", "./404.html", "./about.html", "./alphabet.html", "./contact.html", "./conversations.html", "./grammar.html", "./index.html", "./lessons.html", "./numbers.html", "./offline.html", "./phrases.html", "./privacy.html", "./test.html", "./words.html", "./assets/styles.css", "./assets/app.js", "./languages.html", "./lang.html", "./assets/langs.js", "./assets/lang/en.json", "./assets/lang/de.json", "./assets/lang/ru.json", "./assets/lang/fr-1.json", "./assets/lang/fr-2.json", "./assets/lang/fr-3.json", "./assets/lang/es.json", "./alphabet-pt.html", "./grammar-pt.html", "./lang-pt.html", "./pt-conversations.html", "./pt-numbers.html", "./pt-phrases.html", "./pt-test.html", "./assets/lang/pt-1.json", "./assets/lang/pt-2.json", "./assets/lang/pt-3.json", "./assets/data/pt-grammar.json", "./assets/data/pt-conversations.json", "./assets/dict/dict-pt.json", "./audio/pt/manifest.json", "./manifest.webmanifest", "./assets/icon-192.png", "./assets/icon-512.png", "./assets/favicon-32.png", "./assets/apple-touch-icon.png", "./fonts/Baloo2-600-latin.woff2", "./fonts/Baloo2-700-latin.woff2", "./fonts/Baloo2-800-latin.woff2", "./fonts/IBMPlexSansArabic-400-arabic.woff2", "./fonts/IBMPlexSansArabic-400-latin.woff2", "./fonts/IBMPlexSansArabic-500-arabic.woff2", "./fonts/IBMPlexSansArabic-500-latin.woff2", "./fonts/IBMPlexSansArabic-600-arabic.woff2", "./fonts/IBMPlexSansArabic-600-latin.woff2", "./fonts/IBMPlexSansArabic-700-arabic.woff2", "./fonts/IBMPlexSansArabic-700-latin.woff2", "./grammar-de.html", "./de-conversations.html", "./fr-conversations.html", "./ru-conversations.html", "./grammar-tr.html", "./tr-conversations.html", "./grammar-es.html", "./es-conversations.html", "./assets/page-data.js", "./assets/data/de-grammar.json", "./assets/data/de-grammar-1.json", "./assets/data/de-grammar-2.json", "./assets/data/de-conversations.json", "./assets/data/fr-conversations.json", "./assets/data/ru-conversations.json", "./assets/data/tr-grammar.json", "./assets/data/tr-grammar-1.json", "./assets/data/tr-grammar-2.json", "./assets/data/tr-conversations.json", "./assets/data/es-grammar.json", "./assets/data/es-conversations.json", "./lang-tr.html", "./alphabet-tr.html", "./tr-numbers.html", "./tr-phrases.html", "./tr-test.html", "./assets/lang/tr-1.json", "./assets/lang/tr-2.json", "./assets/lang/tr-3.json", "./audio/tr/manifest.json", "./lang-it.html", "./alphabet-it.html", "./it-numbers.html", "./it-phrases.html", "./grammar-it.html", "./it-conversations.html", "./it-test.html", "./assets/lang/it-1.json", "./assets/lang/it-2.json", "./assets/lang/it-3.json", "./assets/data/it-grammar.json", "./assets/data/it-conversations.json", "./audio/it/manifest.json", "./lang-nl.html", "./alphabet-nl.html", "./nl-numbers.html", "./nl-phrases.html", "./nl-conversations.html", "./nl-test.html", "./assets/lang/nl-1.json", "./assets/lang/nl-2.json", "./assets/lang/nl-3.json", "./assets/dict/dict-nl.json", "./assets/data/nl-grammar.json", "./assets/data/nl-conversations.json", "./lang-sv.html", "./alphabet-sv.html", "./sv-numbers.html", "./sv-phrases.html", "./sv-conversations.html", "./sv-test.html", "./assets/lang/sv-1.json", "./assets/lang/sv-2.json", "./assets/lang/sv-3.json", "./assets/dict/dict-sv.json", "./assets/data/sv-grammar.json", "./assets/data/sv-conversations.json", "./lang-pl.html", "./alphabet-pl.html", "./pl-numbers.html", "./pl-phrases.html", "./pl-conversations.html", "./pl-test.html", "./assets/lang/pl-1.json", "./assets/lang/pl-2.json", "./assets/lang/pl-3.json", "./assets/dict/dict-pl.json", "./assets/data/pl-grammar.json", "./assets/data/pl-conversations.json", "./grammar-nl.html", "./grammar-sv.html", "./grammar-pl.html"];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){
    return Promise.all(PRECACHE.map(function(u){
      return fetch(new Request(u,{cache:'reload'})).then(function(res){ if(res && res.ok) return c.put(u,res); }).catch(function(){});
    }));
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== VERSION; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // ملفات البيانات والكود: الشبكة أولاً وبتجاوز كاش المتصفح حتى لا يخدم نشر جديد نسخة قديمة
  if (/\.(json|js|css)$/i.test(url.pathname)) {
    e.respondWith(fetch(e.request,{cache:'reload'}).then(function(res){
      if (res && res.ok){ var copy = res.clone(); caches.open(VERSION).then(function(c){ c.put(e.request, copy); }); }
      return res;
    }).catch(function(){ return caches.match(e.request); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(hit){
    if (hit) return hit;
    return fetch(e.request).then(function(res){
      if (res && res.ok){ var copy = res.clone(); caches.open(VERSION).then(function(c){ c.put(e.request, copy); }); }
      return res;
    }).catch(function(){
      if (e.request.mode === 'navigate') return caches.match('./offline.html');
    });
  }));
});
