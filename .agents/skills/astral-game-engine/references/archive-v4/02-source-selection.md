# Source selection — انتخاب بهترین ترکیب

A.0 | فرمان اجرایی انتخاب منبع و اولویت برداشت

قاعده اصلی: برای هر قابلیت تنها یک مالک اصلی در runtime تعیین کن. منابع پشتیبان برای بهبود همان ماژول استفاده شوند، نه ایجاد چند نسخه موازی. برای هر ID در B و C یک تصمیم مستقل ثبت کن: ADOPT (API/package یا Asset آماده)، ADAPT (اقتباس بخش دارای مجوز)، REFERENCE (الهام و پیاده‌سازی مستقل)، DEFER (مرحله بعد) یا REJECT (رد). اگر هیچ قابلیت ارزشمندی وجود ندارد، برداشت اجباری نیست. نام فایل، مسیر تابع/کلاس/Asset و commit را پس از مشاهده واقعی ثبت کن؛ مسیر ساختگی ننویس.

ترتیب اجرای پیشنهادی برای هر زیرسیستم (منبع اول → گزینه پشتیبان؛ فقط پس از Audit):
- Core / build: Three.js + Vite + TypeScript فعلی → بررسی الگوهای موتورهای دیگر فقط در صورت نیاز. Rapier برای یک physics backend. glTF Transform برای pipeline.
- حرکت، دوربین و برخورد: Sketchbook Rapier fork ([79]) → Ecctrl ([81]) → نسخه اصلی/Upgraded Sketchbook برای مقایسه → 2.5D Spider-Verse برای traversal پیشرفته. ابتدا controller سالم موجود را با این منابع مقایسه کن.
- مبارزه: Astral Wake (حلقه اصلی و دشمن/باس) → Skybreak (combo، lock-on، حس ضربه) → Power Trip (قدرت، صدا، جلوه). ماژول واحد Combat + Abilities؛ نه سه سیستم جداگانه.
- انیمیشن: Quaternius [91] → [92] برای شکاف‌ها → animationهای مجاز موجود در مدل‌ها/بازی‌ها. ابتدا retarget کلیپ آماده، بعد تولید اختصاصی.
- شخصیت: [13]، [16]، [19] را برای protagonist/female lead مقایسه کن؛ [18] و [21] برای roster NPC و اصلاحات هنری. [25] برای VRM؛ [14] برای نقش سایبری در صورت تناسب. [27]، [29]، [30] و [43] فقط مرجع مگر اثبات حقوق.
- محیط شهری: [46] + [52] برای محله آزمایشی، [45] یا [48]/[51] برای تکمیل؛ [34] برای ظاهر انیمه‌ای در صورت مجوز و وزن مناسب. random-city برای چیدمان، City Tour برای جایگزین؛ Urbe/Web Engine برای streaming بعد از slice.
- جنگل و زمین: ProcThreeTree برای Asset آماده درخت → Realistic Forest برای توزیع → Watershed برای terrain/landscape آفلاین؛ Natural Disasters برای آب/هوا و Gremlin Church برای معماری انتخابی.
- AI و NPC: state machine و AI آماده مجاز Astral Wake → Recast Navigation JS برای مسیر → Yuka برای steering در صورت نیاز؛ Miniplex یا bitECS برای ECS اگر لازم باشد.
- شیدر و ظاهر: toon/lighting پایه Three.js → GLSL Studies برای توابع منتخب → Postprocessing برای polish اختیاری. Shader Skills فقط ابزار توسعه. هیچ افکت پرهزینه‌ای شرط شروع نیست.
- رانندگی: Sketchbook/Rapier برای پایه → Strada برای handling و جاده → Sunflower Drive برای تجربه ساده و هنری. مدل‌های [59]، [54]، [56]، [57] را بر اساس مجوز و کیفیت مقایسه کن. رانندگی P2 مگر مأموریت اصلی به آن نیاز داشته باشد.
- داستان و رابط: سیستم فعلی یا InkJS، HTML/CSS/SVG؛ کتاب/کمیک، GSAP و سایر ابزارهای نمایشی فقط برای نیاز واقعی. صوت: Web Audio یا Howler، نه چند backend هم‌پوشان.
- ژانرهای آینده: Small Magic برای جادو/تعامل/تخریب محدود، Riposte برای FPS، Grand Theft Chisinau برای تعامل شهری، Strada/Sunflower Drive برای racing؛ اولویت پس از Vertical Slice.

