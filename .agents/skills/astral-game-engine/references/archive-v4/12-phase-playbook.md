# Execution playbook — AGI-style closed-loop engineering

این workflow حالت واقعی AGI یا دسترسی اضافه ایجاد نمی‌کند؛ منظور عامل‌محور، هدف‌گرا، خودارزیاب و مبتنی بر شواهد است. هر مرحله خروجی واقعی، معیار پذیرش و امکان ادامه در نشست بعدی دارد. فقط برای تصمیم‌های کم‌خطر و قابل بازگشت مستقل عمل کن؛ اقدامات پرریسک تابع مجوز محیط و کاربر است.

## F0 — Discover & protect
- ورودی: درخواست، AGENTS.md، ساختار repo، git status، build scripts، lockfile، save/schema و asset registry.
- اقدام: حفظ کار کاربر، baseline build/test، بررسی دستگاه هدف و ابزارهای موجود، ثبت screenshot و داده عملکرد در صورت امکان، تعیین اولین milestone قابل بازی.
- خروجی: BASELINE.md و وضعیت اولیه در PROJECT_STATE.json؛ شاخه مستقل در صورت مجاز بودن.
- Gate: وضعیت فعلی و دستور اجرای تکرارپذیر مشخص، یا blocker واقعی با log ثبت شده باشد. خرابی قبلی را regression جدید نشمار.

## F1 — Source intelligence & architecture
- خواندن 02 تا 09؛ همه URLها را ابتدا از نظر دسترسی/مجوز/نوع منبع طبقه‌بندی کن؛ سپس بررسی عمیق P0 و P1 متناسب با milestone. منابع آینده را بدون clone انبوه ثبت کن.
- برای هر قابلیت: مالک اصلی، گزینه جایگزین، شاهد، مجوز، ریسک، امتیاز، تصمیم و تست. موارد unknown را از production کنار بگذار.
- خروجی: SOURCE_STATUS، REPOSITORY_AUDIT، LICENSE/RISK، SOURCE_REUSE_MATRIX، معماری و shortlist.
- Gate: همه URLها وضعیت اولیه داشته باشند (حتی unavailable)، هر ورودی انتخاب‌شده evidence و license gate داشته باشد. لینک مسدود نامرتبط مانع پیشرفت نباشد.

## F2 — Isolated proof of concept
- ابتدا rendering/physics/input موجود، سپس controller (Sketchbook/Ecctrl)، rig + animation (Quaternius)، combat و nav در صورت نیاز. دو نامزد را در یک سناریو مقایسه کن.
- خروجی: prototype کوچک و قابل اجرای محلی، log و before/after، تصمیم مستدل. تست موبایل شبیه‌سازی‌شده جدا از سخت‌افزار واقعی.
- Gate: رفتار قابل مشاهده + سازگاری + امنیت/مجوز + تست تکرارپذیر؛ اگر برتری نامعلوم است سیستم سالم را حفظ کن.

## F3 — Core & production asset pipeline
- اتصال با interfaces و adapter حداقلی، یک renderer و یک physics backend؛ time step، input actions، lifecycle، asset registry. engine را تدریجی از game content جدا کن. یک مدل و یک مجموعه کلیپ آماده دارای مجوز را از ingest تا GLB و runtime اعتبارسنجی کن.
- خروجی: code واقعی و test؛ منابع اصلی دست‌نخورده، asset processed و provenance.
- Gate: build سالم و تست‌های کنترل/برخورد/loader؛ load و unload بدون خطای شناخته‌شده. اگر asset واقعی در دسترس نیست placeholder مجاز را با وضعیت ناقص تحویل بده، نه ادعای تکمیل.

## F4 — Playable vertical slice (اولویت انتشار داخلی)
- یک ناحیه کوچک با شروع، هدف، مبارزه، اکتشاف و پایان. ابتدا حرکت، دوربین، animation blend؛ سپس combat، enemy AI، NPC/quest، HUD و touch. از منابع منتخب در 03/05/07/08 استفاده کن.
- معیار: حرکت و توقف، jump/grounding، camera obstruction، hit/dodge/lock-on حسب نیاز، برخورد، دشمن و نتیجه مبارزه، پایان مأموریت و restart. save/load اگر در scope باشد. روی desktop و viewport موبایل آزمون کن.
- خروجی: build قابل بازی و دستور اجرای مستقیم، screenshot واقعی، تست end-to-end و گزارش reuse.
- Gate: مسیر اصلی از شروع تا پایان بدون blocker بحرانی و بدون regression شناخته‌شده؛ visual و input با مشاهده عملی بررسی شود.

