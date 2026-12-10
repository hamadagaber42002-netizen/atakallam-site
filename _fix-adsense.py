#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build-time fixes so the Atakallam site is ready for AdSense review.

- pre-renders the pages that used to paint their rows from JSON in the browser
- gives the per-language pages a real heading, lede and crawlable section links
- rewrites the privacy policy (ads/cookies disclosure) and refreshes the about page
- removes stray probe files, regenerates sitemap.xml, adds ads.txt, noindexes utility pages
Content (lessons, words, grammar, conversations) is never rewritten.
"""
import json, os, re, html, sys, glob

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
def p(*a): return os.path.join(ROOT, *a)
def rd(f): return open(p(f), encoding='utf-8').read()
def wr(f, s): open(p(f), 'w', encoding='utf-8').write(s)

def esc(t):  # textContent
    return html.escape(str(t), quote=False)
def att(t):  # setAttribute
    return html.escape(str(t), quote=True)

SVG = ('<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'
       '<path d="M3 9v6h4l5 5V4L7 9H3z"/>'
       '<path d="M16.5 8.6a4.5 4.5 0 0 1 0 6.8l-1-1.2a3.2 3.2 0 0 0 0-4.4l1-1.2z"/>'
       '<path d="M18.8 6a8 8 0 0 1 0 12l-1-1.2a6.6 6.6 0 0 0 0-9.6l1-1.2z"/></svg>')
def spk(t):
    return ('<button type="button" class="spk" data-say="%s" aria-label="اسمع" title="اسمع">%s</button>'
            % (att(t), SVG))

def render_grammar(d):
    out = []
    for lv in d['levels']:
        out.append('<section id="%s"><div class="wrap">' % att(str(lv['lv']).lower()))
        out.append('<h2>المستوى <span class="ltr">%s</span> — %s <span style="font-size:.62em;'
                   'font-weight:600;color:var(--ink-soft)">· %d قاعدة</span></h2>'
                   % (esc(lv['lv']), esc(lv['name']), len(lv['rules'])))
        for r in lv['rules']:
            out.append('<h3 style="margin-top:26px">%s</h3>' % esc(r['t']))
            out.append('<p class="lede">%s</p>' % r['d'])
            out.append('<div class="table" style="margin-bottom:30px">')
            for ex in r['ex']:
                out.append('<div class="row"><div class="en">%s</div><div class="pron">%s</div>'
                           '<div class="ar">%s</div>%s</div>' % (esc(ex[0]), esc(ex[1]), esc(ex[2]), spk(ex[0])))
            out.append('</div>')
        out.append('</div></section>')
    return '\n'.join(out)

def render_convos(d):
    out = ['<section><div class="wrap">',
           '<div class="tip" style="margin-bottom:20px">%s</div>' % d.get('tip', '')]
    for i, x in enumerate(d['dlgs']):
        out.append('<div class="convo" id="c%d"><h3>%d. %s <small style="color:var(--ink-soft);'
                   'font-size:.7em;font-weight:400">%s</small></h3>'
                   % (i + 1, i + 1, esc(x['title']), esc(x['lv'])))
        for l in x['lines']:
            out.append('<div class="bubble"><div class="av">%s</div><div class="body">'
                       '<div class="who">%s</div><div class="en">%s</div><div class="pron">%s</div>'
                       '<div class="ar">%s</div><div class="acts">%s</div></div></div>'
                       % (esc(str(l[0])[:2]), esc(l[0]), esc(l[1]), esc(l[2]), esc(l[3]), spk(l[1])))
        out.append('</div>')
    out.append('</div></section>')
    return '\n'.join(out)

def page_html(src):
    d = json.loads(rd(src))
    if 'parts' in d:
        return '\n'.join(json.loads(rd(u))['html'] for u in d['parts'])
    if 'html' in d:
        return d['html']
    return render_grammar(d) if 'levels' in d else render_convos(d)

changed = []

# ---------- 1. pre-render the JSON-driven pages ----------
def find_pd_root(s):
    """Return (start, end, attrs) of the whole <div id="pd-root">...</div> block."""
    m = re.search(r'<div id="pd-root"([^>]*)>', s)
    if not m:
        return None
    start, i, depth = m.start(), m.end(), 1
    while depth:
        nxt_open = s.find('<div', i)
        nxt_close = s.find('</div>', i)
        if nxt_close < 0:
            raise SystemExit('unbalanced pd-root')
        if 0 <= nxt_open < nxt_close:
            depth += 1; i = nxt_open + 4
        else:
            depth -= 1; i = nxt_close + 6
    return start, i, m.group(1)

pre = 0
for f in sorted(glob.glob(p('*.html'))):
    name = os.path.basename(f)
    s = open(f, encoding='utf-8').read()
    found = find_pd_root(s)
    if not found:
        continue
    start, end, attrs = found
    if 'data-prerendered' in attrs:
        continue
    src = re.search(r'data-src="([^"]+)"', attrs).group(1)
    body = page_html(src)
    if len(body) < 5000:
        raise SystemExit('refusing: %s rendered only %d bytes' % (name, len(body)))
    attrs = attrs.replace(' data-prerendered="1"', '')
    new = '<div id="pd-root"%s data-prerendered="1">\n%s\n</div>' % (attrs, body)
    s = s[:start] + new + s[end:]
    open(f, 'w', encoding='utf-8').write(s)
    changed.append(name); pre += 1

# page-data.js: do not paint over what the build already rendered
js = rd('assets/page-data.js')
if "getAttribute('data-prerendered')" not in js:
    anchor = "  var src = root.getAttribute('data-src');\n"
    guard = (anchor +
             "  /* rendered into the HTML at build time: nothing to fetch, just honour a deep link.\n"
             "     Keyed on the build marker, not on children: an older cached copy of the page has a\n"
             "     <noscript> child but no rows, and must still paint from its JSON. */\n"
             "  if (root.getAttribute('data-prerendered') === '1') {\n"
             "    jumpToHash();\n"
             "    if (document.fonts && document.fonts.ready && document.fonts.ready.then) document.fonts.ready.then(jumpToHash);\n"
             "    return;\n"
             "  }\n")
    assert anchor in js
    wr('assets/page-data.js', js.replace(anchor, guard, 1))
    changed.append('assets/page-data.js')

# ---------- 2. per-language pages: real h1/lede + crawlable links ----------
def ar_count(n, one, dual, plur, sing):
    n = int(n or 0)
    if n == 1: return one
    if n == 2: return dual
    m = n % 100
    return ('%s %s' % (format(n, ','), plur)) if 3 <= m <= 10 else ('%s %s' % (format(n, ','), sing))

SECTIONS = [  # (suffix, label, fallback-for-english)
    ('alphabet', 'الحروف والنطق'),
    ('numbers',  'الأرقام'),
    ('phrases',  'الجمل اليومية'),
    ('words',    'الكلمات'),
    ('conversations', 'المحادثات'),
    ('grammar',  'القواعد'),
    ('test',     'الاختبار'),
]
for f in sorted(glob.glob(p('lang-*.html'))):
    name = os.path.basename(f)
    code = name[len('lang-'):-len('.html')]
    s = open(f, encoding='utf-8').read()
    if 'class="lg-static"' in s:
        continue
    m = re.search(r'window\.ATK_LANGS=(\[.*?\]);', s, re.S)
    if not m:
        continue
    arr = json.loads(m.group(1))
    L = next((x for x in arr if x.get('c') == code and x.get('ready')), None)
    if not L:
        continue
    n = L['n']
    lede = ((('قاموس فيه %s كلمة بمعانيها العربية، و' % format(n['dict'], ',')) if n.get('dict') else '') +
            ar_count(n['words'], 'كلمة مختارة بالمواضيع', 'كلمتان مختارتان بالمواضيع',
                     'كلمات مختارة بالمواضيع', 'كلمة مختارة بالمواضيع') + '، و' +
            ar_count(n['sents'], 'جملة واحدة', 'جملتان', 'جمل', 'جملة') + '، و' +
            ar_count(n['dlgs'], 'محادثة واحدة', 'محادثتان', 'محادثات', 'محادثة') + '.')
    s2 = s.replace('<h1 id="lg-title">اللغة</h1>', '<h1 id="lg-title">%s</h1>' % esc(L['ar']), 1)
    s2 = s2.replace('<p class="lede" id="lg-lede"></p>',
                    '<p class="lede" id="lg-lede">%s</p>' % esc(lede), 1)
    links = []
    for suf, label in SECTIONS:
        for cand in ('%s-%s.html' % (code, suf), '%s.html' % suf):
            if os.path.exists(p(cand)):
                links.append('<a class="chip" href="%s">%s</a>' % (cand, label))
                break
    block = ('\n<section class="lg-static" style="padding:4px 0 34px"><div class="wrap">\n'
             '  <h2 style="font-size:1.05rem;margin:0 0 10px">أقسام %s على الموقع</h2>\n'
             '  <div class="chips">%s</div>\n'
             '  <p style="color:var(--ink-soft);font-size:.9rem;margin-top:12px">'
             'كل قسم يفتح في صفحته الكاملة، ويشتغل دون اتصال بعد أول زيارة.</p>\n'
             '</div></section>\n') % (esc(L['ar']), ''.join(links))
    assert '</main>' in s2
    s2 = s2.replace('</main>', block + '</main>', 1)
    if s2 != s:
        open(f, 'w', encoding='utf-8').write(s2)
        changed.append(name)

# ---------- 3. privacy policy ----------
PRIVACY = """<main id="main">
<div class="wrap page-head">
  <div class="crumbs"><a href="index.html">الرئيسية</a> / الخصوصية</div>
  <h1>سياسة الخصوصية</h1>
  <p class="lede">آخر تحديث: ١٠ ديسمبر ٢٠٢٦</p>
