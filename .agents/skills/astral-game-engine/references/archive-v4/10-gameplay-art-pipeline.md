# Gameplay, art direction, asset and world pipelines

10 | گیم‌پلی اول: تجربه بازی قبل از افزودن امکانات

از قابلیت‌های پروژه فعلی و ریپوهای بخش 04 شروع کن. به جای طراحی همه سیستم‌ها از صفر، مکانیک‌های آماده و دارای مجوز را انتخاب و با هویت بازی تطبیق بده. برای vertical slice هدف یک تجربه کامل با شروع، هدف مشخص، پیشرفت، مبارزه، اکتشاف و پایان کوتاه است؛ یک tech demo خالی کافی نیست.

اولویت اجرایی:
1) Responsive Movement: حرکت زمینی، شتاب/ترمز، وزن کاراکتر، کنترل هوایی، jump، slopes، ground detection، تعامل، jump buffering/coyote time در صورت تناسب. ورودی از keyboard/gamepad/touch به action map مشترک.
2) Smooth Camera: follow و damping، lock-on، camera collision، dynamic framing، تنظیم حساسیت، FOV مناسب، دوربین سینمایی اختیاری؛ عدم ایجاد motion sickness یا لرزش اضافی.
3) Animation: locomotion blend، transitions، root motion در صورت تناسب، animation state machine، retarget، foot placement/IK انتخابی، facial expressions، واکنش به ضربه. حرکت و انیمیشن با physics و combat هماهنگ باشند.
4) Fluid Combat: حمله‌های سبک/سنگین یا مکانیک موجود، combo، dodge، parry، hit detection، hit stop قابل تنظیم، input buffering، target lock، cooldown، telegraph، damage feedback، stagger و واکنش دشمن. حس ضربه با انیمیشن، صدا، VFX و کنترل منسجم باشد.
5) Enemy/NPC AI: perception، FSM/behavior، patrol، chase، attack، evade، recovery، navigation، spawn و update budgeting. باس‌فایت با الگوهای خوانا، فرصت واکنش و پیشرفت چالش.
6) Traversal/Exploration: jumping، parkour، climbing، swinging یا flying در صورت سازگاری با هویت بازی و پس از تثبیت حرکت اصلی. Vehicle handling و ورود/خروج فقط در مرحله لازم؛ نمونه آماده را اول ارزیابی کن.
7) Story: NPC interaction، dialogue، quest، mission، inventory/equipment، save/load، progression، cutscene و هدف مشخص در جهان بازی. رویدادها و محتوا تا حد امکان data-driven و قابل توسعه بدون بازنویسی engine.
8) Environments: محیط‌های قابل تعامل، راه‌های جایگزین، نقاط اکتشافی، طراحی encounter و level، نور/صدا برای خوانایی. جهان بزرگ با محتوای اندک اولویت ندارد؛ ابتدا یک منطقه کوچک و غنی و سپس توسعه chunkها.
9) UI/UX: HUD واضح، منو، pause، restart، تنظیم گرافیک و صدا، touch joystick، دکمه‌های قابل استفاده، کنترل‌های واکنش‌گرا، feedback و onboarding کوتاه. ورودی‌های لمس و ماوس مزاحم یکدیگر نباشند.

برای آینده، module presetهای ژانر را تعریف کن: Action Adventure/RPG (third-person + quest/combat)، Arena Fighter (lock-on + combos)، FPS (first-person + weapon/AI)، Racing (vehicle/track)، RTS (selection/commands/navigation)، 2D/2.5D (camera/constraints)، Puzzle/Stealth/Survival/Platformer بر پایه سیستم‌های مشترک. اجرای کامل هر ژانر تنها در صورت نیاز پروژه؛ اول Astral Break.

11 | هویت هنری و سیستم گرافیکی

سبک Retro Modern Japanese Anime الهام‌گرفته از انرژی بصری Mega Man Legends / Mega Man 64 و PS1/N64/Dreamcast با کیفیت مدرن تمیز. بازی نباید به فوتورئالیسم یا سبک واقع‌گرای غربی تبدیل شود. از زبان هنری عمومی الهام بگیر و طراحی اختصاصی شخصیت‌ها، محیط و برند را حفظ کن.