## F5 — Expand & polish
- فقط پس از slice: باس، progression، quest/dialogue، محیط بزرگ‌تر، chunk streaming، procedural city و foliage. پارکور، پرواز، جادو، رانندگی و FPS فقط حسب سبک هدف.
- منبع اصلی و پشتیبان هر قابلیت از 02، 03 و 06؛ reuse پیش از مدل‌سازی دستی؛ داستان و هویت هنری مستقل.
- Gate: feature جدید ارزش گیم‌پلی نشان دهد، world load/unload و state حفظ شوند و slice سالم بماند. سیستم‌های ژانر آینده با preset اختیاری نه بارگذاری اجباری.

## F6 — Measure & optimize (در همه فازها، pass اختصاصی اینجا)
- 11 را اجرا کن. هدف 60 FPS مناسب و 30 FPS fallback؛ زمان فریم 16.7/33.3ms، p50/p95 frame time، draw calls، triangles، load time، حافظه قابل اندازه‌گیری و حجم build. سناریو، resolution، preset، دستگاه، مرورگر، warmup و مدت آزمون را ثابت نگه دار.
- Low/Medium/High، LOD، instancing، texture/mesh compression، streaming، worker و shader budget طبق bottleneck. ابتدا fixes کم‌هزینه. هیچ داده اندازه‌گیری‌نشده را موفقیت ننام.
- Gate: بودجه توافق‌شده یا trade-off مستند؛ اگر target حاصل نشده صریح ثبت شود. محدودیت headless/software GPU و نبود گوشی واقعی ذکر شود.

## F7 — Release candidate & handoff
- web چندفایلی اصلی، ZIP با ساختار و دستور اجرا، offline/PWA با تست cache و reload، single HTML فقط برای demo مناسب، Android APK/AAB با SDK و signing مجاز در صورت دسترسی، desktop اختیاری.
- test/CI، audit وابستگی و بسته نهایی، credits، حذف quarantine و asset غیرمجاز. buildها را با مسیر واقعی و حجم معرفی کن. امضای release یا publish بدون مجوز انجام نشود.
- Gate: build موجود و قابل آزمون، نتایج واقعی pass/fail/not-run و محدودیت هر خروجی. گزارش نهایی و next milestone.

## چرخه مشترک در هر فاز
Observe → Plan → Find reusable source → Verify → Implement → Run → Inspect → Measure → Fix/Roll back → Record → Continue.
- فرضیه فنی کوچک و قابل ابطال بساز؛ قبل از patch معیار پذیرش را مشخص کن. پس از patch diff را بررسی کن و تست مرتبط و smoke build را اجرا کن. تست failing را با حذف assertion یا پنهان‌کردن خطا سبز نکن.
- اگر ابزار subagent واقعی موجود است، تحقیق مستقل، review یا QA را به صورت read-only موازی کن؛ تغییر فایل مشترک و dependency تصمیم واحد داشته باشد. بدون ابزار، همین نقش‌ها را متوالی اجرا کن. ادعای agent یا اجرا نکن اگر وجود ندارد.
- اگر پس از تلاش معقول blocker حل نشد، log، اقدامات انجام‌شده، fallback و شرط ادامه را ثبت کن؛ از loop نامحدود پرهیز کن. مراحل مستقل مجاز را ادامه بده. اگر milestone بزرگ است، کوچک‌ترین برش قابل بازی تحویل بده و state را برای نوبت بعد ذخیره کن.
- وضعیت فاز: pending / in_progress / passed / failed / blocked / not_applicable. فقط با evidence به passed تغییر بده. فازهای اختیاری را با دلیل not_applicable کن. در پایان task وضعیت، تغییرات، تست‌ها، reuse و کار باقی‌مانده را خلاصه کن.
