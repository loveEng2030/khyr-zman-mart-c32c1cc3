# نشر متجر خير زمان على Cloudflare مع الحفاظ على بياناته

## الهدف
نشر نسخة الموقع الحالية على Cloudflare، دون إنشاء مشروع جديد أو نقل أو تعديل منتجات المتجر وصوره أو حسابات العملاء.

## ما تأكدنا منه
المشروع يستخدم TanStack Start ومهيأ لـCloudflare Workers عبر إعداد Vite وملف Wrangler الحالي. لذلك سننشره كـWorker يعمل معه العرض والوظائف الخادمية، لا كصفحة ثابتة فقط. سيظل Lovable Cloud مصدر بيانات المتجر الحالي. توثيق Cloudflare يدعم نشر TanStack Start على Workers وربطه بمستودع GitHub للنشر التلقائي.

## الخطوات
1. ينتظر المستخدم تفعيل صلاحية ربط GitHub من مسؤول مساحة Share2Learn.
2. بعد التفعيل، يربط المشروع بمستودع GitHub من إعدادات Git في Lovable، مع الحفاظ على اتصال المشروع الحالي.
3. يربط مستودع GitHub بـCloudflare Workers ويضبط النشر التلقائي من الفرع المختار.
4. يراجع إعدادات البناء ومتغيرات التشغيل المطلوبة من المشروع، ويضيفها إلى إعدادات Cloudflare دون عرض أي مفاتيح في المحادثة.
5. ينشر الموقع على Cloudflare ويختبر الصفحة الرئيسية، تسجيل الدخول، تحميل المنتجات والصور، ومسار إداري واحد.
6. يتأكد أن الموقع المنشور ما زال يقرأ بيانات Lovable Cloud الحالية، دون استيراد أو حذف أو تعديل صفوف أو ملفات.

## ما سيبقى كما هو
- المنتجات والأسعار والصور والطلبات وحسابات العملاء تبقى في Lovable Cloud.
- لا تُنشأ قاعدة بيانات بديلة ولا تُنقل بيانات.
- النشر على Cloudflare لا يغيّر نشر Lovable الحالي؛ أي تغيير في واجهة الموقع على Cloudflare يتبع مزامنة Git وإعدادات النشر.

## ما ينتظر
تفعيل مسؤول مساحة Share2Learn اتصال GitHub. لن يبدأ ربط المستودع أو نشر Cloudflare قبل توفره.

## تفاصيل تقنية
- استخدام إعداد Cloudflare Workers الموجود بالفعل وWrangler، والتحقق من أمر النشر الفعلي قبل ضبط CI.
- نسخ متغيرات البيئة اللازمة فقط إلى إعدادات Worker مع إبقاء القيم السرية سرية.
- التحقق من إعداد نطاق Cloudflare وإضافته ضمن عناوين إعادة التوجيه المسموحة لتسجيل الدخول عند استخدام نطاق جديد.

## مراجع
- [Cloudflare: TanStack Start على Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/)
- [Cloudflare: ربط GitHub بـWorkers](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/)
- [Lovable: النشر خارج Lovable](https://docs.lovable.dev/tips-tricks/external-deployment-hosting)