- مدل‌های Low Poly / optimized stylized، خطوط سیلوئت خوانا، چهره‌های انیمه‌ای جذاب و تمیز، تناسب نرم و charming، لباس پوشیده، پالت منسجم، نورپردازی نرم و محیط شهری/ماجراجویانه.
- Cel Shading، toon lighting، selective outlines، PBR در موارد متناسب، dynamic/baked lighting و shadows بهینه، fog/atmosphere، آسمان/ابر، آب، weather، چرخه شب و روز در صورت نیاز.
- shader و VFX system قابل پیکربندی؛ magic effects، particles، bloom، tone mapping، color grading، vignette، depth of field سینمایی و ambient occlusion اختیاری. volumetric fog و screen-space effects سنگین فقط پس از اثبات امکان اجرا، با fallback ارزان‌تر. افکت‌های نمایشی نباید خوانایی مبارزه، HUD یا کنترل را کم کنند.
- از GLSL Studies، Shader Skills، Postprocessing، Three.js examples و Watershed فقط بخش‌های دارای مجوز و سازگار را اقتباس کن. library شیدر قابل استفاده مجدد با مستندات ورودی، کیفیت و هزینه GPU ایجاد کن.
- PSX/N64 retro effects مثل dithering یا vertex snapping انتخابی و قابل غیرفعال‌سازی باشند؛ ظاهر تمیز و هویت انیمه‌ای از تقلید افراطی محدودیت‌های سخت‌افزاری قدیمی مهم‌تر است.
- Graphics Presets: Low / Medium / High. Low: نور و سایه کم‌هزینه، LOD زودتر، resolution scale مناسب، افکت سنگین خاموش. Medium: تعادل کیفیت/سرعت. High: افکت پیشرفته در صورت ظرفیت واقعی. adaptive quality با hysteresis و تنظیم دستی؛ از تغییر کیفیت آزاردهنده جلوگیری کن.

دستورهای اختصاصی مدل‌ها (فقط در صورت مجاز بودن تغییر Asset):
- [18] Polly: اصلاح رنگ، بازطراحی لباس پوشیده، حفظ کیفیت چهره و سیلوئت.
- [21] Elven Couple: اصلاح ملایم چهره، انسجام با سبک انیمه‌ای بازی.
- [27] Mega Man Volnutt: چهره قوی آن را به عنوان مرجع طراحی حفظ کن و برای مدل اصلی مستقل از طراحی لباس پوشیده مناسب الهام بگیر. فقط در صورت اثبات حقوق کافی، خود مدل را تغییر بده یا استفاده کن.
- [29] Tail Concerto: مرجع با اولویت پایین‌تر.
- [43] Pardall Retro Game Worlds: موارد منتخب کاربر با اولویت بالای مرجع بصری:
  Girl In Dress
  Girl In Green Overalls And Cap
  Girl With Hair Buns In Pink Top
  Glyde (Armor)
  Bon Bonne
  Arale Norimaki
  استفاده برای درک تناسبات انیمه‌ای، NPC، دشمن رباتیک و حال‌وهوای جهان retro؛ موارد فرنچایزی به صورت reference-only مگر مجوز معتبر.
- در تمام شخصیت‌ها: پوشش مناسب و غیرنمایان، پرهیز از طرح بسیار باز در سینه یا بالاتنه، حفظ چهره جذاب و تمیز، اصلاح رنگ و retexture/recolor در صورت مجاز بودن، حفظ سبک stylized. تغییرات نباید rig، وزن skin، UV، animation یا facial expression را خراب کند.

12 | Asset Pipeline خودکار — آماده‌ها قبل از تولید از صفر

یک pipeline مستقل و تکرارپذیر بساز تا مدل‌ها، کاراکترها، محیط‌ها، شهرها، props، وسایل نقلیه، لباس، مو، سلاح، تجهیزات، rig، animation، texture و صدا با حداقل کار دستی وارد بازی شوند. اول asset packها و animation libraryهای منتخب را ارزیابی کن؛ فقط موارد فاقد جایگزین مناسب را با کد یا Blender تولید کن. استفاده از Blender/MCP اختیاری است؛ game runtime نباید به آن‌ها متکی باشد.

