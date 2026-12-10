#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Puts the contact email and the developer credit on the Atakallam site.

- contact page: the email becomes the primary route, GitHub issues stays as the second card
- about page: a developer card plus the credit in the Android section
- home page: the credit in the Android download block
- every page footer: "صُنع في مصر · تطوير حمادة جابر" (all pages are Arabic; the Latin
  form belongs on English pages, and the site has none)
Nothing else is touched; each step is idempotent.
"""
import os, re, sys, glob

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
def p(*a): return os.path.join(ROOT, *a)
def rd(f): return open(p(f), encoding='utf-8').read()
def wr(f, s): open(p(f), 'w', encoding='utf-8').write(s)

EMAIL = 'hamadagaber42002@gmail.com'
AR_NAME = 'حمادة جابر'
LATIN = 'Hamada Gaber'
changed = []

# ---------- 1. contact page ----------
CONTACT = """<main id="main">
<div class="wrap page-head">
  <div class="crumbs"><a href="index.html">الرئيسية</a> / تواصل</div>
  <h1>تواصل معنا</h1>
  <p class="lede">لو لقيت غلطة في كلمة أو نطق، أو عندك اقتراح درس، أو التطبيق مش شغال عندك — اكتبلنا على الإيميل.</p>
</div>
<section><div class="wrap" style="max-width:720px">
  <div class="grid g2">
    <a class="card" href="mailto:%(email)s"><h3>الإيميل</h3><p>أسرع طريقة للتواصل: لأي سؤال، أو اقتراح درس، أو مشكلة في التطبيق أو الموقع.</p><span class="meta ltr">%(email)s</span></a>
    <a class="card" href="https://github.com/hamadagaber42002-netizen/atakallam/issues" rel="noopener"><h3>بلّغ عن مشكلة على <span class="ltr">GitHub</span></h3><p>لو عندك حساب على <span class="ltr">GitHub</span>: افتح بلاغ واكتب فيه نوع الموبايل وإيه اللي حصل.</p><span class="meta">github.com/hamadagaber42002-netizen/atakallam ←</span></a>
  </div>
  <div class="note" style="margin-top:18px">الموقع والتطبيق بيتعملوا بإيد واحدة (%(name)s)، فممكن الرد يتأخر شوية. بنقرا كل حاجة بتوصلنا.</div>
</div></section>
</main>""" % {'email': EMAIL, 'name': AR_NAME}

c = rd('contact.html')
new = re.sub(r'<main id="main">.*?</main>', lambda _m: CONTACT, c, count=1, flags=re.S)
if new != c:
    wr('contact.html', new); changed.append('contact.html')

# ---------- 2. about page: developer card + Android credit ----------
ab = rd('about.html')
if 'من المطوّر' not in ab:
    card = ('      <div class="card" style="margin-top:14px"><h3>من المطوّر</h3>'
            '<p>أتكلم من تطوير %s: تطبيق أندرويد وموقع واحد، بناهما شخص واحد. '
            'كل الشرح والجمل والقواعد مكتوبة له خصيصاً، وأي ملاحظة توصله مباشرة من '
            '<a href="contact.html">صفحة التواصل</a>.</p></div>\n' % AR_NAME)
    anchor = '      <div class="card" style="margin-top:14px"><h3>يعمل دون اتصال</h3>'
    assert anchor in ab, 'about: card anchor missing'
    ab = ab.replace(anchor, card + anchor, 1)
    wr('about.html', ab); changed.append('about.html')

ab = rd('about.html')
if 'التطبيق من تطوير' not in ab:
    anchor = '<div class="note">لا يطلب التطبيق إلا صلاحية الإنترنت (للإعلانات).'
    assert anchor in ab, 'about: android note missing'
    ab = ab.replace(anchor, '<p>التطبيق من تطوير %s.</p>\n  ' % AR_NAME + anchor, 1)
    wr('about.html', ab)
    if 'about.html' not in changed: changed.append('about.html')

# ---------- 3. home page: credit in the Android download block ----------
ix = rd('index.html')
if 'التطبيق من تطوير' not in ix:
    anchor = '<small>يُفتح الموقع من المتصفح، ويمكنك إضافته إلى الشاشة الرئيسية ليعمل كالتطبيق دون تحميل.</small>'
    assert anchor in ix, 'index: download small missing'
    ix = ix.replace(anchor, anchor + '\n    <small>التطبيق من تطوير %s.</small>' % AR_NAME, 1)
    wr('index.html', ix); changed.append('index.html')

# ---------- 4. footer credit on every page ----------
OLD = '<span>صُنع في مصر</span>'
NEW = '<span>صُنع في مصر · تطوير %s</span>' % AR_NAME
foot = 0
for f in sorted(glob.glob(p('*.html'))):
    s = open(f, encoding='utf-8').read()
    if OLD in s:
        open(f, 'w', encoding='utf-8').write(s.replace(OLD, NEW))
        foot += 1
if foot:
    changed.append('footer on %d pages' % foot)

print('changed:', len(changed))
for c in changed: print('  ', c)
