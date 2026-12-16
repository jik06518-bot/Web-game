# Performance, platform outputs, QA and deliverables

14 | Performance Engineering — اندازه‌گیری قبل و بعد

اهداف، نه تضمین: 60 FPS روی سخت‌افزار مناسب دسکتاپ و موبایل؛ 30 FPS پایدار روی دستگاه ضعیف‌تر. بودجه تقریبی frame time: 16.7 ms برای 60 FPS و 33.3 ms برای 30 FPS. حجم تقریبی 20–150 MB برای build متناسب با محتوا، با حداقل initial download و امکان streaming مراحل بعدی؛ برای محتوای بزرگ‌تر بودجه شفاف و اندازه‌گیری‌شده تعریف کن.

- قبل از تغییرات benchmark تکرارپذیر ثبت کن: commit، scene، preset، device/browser، resolution، warm-up، مدت تست، FPS و frame time percentile (p50/p95/p99)، draw calls، triangles، CPU/GPU timings در صورت دسترسی، JS heap/GPU memory در حد قابلیت ابزار، build size، initial payload، load/decode times و long tasks.
- سناریوها: حرکت در شهر، مبارزه با چند دشمن، NPCها، streaming chunk، vehicle در صورت وجود و loading/save. شرایط قبل/بعد یکسان باشد. در صورت نبود GPU واقعی، headless/software/emulation را با برچسب جدا ثبت کن؛ ادعای benchmark موبایل واقعی یا 60 FPS قطعی نکن.
- Lazy loading، dynamic imports، tree shaking، chunking، async loading، worker فقط با سود قابل اندازه‌گیری، object pooling برای اشیای پرتکرار، reuse material/geometry، resource disposal، memory lifecycle، caching/versioning.
- GPU instancing، frustum culling، LOD، occlusion culling در صورت مزیت و پیاده‌سازی سازگار، spatial partitioning، BVH، efficient collision shapes، shared assets، texture atlases و mesh/texture compression.
- Adaptive AI update rates، fixed timestep، interpolation، budgeted effects/particles/physics، محدودیت عملیات پرهزینه در frame اصلی، adaptive resolution/quality با حد مناسب.
- Profiler overlay اختیاری در dev؛ benchmark scripts و report خودکار. منابع تولید، decoderها و workerها نیز در گزارش اندازه و زمان لحاظ شوند.
- هیچ ماژول یا افکتی که بدون توجیه قابل اندازه‌گیری عملکرد، کیفیت یا نگهداری را بدتر کند وارد default runtime نکن. اگر regression رخ داد، isolate، fix یا revert کن. کیفیت گیم‌پلی و پایداری از تعداد ویژگی‌ها مهم‌تر است.

15 | خروجی‌ها و سازگاری چندپلتفرمی

یک codebase مشترک، با platform adapter و configهای جدا، نه چند fork ناسازگار.
- Web Build چندفایلی و ماژولار: خروجی اصلی، همراه با فایل‌های واقعی قابل اجرا، assetهای مجاز و راهنمای host محلی/استاتیک.
- ZIP Portable: شامل کل فایل‌های لازم و دستور اجرای صحیح، نه ZIP خالی یا صرفاً سورس بدون راهنمای build. ساختار relative path و وجود فایل‌ها را تست کن.
- Offline Web Build / PWA: service worker و cache versioning، manifest، آیکون، offline fallback و مدیریت update؛ محدودیت storage و initial install را مستند کن. اگر اجرای file:// به علت fetch، module، WASM یا service worker محدود است، راه اجرای local HTTP server را ارائه بده.
- Standalone Single HTML: فقط برای دموهای کوچک و در صورتی که bundling واقعی، inline asset/decoder و اجرای مستقیم امکان‌پذیر و منطقی است؛ نباید معماری اصلی را قربانی کند. اگر واقعاً self-contained نیست، آن را single HTML آفلاین معرفی نکن.
- Android WebView / Capacitor: touch، joystick، fullscreen، responsive HUD، safe areas، pause/resume، lifecycle، audio unlock و عملکرد روی دستگاه. APK debug برای تست و AAB/release مطابق SDK و signing واقعی؛ در نبود Android SDK یا اطلاعات امضا، فقط سورس/تنظیمات و دستور build قابل تکرار تهیه و وضعیت را ثبت کن. از کلید امضا یا secrets کاربر بدون اجازه استفاده نکن.
- Desktop/Windows: در صورت نیاز با wrapper سازگار یا روش مناسب فعلی؛ اضافه کردن وابستگی سنگین desktop تا زمان نیاز ضروری نیست.
- Keyboard، mouse، gamepad و touch با action mapping مشترک؛ پشتیبانی fullscreen، تنظیم گرافیک/صدا، save/load و نمایش اندازه‌های مختلف صفحه.