</div>
<section><div class="wrap" style="max-width:760px">
  <p>توضّح هذه الصفحة ما يجمعه موقع أتكلم وتطبيق أتكلم من بيانات، وكيف تُستخدم. الموقع والتطبيق مجانيان، ولا يحتاجان إلى حساب.</p>

  <h2>لا نطلب منك بيانات شخصية</h2>
  <p>الموقع لا يطلب الاسم ولا البريد الإلكتروني ولا رقم الهاتف، ولا يوجد تسجيل دخول ولا ملف شخصي. لا نبيع أي بيانات ولا نشاركها مع أي جهة، ولا نستخدمها للإعلانات المخصّصة على مستوى حسابك.</p>

  <h2>ما يُحفظ على جهازك</h2>
  <p>يُحفظ تقدّمك في الاختبار، والكلمات التي علّمتها كمحفوظة، والمستوى الذي اخترته، والوضع الليلي، في ذاكرة المتصفح المحلية (<span class="ltr">localStorage</span>) على جهازك، ولا تُرسل إلى أي مكان. يمكنك مسحها في أي وقت من إعدادات المتصفح.</p>
  <p>يستخدم الموقع عاملاً للخدمة (<span class="ltr">service worker</span>) يخزّن صفحات الموقع على جهازك حتى تعمل دون اتصال، وهذا التخزين يخصّ جهازك فقط.</p>

  <h2>إحصاءات الزيارات</h2>
  <p>نستخدم <span class="ltr">Cloudflare Web Analytics</span> لمعرفة عدد الزيارات والصفحات الأكثر قراءة. هذه الخدمة لا تستخدم ملفات تعريف ارتباط ولا تحتفظ بعنوان <span class="ltr">IP</span>، وتعطي أرقاماً مجمّعة فقط دون تعريف الزائر.</p>

  <h2>الإعلانات</h2>
  <p>الموقع يعتمد على إعلانات <span class="ltr">Google AdSense</span> لتغطية تكاليف التشغيل، وقد لا تظهر إعلانات في كل الصفحات. عند عرض الإعلانات:</p>
  <ul>
    <li>تستخدم شركات خارجية، ومنها <span class="ltr">Google</span>، ملفات تعريف ارتباط لعرض إعلانات بناءً على زياراتك السابقة لهذا الموقع أو لمواقع أخرى.</li>
    <li>يتيح استخدام <span class="ltr">Google</span> لملفات تعريف الارتباط الإعلانية لها ولشركائها عرض إعلانات لمستخدمي هذا الموقع.</li>
    <li>يمكنك إيقاف الإعلانات المخصّصة من <a href="https://www.google.com/settings/ads" rel="noopener">إعدادات إعلانات Google</a>، أو إيقاف ملفات تعريف الارتباط الخاصة بشركات خارجية من <a href="https://www.aboutads.info/choices/" rel="noopener">aboutads.info/choices</a>.</li>
    <li>تفاصيل استخدام <span class="ltr">Google</span> للبيانات في المواقع الشريكة: <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">policies.google.com/technologies/partner-sites</a></li>
  </ul>
  <p>إذا كنت في الاتحاد الأوروبي أو المملكة المتحدة، تُطلب موافقتك على الإعلانات المخصّصة قبل عرضها، ويمكنك تغيير اختيارك في أي وقت من إعدادات الموقع.</p>

  <h2>تطبيق الأندرويد</h2>
  <p>التطبيق لا يطلب حساباً، وتقدّمك في الدروس محفوظ على جهازك فقط. يعرض التطبيق إعلانات <span class="ltr">Google AdMob</span>، التي قد تجمع معرّف الإعلانات ومعلومات تقنية عن الجهاز. يمكنك إيقاف تخصيص الإعلانات من إعدادات جهازك: الإعدادات ← جوجل ← الإعلانات. التطبيق يطلب صلاحية الإنترنت فقط، والدروس تعمل دون اتصال.</p>

  <h2>الأطفال</h2>
  <p>الموقع والتطبيق غير موجّهين للأطفال تحت ١٣ سنة، ولا نجمع بيانات منهم عن قصد.</p>

  <h2>تغييرات هذه السياسة</h2>
  <p>إذا تغيّر ما نجمعه أو طريقة استخدامه، تُحدَّث هذه الصفحة مع تاريخ التحديث أعلاها.</p>

  <h2>التواصل</h2>
  <p>لأي سؤال عن الخصوصية أو لطلب حذف بيانات: <a href="contact.html">صفحة التواصل</a>.</p>

  <hr class="sep">
  <div dir="ltr" lang="en" style="text-align:left">
    <h2>Privacy Policy (English)</h2>
    <p>Atakallam is a free website and Android app that teaches languages in Arabic. It does not ask for an account, a name, an email address or a phone number.</p>
    <p><strong>Stored on your device only:</strong> quiz progress, the words you mark as memorized, your chosen level and the light or dark theme are kept in your browser's local storage and are never uploaded. A service worker caches pages so the site works offline.</p>
    <p><strong>Visit statistics:</strong> Cloudflare Web Analytics counts page views in aggregate. It sets no cookies and does not keep IP addresses.</p>
    <p><strong>Advertising:</strong> the site is supported by Google AdSense, so ads may not appear on every page. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this and other websites; Google's use of advertising cookies enables it and its partners to serve ads to you. You can opt out of personalized advertising in <a href="https://www.google.com/settings/ads" rel="noopener">Google Ads Settings</a> or opt out of third-party vendor cookies at <a href="https://www.aboutads.info/choices/" rel="noopener">aboutads.info/choices</a>. See <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">how Google uses information from partner sites</a>.</p>
    <p><strong>Android app:</strong> shows Google AdMob ads, which may collect an advertising identifier and technical device information; ad personalization can be turned off in your device settings. The app requests only the Internet permission.</p>
    <p>Not directed to children under 13. Questions: <a href="contact.html">contact page</a>.</p>
  </div>
