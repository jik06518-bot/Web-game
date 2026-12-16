# World generation — شهر، طبیعت و streaming

05 | کاتالوگ منابع مرجع: جهان، شهر و محیط

[WORLD-01] Summer Haven
اولویت اولیه: P2
برداشت/خروجی هدف: چیدمان جهان، مدیریت محیط و نمونه ترکیب Asset؛ یک منطقه مستقل.
عدم برداشت: انتقال کامل صحنه یا دارایی‌ها قبل از ممیزی.
https://github.com/Token-Gremlin/summer-haven
طراحی جهان، محیط سه‌بعدی، مدیریت دارایی‌های گرافیکی.
[WORLD-02] Natural Disasters
اولویت اولیه: P2
برداشت/خروجی هدف: آب و weather قابل تنظیم، نمونه shader و سیستم تغییر شرایط.
عدم برداشت: شبیه‌سازی بلایای سنگین یا اقیانوس کامل برای slice.
https://github.com/Token-Gremlin/natural-disasters
آب، اقیانوس، آب‌وهوا و جلوه‌های محیطی.
[WORLD-03] Realistic Forest
اولویت اولیه: P2
برداشت/خروجی هدف: توزیع گیاه، instancing و ساختار جنگل؛ مقایسه با ProcThreeTree.
عدم برداشت: واقع‌گرایی سنگین و استفاده از Asset بدون مجوز.
https://github.com/Token-Gremlin/realistic-forest
جنگل و پوشش گیاهی؛ اقتباس سبک‌شده و سبک‌وزن، نه الزام به realism.
[WORLD-04] Gremlin Church
اولویت اولیه: P2
برداشت/خروجی هدف: قواعد تولید ساختمان و ماژول معماری، در ابزار آفلاین.
عدم برداشت: انتقال editor یا هندسه سنگین به runtime.
https://github.com/Token-Gremlin/gremlin-church
معماری و ساختمان‌سازی رویه‌ای.
[103 / WORLD-05] Watershed
اولویت اولیه: P2
برداشت/خروجی هدف: heightmap، شکل کوه، رودخانه، رنگ و اتمسفر؛ ترجیح تولید آفلاین یا port محدود.
عدم برداشت: وارد کردن Python/ModernGL به runtime وب یا کپی کامل renderer.
https://github.com/Leonxlnx/watershed
تولید زمین، کوه، رودخانه، آب، ترکیب‌بندی منظر، اتمسفر، بافت‌های رویه‌ای و تکنیک‌های سینمایی. طبق معرفی ورودی، پروژه Python/ModernGL/GLSL است، نه یک runtime مرورگر؛ صحت را بررسی و فقط تکنیک‌های مناسب را port یا مستقل پیاده‌سازی کن. ابزار تولید آفلاین نیز در صورت سود واقعی قابل استفاده است.
[96 / WORLD-06] City Atlas / Random City
اولویت اولیه: P1
برداشت/خروجی هدف: شبکه خیابان و block/parcel و placement ساختمان با seed؛ تولید یک محله.
عدم برداشت: ساخت کل شهر و ترافیک پیچیده پیش از slice.
https://github.com/CatsJuice/random-city
شهر، ساختمان، خیابان و تولید رویه‌ای.
[97 / WORLD-07] City Tour
اولویت اولیه: P2
برداشت/خروجی هدف: الگوهای street network و building placement؛ گزینه مقایسه برای random-city.
عدم برداشت: دو generator شهری هم‌زمان؛ وارد کردن UI دمو.
https://github.com/jstrait/city-tour
تولید خودکار شهر سه‌بعدی.
[98 / WORLD-08] OSM 3D Model
اولویت اولیه: P2
برداشت/خروجی هدف: تبدیل داده OSM به geometry ساده و ابزار آفلاین در صورت نیاز.
عدم برداشت: داده مکانی بدون رعایت مجوز/attribution یا نقشه واقعی اجباری.
https://github.com/YusufEminoglu/osm_3d_model
بررسی import/conversion داده شهری؛ مجوز کد و داده OpenStreetMap را جداگانه بررسی کن.
[WORLD-09] Web Engine
اولویت اولیه: P2
برداشت/خروجی هدف: architecture شهری، vehicle integration و traffic؛ استخراج API/الگوهای سازگار.
عدم برداشت: افزودن یک engine کامل دوم یا داده OSM تأییدنشده.
https://github.com/BrandeisPatrick/web-engine
موتور مرورگری، فیزیک وسیله نقلیه، شهر OSM، ترافیک و معماری.
[WORLD-10] Urbe Engine
اولویت اولیه: P2
برداشت/خروجی هدف: chunk lifecycle، streaming، NPC scheduling و quest hooks در جهان بزرگ‌تر.
عدم برداشت: جهان‌باز عظیم و همه ماژول‌ها قبل از slice.
https://github.com/hec-ovi/urbe-engine
world streaming، ساختمان، NPC، ماموریت و محیط شهری.

[WORLD-11] ProcThreeTree / TreeGen Studio
اولویت اولیه: P1
برداشت/خروجی هدف: تولید درخت آماده و GLB آفلاین، variation، LOD و instancing؛ تست چند گونه و wind سبک.
عدم برداشت: editor کامل در بازی یا تولید سنگین per frame.
https://github.com/SamG-Coder/ProcThreeTree
مرجع تولید رویه‌ای درختان و پوشش گیاهی. طبق README پروژه، تولید mesh و texture، LOD، wind data، preset گیاهان، سبک انیمه‌ای و export برای Three.js و ابزارهای دیگر را بررسی کن. GitHub مجوز MIT را نمایش می‌دهد؛ متن مجوز، وابستگی‌ها، asset/presetها و حقوق خروجی تولیدشده را جداگانه بررسی کن. اولویت: استفاده از generator یا خروجی مجاز آماده برای تولید آفلاین GLB، درختان سبک‌شده، foliage و جنگل؛ از وارد کردن editor کامل به بازی خودداری کن. برای runtime فقط ماژول مستقل و سبک در صورت نیاز؛ seeded generation، variation، instancing، LOD، wind shader، billboard/impostor در صورت امکان و collision proxy ساده را آزمایش کن. هزینه GPU، تعداد مثلث، حافظه و draw call را با چند تراکم جنگل بسنج. طراحی درخت‌ها با پالت و سبک anime بازی هماهنگ باشد.