برای هر ماژول خروجی قابل بررسی: ۱. منبع و ID ۲. قابلیت واقعی و مسیر فایل/API ۳. مجوز و provenance ۴. تصمیم و اولویت نهایی ۵. فایل مقصد در engine یا assets ۶. dependency و adapter ۷. تست پذیرش ۸. benchmark در صورت مرتبط بودن ۹. موارد ردشده. فایل SOURCE_EXTRACTION_PLAN.md و SOURCE_REUSE_MATRIX.json را ایجاد و پس از هر مرحله به‌روز کن. آزمون موفقِ یک نمونه باید پیش از ادغام گسترده انجام شود. تمام لینک‌ها حتی P2/P3 را در Audit اولیه ثبت کن، اما وقت توسعه را ابتدا صرف P0/P1 کن.

08 | Audit، امتیازدهی، کاتالوگ و مجوزها

برای هر URL (از جمله forkها، demoها، فهرست‌ها، مدل‌ها، نمونه‌های رایگان و فایل‌های داخل asset pack) یک رکورد قابل رهگیری ایجاد کن:
- ID اصلی کاربر یا ID پایدار؛ نام؛ category؛ URL ورودی؛ canonical URL؛ true download source در صورت وجود؛ صاحب اثر و منبع اصلی؛ تاریخ بررسی؛ commit/tag/version/hash؛ وضعیت دسترسی (reachable / redirected / broken / login-gated / paid / network-blocked / unknown).
- محتوا و کاربرد واقعی؛ تکنولوژی و وابستگی‌ها؛ وضعیت نگهداری؛ build/run status؛ مجوز کد و Assetها به صورت جداگانه؛ لینک سند مجوز؛ وضعیت commercial use، modification، redistribution، attribution، share-alike/copyleft و محدودیت‌های احتمالی.
- وضعیت حقوقی: commercial-safe، attribution-required، non-commercial-only، unknown-needs-review، copyrighted-reference-only؛ شرایط خاص ممکن است هم‌زمان چند برچسب داشته باشند. مجوز CC BY-NC، ND، AGPL/GPL و مانند آن‌ها را بر اساس نحوه استفاده و توزیع واقعی بررسی کن؛ نتیجه حقوقی قطعی را بدون مدرک اعلام نکن.
- برچسب کاربرد: production asset / base mesh / NPC / city-environment / inspiration-reference / prototype-only / code-system / tool / reject.
- اطلاعات فنی متناسب با نوع: file formats، triangle count، material count، texture resolution، rig، animations، blendshapes، estimated memory، dependencies، browser compatibility و حجم؛ هر مقدار نامعلوم را unknown ثبت کن، نه تخمین ساختگی.
- suitability score (0–100)، priority (P0/P1/P2/P3)، دلایل پذیرش یا رد، نیاز به اصلاح، ریسک ادغام، preview path در صورت امکان و وضعیت license gate.
- برای امتیازدهی فنی/هنری از وزن‌های قابل تنظیم استفاده کن: انطباق هنری/کاربرد گیم‌پلی 30، کیفیت و امکان reuse 25، سازگاری و نگهداری 20، عملکرد 15، هزینه/سهولت integration 10. امتیاز بالا هرگز جای مجوز معتبر و امنیت را نمی‌گیرد. موارد نامعلوم را مشخص کن و اعتماد به امتیاز را ثبت کن.