</div></section>
</main>"""
priv = rd('privacy.html')
new_priv = re.sub(r'<main id="main">.*?</main>', lambda _m: PRIVACY, priv, count=1, flags=re.S)
assert new_priv != priv and 'aboutads.info' in new_priv
wr('privacy.html', new_priv); changed.append('privacy.html')

# ---------- 4. about page ----------
ABOUT = """<main id="main">
<div class="wrap page-head">
  <div class="crumbs"><a href="index.html">الرئيسية</a> / عن أتكلم</div>
  <h1>عن أتكلم</h1>
  <p class="lede">بدأ أتكلم تطبيق أندرويد لتعليم اللغات بالعربية، وله الآن نسخة ويب كاملة تُفتح من المتصفح على أي جهاز.</p>
</div>
<section><div class="wrap">
  <div class="grid g2">
    <div>
      <h2>لماذا أُنشئ؟</h2>
      <p>أغلب دورات اللغات إما مدفوعة، أو تحتاج اتصالاً بالإنترنت طوال الوقت، أو تشرح بلغة لا تبدأ من العربية. أُعدّ أتكلم ليكون مجانياً، بشرح عربي واضح، ويعمل دون اتصال بعد أول زيارة.</p>
      <h2>ماذا يحتوي الموقع؟</h2>
      <ul>
        <li>ثماني لغات: الإنجليزية والألمانية والروسية والفرنسية والإسبانية والإيطالية والبرتغالية والتركية</li>
        <li>الحروف وصوت كل حرف، والأرقام، والكلمات، والجمل اليومية، والمحادثات الكاملة، وقواعد كل لغة مرتّبة على المستويات من <span class="ltr">A1</span> إلى <span class="ltr">C2</span></li>
        <li>قاموس كبير للإنجليزية والألمانية والروسية، مع المعنى العربي والنطق</li>
        <li>اختبار من عشر مراحل، وكل مرحلة تفتح التالية</li>
        <li>نطق مكتوب بالحروف العربية لكل جملة، وزرّ صوت يقرأ النطق الصحيح</li>
        <li>الاختبار والمراجعة والتقدّم محفوظة في متصفحك، دون حساب</li>
      </ul>
    </div>
    <div>
      <div class="card"><h3>مكتوب لا منقول</h3><p>كل الشرح والجمل والمحادثات مكتوبة للموقع والتطبيق نفسه، ولا توجد فيه فيديوهات أو صفحات مأخوذة من قنوات أخرى. القواميس وحدها مبنية على بيانات Wiktionary بترخيص <span class="ltr">CC BY-SA 4.0</span>، ومذكور ذلك في تذييل صفحات اللغات.</p></div>
      <div class="card" style="margin-top:14px"><h3>لا حساب ولا تتبّع شخصي</h3><p>لا نطلب اسمك ولا بريدك، ولا يوجد تسجيل دخول. تقدّمك محفوظ في المتصفح على جهازك فقط. نستخدم إحصاءات زيارات مجمّعة من Cloudflare بلا ملفات تعريف ارتباط، وتفاصيل ذلك في <a href="privacy.html">سياسة الخصوصية</a>.</p></div>
      <div class="card" style="margin-top:14px"><h3>يعمل دون اتصال</h3><p>يُحفظ الموقع على جهازك عند أول زيارة، ثم يُفتح دون اتصال. يمكنك إضافته إلى الشاشة الرئيسية ليعمل كالتطبيق.</p></div>
    </div>
  </div>