16 | کیفیت، تست، CI و توسعه در Codex

- توسعه 100% کدمحور تا حد ممکن؛ وابستگی اجباری به GUI، Blender session یا MCP حذف شود. اسکریپت‌های تکرارپذیر برای setup، dev، build، test، benchmark، asset validation، asset processing و packaging ایجاد یا تکمیل کن.
- Unit tests برای core، math، state machines، input، quest، save migration، asset manifest و سیستم‌های مستقل؛ Integration برای controller/physics، combat، animation، AI، camera، world streaming و lifecycle ماژول‌ها.
- Smoke/Regression: بارگذاری بازی، عدم خطای fatal console/network، کنترل کاراکتر، دوربین، برخورد، مبارزه، مرگ/restart، UI، pause/resume، save/load، NPC، quest، asset loading، تغییر preset و offline cache در صورت فعال بودن.
- Playwright: اجرای مرورگر، تست keyboard/mouse/touch emulation، ابعاد مختلف صفحه، viewport موبایل/دسکتاپ، capture screenshot و در صورت امکان visual regression. وضعیت WebGL2 و fallback را ثبت کن. تصویر یا screenshot تولیدنشده را ادعا نکن.
- تست build production، صحت همه مسیرهای فایل و خروجی ZIP/Offline. تست مجوز assetها در مرحله build: فقط IDهای دارای approval و runtime-use مجاز بسته‌بندی شوند.
- GitHub Actions برای install قابل تکرار، lint/typecheck، test، build، بررسی manifest و artifact packaging در حد امکان. مجوز workflow حداقلی و اجرای scriptهای third-party کنترل‌شده.
- محدودیت‌های environment، تست واقعی GPU، touch device، Android و performance را جداگانه گزارش کن. تست شبیه‌سازی معادل تست روی موبایل واقعی نیست.

18 | فایل‌ها و مستندات اجباری

نام‌های زیر را حفظ کن؛ محل دقیق فایل‌ها می‌تواند مطابق ساختار موجود repo باشد. فایل‌های موجود را به‌روزرسانی کن و اطلاعات مشترک را با لینک داخلی به یک منبع اصلی ارجاع بده تا گزارش‌های متناقض یا تکراری تولید نشوند.

معماری و توسعه:
- README.md — setup، اجرا، کنترل‌ها، build/test و ساخت بازی جدید
- ENGINE_ARCHITECTURE.md — مرزها، diagram، data flow، lifecycle، تصمیم‌های معماری
- ENGINE_MODULES.md — API، مسئولیت، وضعیت و وابستگی هر ماژول
- MODULE_REGISTRY.json — ماژول، version، dependencies، enabled/default، preset و وضعیت
- DEVELOPMENT_ROADMAP.md — milestoneهای واقعی، اولویت و معیار پایان
- CHANGELOG.md — تغییرات مرحله‌ای و regression/fix
- PHYSICS_ARCHITECTURE.md — backend، timestep، collider، query و ownership
- WORLD_GENERATION.md — seed، chunk، city/terrain، streaming و budgets
- SHADER_LIBRARY.md — شیدر، provenance، قابلیت‌ها، compatibility و cost
- GRAPHICS_PRESETS.json — Low / Medium / High و fallbackها
- BLENDER_AUTOMATION.md — headless workflow، MCP اختیاری و fallback
- ASSET_PIPELINE.md — import، edit، retarget، optimize، validate و export