قواعد سخت‌گیرانه:
- مدل‌ها، نقشه‌ها و شخصیت‌های استخراج‌شده از Mega Man، Tail Concerto، Jet Set Radio، Noclip و سایر فرنچایزها ممکن است حقوق اشخاص ثالث داشته باشند. برچسب اولیه reference-only؛ تنها با اثبات مجوز حقوق مربوطه قابل ورود به production هستند. دانلود یا قابلیت نمایش به معنی مالکیت نیست. از برند، شخصیت، نام، موسیقی و مدل دارای حقوق نامجاز در خروجی استفاده نکن؛ طراحی اصلی و مستقل ایجاد کن.
- منابع non-commercial و unknown از Build تجاری و قابل توزیع حذف شوند. نمونه prototype-only نیز فقط با مجوز مناسب همان استفاده و خارج از بسته انتشار. Attribution موردنیاز در THIRD_PARTY_LICENSES و credits همراه خروجی لحاظ شود.
- اگر Preview در دسترس و مجاز است، ثبت کن؛ در غیر این صورت وضعیت unavailable. Previewهای دارای حق نشر را بدون مجوز در بسته بازی قرار نده.
- قبل از استفاده از repo، README، معماری، LICENSE، کد اصلی، dependency tree، scriptها، asset licensing و وضعیت نگهداری را بررسی کن. وضعیت Build آزمایشی، commit و موارد ردشده ثبت شود.

پیش از heavy integration گزارش اولیه Audit، License/Risk و جدول رتبه‌بندی همه منابع را آماده کن. موارد غیرقابل بررسی را blocker مشخص کن؛ لازم نیست به خاطر لینک نامرتبط خراب، کل بازی متوقف شود. فقط موارد دارای license/security gate معتبر را وارد vertical slice کن. اول منابع آماده برنده را در یک prototype ایزوله آزمایش کن؛ از bulk cloning/downloading و asset dump بی‌هدف اجتناب کن.

در پایان Audit بهترین منابع را برای protagonist، female lead، NPC civilians، children/cute NPC references، robot/enemy inspiration، modifiable anime base، main city، residential area، industrial area، interiors، anime district، retro props، vehicles، animation، movement، parkour، physics، open-world reference، modular game foundation، procedural city و browser rendering مشخص کن. برای هر دسته، گزینه اصلی، جایگزین و دلیل انتخاب/رد و محدودیت حقوقی را بنویس. اولویت تولید با گزینه‌های مجاز و آماده است؛ نه صرفاً جذاب‌ترین تصویر.

## الگوریتم تصمیم‌گیری (برای هر قابلیت)
- تعریف رفتار قابل مشاهده و تست پذیرش؛ ابتدا بررسی implementation موجود. نامزدهای فهرست را با ترتیب اولیه بررسی کن؛ حداقل دو گزینه در صورت امکان واقعی، نه مقایسه مصنوعی.
- Hard gate: دسترسی قانونی، license کد و تک‌تک Assetهای منتخب، امنیت و سازگاری. نتیجه unknown یا failed = عدم ادغام. نامزدهای reference-only تنها در طراحی مستقل.
- هر معیار را ۰ تا ۵ امتیاز بده: کاربرد/هنر ۳۰٪، کیفیت و reuse ۲۵٪، سازگاری/نگهداری ۲۰٪، عملکرد ۱۵٪، هزینه ادغام ۱۰٪. امتیاز نهایی مجموع وزن × نمره/۵ است. نمره نامعلوم را null و امتیاز را provisional بگذار؛ شواهد و اعتماد را جدا ثبت کن. امتیاز بالاتر به تنهایی دلیل جایگزینی سیستم سالم نیست.
- انتخاب روش: KEEP برای سیستم سالم؛ ADOPT برای API/Asset آماده؛ ADAPT برای بخش مشخص مجاز؛ REFERENCE برای الگوی عمومی؛ BUILD برای خلأ واقعی؛ DEFER/REJECT برای نامناسب یا آینده. در هر ماژول یک implementation فعال؛ چند منبع مکمل فقط با مرز روشن.
- برای ADAPT، نام فایل و symbol واقعی، commit، تغییرات لازم، مقصد، test و license را ثبت کن. برای ADOPT نسخه package یا checksum دارایی را ثبت کن. برای BUILD دلیل نبود راهکار آماده مناسب را ثبت کن. هیچ مسیر فرضی را به جای evidence ننویس.
- نتیجه را در SOURCE_REUSE_MATRIX.json و SOURCE_EXTRACTION_PLAN.md ثبت کن؛ catalog فقط وضعیت اولیه است نه مجوز یا اثبات قابلیت. در انتخاب دارایی آماده، همان pipeline و gateهای بصری و عملکردی را اعمال کن.