</div></section>
<section><div class="wrap">
  <h2>كيف تشغّل التطبيق على أندرويد</h2>
  <ol>
    <li>نزّل ملف الـ <span class="ltr">APK</span> من <a href="https://github.com/hamadagaber42002-netizen/atakallam/releases/download/v1.1/2-atakallam-v1.1.apk">صفحة التحميل</a>.</li>
    <li>افتح الملف، وإن طلب المتصفح إذن التثبيت فوافق.</li>
    <li>إن ظهرت رسالة <span class="ltr">Play Protect</span> مثل «تطبيق غير معروف»، وذلك لأن التطبيق ليس على <span class="ltr">Google Play</span>. اختر «فحص التطبيق» وأكمل.</li>
    <li>إن كانت لديك نسخة قديمة، فاحذفها أولاً قبل التثبيت.</li>
  </ol>
  <div class="note">لا يطلب التطبيق إلا صلاحية الإنترنت (للإعلانات). لا كاميرا ولا ميكروفون ولا رسائل ولا جهات اتصال.</div>
</div></section>
<section><div class="wrap">
  <h2>كيف تضيف الموقع إلى الشاشة الرئيسية</h2>
  <div class="grid g2">
    <div class="card"><h3>أندرويد (كروم)</h3><p>افتح الموقع، واضغط على النقاط الثلاث في الأعلى، واختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».</p></div>
    <div class="card"><h3>آيفون (سفاري)</h3><p>اضغط على زر المشاركة في الأسفل، واختر «إضافة إلى الشاشة الرئيسية».</p></div>
  </div>