منابع، کاتالوگ و مجوز:
- REPOSITORY_AUDIT.md — تمام repoها/demoها، commit، accessibility، run/build و کاربرد
- DEPENDENCY_MATRIX.md — فناوری، version، compatibility، trade-offs، runtime/dev-only، تصمیم
- THIRD_PARTY_LICENSES.md — متن/ارجاع مجوز، attribution و منابع واقعاً استفاده‌شده
- LICENSE_COMPATIBILITY.md — تحلیل هم‌خوانی مجوزها با نحوه استفاده و توزیع
- SELECTED_ASSET_CATALOG.json — structured catalog برای ابزارها
- SELECTED_ASSET_CATALOG.csv — همان داده با ساختار جدولی
- LICENSE_REPORT.md — کد و Assetها، commercial/modification/redistribution/attribution
- RISK_REPORT.md — امنیت، مجوز، maintenance، دسترسی، عملکرد و اقدام کاهشی
- SOURCE_STATUS.md — وضعیت هر URL و تاریخ بررسی
- BROKEN_LINKS.md — لینک خراب، redirect، login-gated و inaccessible به همراه توضیح وضعیت
- RECOMMENDED_USAGE.md — رتبه‌بندی و انتخاب production/prototype/reference-only
- CHARACTER_NOTES.md — دستورات ویژه، پوشش، rig و سبک هنری
- ENVIRONMENT_NOTES.md — city، landscape، building، interiors، vehicle و props
- SYSTEMS_NOTES.md — مکانیک‌ها، انتخاب/رد و integration plan
- PREVIEW_MANIFEST.json — asset ID، preview path، مجوز و وضعیت تولید

عملکرد:
- PERFORMANCE_BENCHMARKS.md — روش، محیط، داده‌های خام/خلاصه و before/after
- PERFORMANCE_REPORT.md — جمع‌بندی bottleneck، اثر تغییرات، محدودیت‌ها و اقدام بعدی

جدول خلاصه کاتالوگ الزامی: ID | Name | Category | URL | License | Commercial Use | Recommended Use | Priority | Notes. تمام URLهای ورودی باید به یک رکورد یا alias مستند متصل باشند. هیچ ردیف جعلی برای URL یا مجوز تأییدنشده ایجاد نکن. به گزارش‌ها وضعیت verified / unverified / blocked بده.

19 | معیارهای نهایی تحویل (Definition of Done)

- بازی Astral Break واقعاً قابل اجرا و قابل بازی باشد؛ موتور ماژولار و قابل توسعه باشد، نه صرفاً مجموعه پوشه، لینک و دمو.
- موارد واقعی reuse از ریپوها، packageها، مدل‌ها، animationها، شیدرها و محیط‌های آماده به تفکیک مشخص باشد؛ برای هر مورد provenance، نسخه، مجوز، دلیل انتخاب، فایل/ماژول استفاده‌شده و آزمون مرتبط ثبت شود.
- مواردی که از صفر نوشته شده‌اند همراه دلیل (نبود گزینه سازگار/مجاز، نیاز اختصاصی، glue code یا مزیت فنی) مستند شوند.
- قابلیت‌های سالم قبلی حفظ شوند و regressionهای شناخته‌شده ثبت و تا حد امکان رفع شوند.
- Build، تست، UI، کنترل موبایل، عملکرد، گرافیک، save/load و vertical slice در حد محدوده اجرا آزموده شده باشند؛ تست انجام‌نشده به‌وضوح مشخص شود.
- هیچ Asset با مجوز نامعلوم یا غیرمجاز به صورت تصادفی وارد بسته production نشده باشد. منابع reference-only از shipped game جدا باشند.
- خروجی‌ها (Web/ZIP/Offline/PWA/APK/AAB/Desktop در صورت تولید واقعی) با مسیر، اندازه، روش اجرا، شرایط و وضعیت آزمون ارائه شوند.
- گزارش نهایی شامل: وضعیت اولیه و نهایی، فایل‌ها و ماژول‌های تغییرکرده، ریپوها و Assetهای استفاده‌شده/ردشده، وابستگی‌های جدید و نسخه‌ها، نتایج تست‌ها، مقایسه عملکرد قبل/بعد، screenshotهای واقعی در صورت تولید، مشکلات باقیمانده، blockerها، مراحل بعدی و دستور اجرای مستقیم پروژه باشد.
- بهبود عملکرد را بدون داده، دسترسی به repo را بدون بررسی، و ساخت خروجی را بدون وجود فایل واقعی ادعا نکن.
