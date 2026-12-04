# موقع أتكلم — نسخة الويب

موقع ثابت (HTML/CSS/JS) جاهز للنشر مجاناً على GitHub Pages أو Cloudflare Pages.
من غير دومين، من غير سيرفر، ومن غير قاعدة بيانات.

## الملفات

- `index.html` الصفحة الرئيسية
- `lessons.html` فهرس الدروس + خطة ٣٠ يوم
- `alphabet.html` الحروف والأصوات + التراكيب
- `numbers.html` الأرقام من صفر لمليون
- `words.html` ١٠٢٠ كلمة في ٤٢ موضوع (مع بحث)
- `phrases.html` ١٣٧ جملة يومية
- `conversations.html` ٢٠ محادثة كاملة
- `grammar.html` الضمائر و am/is/are والسؤال والنفي
- `test.html` الاختبار: ١٠ مراحل × ١٠ أسئلة
- `about.html` عن التطبيق + طريقة التثبيت
- `privacy.html` الخصوصية (عربي/إنجليزي)
- `contact.html` التواصل
- `offline.html` صفحة بديلة لو مفيش نت
- `manifest.webmanifest` + `sw.js` عشان الموقع يشتغل PWA وأوفلاين
- `assets/` الستايل والسكربت والأيقونات، `fonts/` خطوط محلية

## النشر على GitHub Pages (مجاني)

1. اعمل ريبو جديد اسمه مثلاً `atakallam-site` على GitHub.
2. ارفع كل ملفات الفولدر دا في الروت.
3. Settings ← Pages ← Source: Deploy from a branch ← `main` / `root` ← Save.
4. اللينك هيبقى: `https://USERNAME.github.io/atakallam-site/`

> الريبو الحالي `atakallam` فيه صفحة تحميل التطبيق. الأفضل نسيبها زي ما هي ونحط الموقع في ريبو جديد،
> أو نحط ملفات الموقع في فولدر `site/` جوه نفس الريبو.

## Cloudflare Pages (بديل مجاني وأسرع في مصر)

1. اعمل حساب Cloudflare مجاني ← Workers & Pages ← Create ← Pages ← Upload assets.
2. ارفع الفولدر زي ما هو. اللينك هيبقى `https://atakallam.pages.dev`.

## إعلانات أدسنس لاحقاً

1. الموقع لازم يبقى منشور وفيه زوار ومحتوى حقيقي الأول.
2. بعد الموافقة، حط كود أدسنس في `<head>` في كل صفحة، وبدّل المساحة `<div class="ad-slot">` بكود الوحدة.
3. حدّث `privacy.html` قبل التفعيل.

## تعديل المحتوى

كل الدروس متولّدة من بيانات التطبيق. لو عايز تعدل كلمة أو جملة، عدّلها في الصفحة نفسها مباشرة
(كل الصفحات HTML ثابت، مفيش بناء مطلوب).