</div></section>
</main>"""
ab = rd('about.html')
new_ab = re.sub(r'<main id="main">.*?</main>', lambda _m: ABOUT, ab, count=1, flags=re.S)
assert new_ab != ab
wr('about.html', new_ab); changed.append('about.html')

# ---------- 5. sitemap ----------
BASE = 'https://hamadagaber42002-netizen.github.io/atakallam-site/'
SKIP = {'404.html', 'offline.html', 'googlee2fb1def6908f39c.html', 'lang.html'}
urls = [BASE] + [BASE + os.path.basename(f) for f in sorted(glob.glob(p('*.html')))
                 if os.path.basename(f) not in SKIP]
sitemap = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
           ''.join('  <url><loc>%s</loc></url>\n' % u for u in urls) + '</urlset>\n')
wr('sitemap.xml', sitemap); changed.append('sitemap.xml')

# ---------- 6. ads.txt, noindex, cache bump, stray files ----------
wr('ads.txt', 'google.com, pub-4983567276425793, DIRECT, f08c47fec0942fa0\n')
changed.append('ads.txt')

for f in ('404.html', 'offline.html'):
    s = rd(f)
    if 'name="robots"' not in s:
        s = re.sub(r'(<meta charset="[^"]*">)', r'\1\n<meta name="robots" content="noindex">', s, count=1)
        wr(f, s); changed.append(f)

sw = rd('sw.js')
m = re.search(r"const VERSION = 'atakallam-v(\d+)'", sw)
if m:
    sw = sw.replace(m.group(0), "const VERSION = 'atakallam-v%d'" % (int(m.group(1)) + 1), 1)
    wr('sw.js', sw); changed.append('sw.js')

for junk in ('37-_p.txt', '38-_b60.txt', '_t.js', '32-sitemap.xml'):
    if os.path.exists(p(junk)):
        os.remove(p(junk)); changed.append('-' + junk)

print('changed:', len(changed))
for c in changed: print('  ', c)