مراحل پردازش:
1) source/license validation و ثبت manifest؛ دانلود گزینشی فایل مجاز از منبع اصلی و ثبت checksum.
2) حفظ نسخه اصلی بدون تغییر در محل خارج از runtime build؛ فایل‌های دارای محدودیت در quarantine/reference جداگانه.
3) inspect مدل، mesh، topology، material، textures، rig، skin، scale، pivot، orientation، UV و animation clips.
4) تولید preview از چند زاویه و ثبت در PREVIEW_MANIFEST؛ بررسی کیفیت بصری، چهره و لباس. اگر محیط render ندارد، limitation ثبت شود.
5) اجرای تغییرات هنری تأییدشده، رنگ، texture، clothing، face و hair در صورت مجوز.
6) normalize واحد و محور، نام‌گذاری و skeleton mapping، بررسی bone hierarchy، rest pose، weights و facial blendshapes.
7) retarget animationهای [91] و [92] یا animationهای آماده موجود؛ تست idle/walk/run/jump/combat و transitionها.
8) تولید collision meshهای ساده و LODهای مناسب با حفظ سیلوئت و هویت هنری؛ انتخاب LOD بر اساس اندازه صفحه/فاصله و هزینه واقعی.
9) بهینه‌سازی glTF Transform: prune/dedup، material sharing، texture resize، KTX2، Meshopt و Draco اختیاری؛ حفظ UV، rig، animation و expression. ترکیب compressionها را بر اساس پشتیبانی decoder و اندازه/زمان decode انتخاب کن.
10) export GLB/glTF؛ validate ساختار و loader واقعی Three.js؛ برای VRM و OBJ مسیر import/convert مناسب با حفظ قابلیت‌های لازم.
11) preview نهایی، smoke test، profile draw calls/triangles/memory/load time؛ مقایسه قبل/بعد.
12) ثبت در asset registry شامل ID، version، source، license، checksum، dependencies، bounding box، LOD، collision، animation names، texture budget، preview و runtime path.

Blender: در صورت دسترسی نسخه پایدار نصب‌شده و headless Python برای modeling، clothing edits، texture/color، rig، retarget، environment، terrain، UV، collision، LOD، export و render. Blender MCP پس از Audit امنیت و مجوز و فقط در صورت دسترسی مجاز. fallback: glTF Transform CLI/API، procedural geometry، تبدیل/پردازش فایل با کد و مدل‌های مجاز آماده. از خراب کردن مدل یا ادعای retarget/preview انجام‌نشده پرهیز کن.

ساختار کتابخانه پیشنهادی (با repo فعلی هماهنگ شود):
project-library/
  assets/characters/ environments/ cities/ buildings/ props/ vehicles/ interiors/ animations/
  references/franchise-reference/ visual-reference/ reverse-engineering/
  systems/movement/ combat/ physics/ procedural-world/ rendering/ shaders/ examples/
  originals/       # مجاز و خارج از runtime build، یا local-only طبق مجوز
  processed/       # خروجی پردازش‌شده؛ فقط موارد تأییدشده
  quarantine/      # مجوز نامعلوم/محدود؛ بدون ورود به build
  reports/ previews/ manifests/

از ذخیره انبوه binary در Git و انتشار منابع محدود خودداری کن. مسیر assetهای حجیم را بر اساس نیاز واقعی، Git LFS یا storage مجاز، cache و fetch script قابل تکرار مدیریت کن. نسخه بازی فقط assetهای مورد نیاز را bundle کند؛ کتابخانه پژوهشی جدا بماند.

13 | World Building و توسعه محیط

از urban kitها، prop packها، مدل‌های ساختمان/خودرو/interior و ابزار procedural منتخب پیش از مدل‌سازی دستی استفاده کن. سیستم modular building/street kit با snap/grid، seed و metadata بساز؛ به کمک City Atlas/City Tour و ابزارهای بررسی‌شده، خیابان، بلوک، ساختمان، نقطه spawn، محیط مسکونی، صنعتی و تجاری را به صورت ترکیبی و قابل ویرایش بساز.

- world chunking/streaming با load radius، unload، hysteresis، caching، priority based loading، budget و fallback بصری. NPCها و traffic دور از بازیکن با نرخ پایین‌تر و simulation ساده‌تر اجرا شوند.
- terrain: تکنیک‌های مناسب Watershed، Strada و محیط‌های منتخب برای کوه، landscape، rivers، water، road networks و atmosphere؛ از ProcThreeTree برای پوشش گیاهی آماده یا تولید رویه‌ای قابل کنترل استفاده کن. داده‌ها، meshها و LODها را در build time تولید کن اگر هزینه runtime بالاست. مسیر رانندگی، محیط و vegetation را با chunk streaming و collision ساده هماهنگ کن.
- دنیای نیمه‌باز با zoneهای متمایز، interiorهای قابل ورود، مسیرهای traversal، نقاط تعامل، encounter و مأموریت. استفاده از OSM فقط با رعایت مجوز کد/داده و attribution؛ دنیای داستانی مستقل را در اولویت قرار بده.
- shared assets، instancing، atlases، reusable prefabs، ساده‌سازی collider و LOD. procedural generation جایگزین طراحی مرحله و جذابیت محتوایی نیست؛ layoutها را با تست traversal و gameplay ارزیابی کن.
