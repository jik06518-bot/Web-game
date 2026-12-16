# Ready-made games — سورس‌های بازی و مکانیک‌ها

04-A | ریپوهای بازی‌های آماده — فقط بازی‌های کامل یا نمونه گیم‌پلی

تمام URLهای زیر ورودی Audit هستند. موارد تکراری میان پرامپت‌های اولیه یک‌بار ثبت شده‌اند؛ آدرس‌های جایگزین جداگانه حفظ شده‌اند. وضعیت مجوز، دسترسی و صحت معرفی هر پروژه را خودت بررسی کن. ریپوهای قابل دسترس را پس از Audit امنیت در محیط ایزوله clone/fetch و در صورت امکان اجرا کن؛ بررسی فنی باید بر بخش‌های مفید متمرکز باشد.

[GAME-01] Astral Wake — Action RPG
اولویت اولیه: P1
برداشت/خروجی هدف: مبارزه سوم‌شخص، state machine دشمن و باس، hit feedback و encounter کوتاه؛ ابتدا یک حلقه مبارزه مستقل.
عدم برداشت: انتقال کل RPG، داستان و Assetهای تأییدنشده؛ اگر سورس نامناسب بود الگو را مستقل پیاده کن.
https://github.com/rafaelrabl/astral-wake
مبارزات، دشمنان، باس‌فایت، ساختار ماژولار، محیط، انیمیشن، دوربین، خروجی آفلاین.

[GAME-02] Skybreak — Anime combat
اولویت اولیه: P1
برداشت/خروجی هدف: combo، input buffer، lock-on، dodge، پرواز و VFX ضربه؛ اول combat timing و پاسخ‌گویی.
عدم برداشت: پرواز کامل قبل از کنترل زمینی؛ کپی کاراکتر و جلوه‌های اختصاصی بدون مجوز.
https://github.com/millZach/skybreak
مبارزه سریع، پرواز، قدرت ویژه، combo، targeting، VFX، responsiveness.

[84 / GAME-07] Power Trip
اولویت اولیه: P1
برداشت/خروجی هدف: قدرت‌های سوم‌شخص، hit reaction، feedback صوتی و VFX هماهنگ؛ تکمیل combat به جای موتور دوم.
عدم برداشت: سیستم مبارزه موازی با Astral Wake/Skybreak؛ داستان و دارایی‌های اختصاصی.
https://github.com/czinabu/power-trip
اکشن سوم‌شخص، قدرت‌ها، صدا، جلوه‌های سینمایی و مبارزات.

[GAME-03] 2.5D Spider-Verse
اولویت اولیه: P2
برداشت/خروجی هدف: دوربین پویا، حرکت شهری، پارکور و swinging به صورت ability اختیاری؛ اول prototype حرکت.
عدم برداشت: شخصیت و برند Spider-Man، کل شهر یا physics دوم؛ فقط طراحی مستقل مجاز.
https://github.com/earthtojake/2.5d
حرکت شهری، swinging، parkour/traversal، دوربین پویا، طراحی جهان و هویت گرافیکی.

[GAME-04] Sunflower Drive
اولویت اولیه: P2
برداشت/خروجی هدف: کنترل رانندگی ساده، طراحی مسیر، حس سرعت و پالت محیط.
عدم برداشت: کپی سبک ون‌گوگ یا همه محتوای بازی؛ برای خودرو ابتدا سیستم پایه مشترک.
https://github.com/sepehr071/sunflower-drive
رانندگی، handling، مسیرها، طراحی محیط و سبک هنری.

[GAME-05] Riposte: Frontline
اولویت اولیه: P2
برداشت/خروجی هدف: input FPS، aim، abstraction سلاح در بازی، AI و UI لمسی برای preset آینده.
عدم برداشت: تحمیل FPS یا inventory سلاح به Astral Break بدون نیاز؛ کپی نقشه و Asset بدون مجوز.
https://github.com/BenDBSS/Riposte-Frontline-Source
کنترل FPS، AI دشمن، weapon abstraction، برخوردها، level design و کنترل موبایل.

[GAME-06] Small Magic
اولویت اولیه: P2
برداشت/خروجی هدف: سیستم ability، force field، interaction و تخریب محدود؛ یک نمونه مستقل با Rapier.
عدم برداشت: physics موازی، دست‌کاری زمان سراسری و تخریب کل دنیا پیش از benchmark؛ forkها را ادغام کور نکن.
https://github.com/alan313313/small-magic
https://git.patch.gg/blendi/small-magic
https://git.patch.gg/oddava/small-magic
جادو، تخریب‌پذیری، جاذبه، فیزیک پویا، دست‌کاری زمان و تعامل محیطی. هر نسخه را جداگانه از نظر دسترسی و مجوز ارزیابی کن.
برای سه آدرس Small Magic: repo GitHub نامزد پایه برای audit و اجرای ایزوله است؛ نسخه blendi و oddava به ترتیب برای مقایسه تغییرات، کیفیت و مجوز جداگانه بررسی شوند. فقط تفاوتی که واقعاً مفید و مجاز است انتخاب شود؛ هیچ‌کدام به دلیل نام fork برتر فرض نشود.


[90 / GAME-09] Grand Theft Chisinau
اولویت اولیه: P2
برداشت/خروجی هدف: ساختار محله، تعامل محیط شهری و traversal؛ تست یک منطقه کوچک.
عدم برداشت: کل شهر، محتوای GTA یا Assetهای دارای حقوق ثالث؛ scope جهان‌باز در مرحله اول.
https://github.com/cozminrebeja/grand-theft-chisinau
مرجع شهر جهان‌باز، traversal و تعامل شهری.

[GAME-10] Strada — Passo Sera
اولویت اولیه: P2
برداشت/خروجی هدف: handling، جاده spline، camera، suspension، time trial و weather انتخابی برای ماژول رانندگی.
عدم برداشت: کپی تمام بازی، مدل خودرو/صدا بدون مجوز، شبیه‌سازی سنگین در موبایل.
https://github.com/Leonxlnx/Strada
مرجع رانندگی و محیط گسترده در مرورگر: طبق README پروژه، مسیر پیوسته ۲۴ کیلومتری، خودروهای متعدد، مسابقه، time trial، ghost، آب‌وهوا، کنترل لمسی و حالت عکس. بخش‌های مفید برای vehicle handling، suspension، road/spline generation، دوربین رانندگی، traffic/racing AI، weather، محیط کوهستانی، loading و بسته‌بندی آفلاین را شناسایی و در صورت وجود و سازگاری استخراج یا با API/adapter ادغام کن. GitHub مجوز MIT را نمایش می‌دهد؛ محدوده واقعی LICENSE، حقوق مدل‌ها، صدا، تصاویر و داده‌ها را جداگانه بررسی کن. اطلاعات README به معنی تست عملی یا مجوز همه فایل‌ها نیست. از انتقال کامل بازی یا تغییر جهت هنری Astral Break به واقع‌گرایی خودداری کن.
