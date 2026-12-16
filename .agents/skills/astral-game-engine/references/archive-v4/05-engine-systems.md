# Engine, physics, AI, shaders and developer tools

06-A | رندر سه‌بعدی و نمونه‌های رسمی

[TECH-01] Three.js
اولویت اولیه: P0
برداشت/خروجی هدف: renderer، glTF loader، animation mixer، instancing، camera و lighting؛ API رسمی.
عدم برداشت: fork کل Three.js یا renderer موازی.
https://github.com/mrdoob/three.js

[102] Three.js Examples
اولویت اولیه: P0
برداشت/خروجی هدف: نمونه‌های رسمی loader، animation، raycasting، instancing و shader موردنیاز.
عدم برداشت: کپی همه examples یا Asset نمونه بدون بررسی جداگانه.
https://threejs.org/examples/

[109] React Three Fiber
اولویت اولیه: P1
برداشت/خروجی هدف: composition صحنه و reusable components فقط اگر React موجود یا مزیت مشخص دارد.
عدم برداشت: مهاجرت اجباری و state update در هر frame.
https://github.com/pmndrs/react-three-fiber

[TECH-02] Drei
اولویت اولیه: P1
برداشت/خروجی هدف: helperهای منتخب R3F مانند loader/camera در صورت نیاز.
عدم برداشت: import کامل بدون tree-shaking یا استفاده بدون R3F.
https://github.com/pmndrs/drei

06-B | فیزیک، حرکت، برخورد و دوربین

[110] Rapier Physics
اولویت اولیه: P0
برداشت/خروجی هدف: یک backend فیزیک، collision، triggers، character movement، fixed step و query.
عدم برداشت: چند backend فعال در یک world؛ انتخاب binding بدون بررسی نسخه.
https://github.com/dimforge/rapier
https://github.com/dimforge/rapier.js
https://github.com/dimforge/rapier/tree/master/typescript
آدرس واقعی binding جاوااسکریپت و package فعلی را بررسی کن.

[81] Ecctrl
اولویت اولیه: P1
برداشت/خروجی هدف: نمونه کنترلر responsive، ground/slope و camera integration؛ مقایسه با Sketchbook.
عدم برداشت: وابستگی اجباری R3F یا دو کنترلر هم‌زمان.
https://github.com/pmndrs/ecctrl

[112] Three Mesh BVH
اولویت اولیه: P1
برداشت/خروجی هدف: raycast سریع، obstruction دوربین و spatial queries در meshهای بزرگ.
عدم برداشت: تکرار حل collision Rapier؛ BVH برای همه meshهای کوچک.
https://github.com/gkjohnson/three-mesh-bvh

[79 / GAME-08] Sketchbook و forkها
اولویت اولیه: P0
برداشت/خروجی هدف: کنترلر شخصیت، دوربین follow، ground/slope، transitions، vehicle interfaces؛ نسخه rapier را نخست با API فعلی مقایسه کن.
عدم برداشت: جایگزینی کامل پروژه؛ چند کنترلر یا backend فیزیک هم‌زمان.
https://github.com/swift502/Sketchbook
https://github.com/manuelhintermayr/sketchbook-upgraded
https://github.com/manuelhintermayr/sketchbook-rapier
کنترل کاراکتر، وسایل نقلیه، دوربین، فیزیک، انیمیشن و تعامل. نسخه‌ها را مقایسه کن و اجزای سازگار با backend منتخب را استفاده کن.



06-B.1 | انتخاب بین نسخه‌ها و forkها
- Sketchbook اصلی: مرجع معماری و تعامل اولیه؛ upgraded: مقایسه کنترل و قابلیت‌های افزوده؛ sketchbook-rapier: نامزد اول برای سازگاری با Rapier. هرکدام را جدا ممیزی کن؛ فقط برنده یا بخش مکمل مجاز را وارد کن.
- Rapier repo اصلی: مرجع core و الگوریتم؛ rapier.js: بررسی binding و package رسمی JS/WASM؛ مسیر typescript: بررسی سورس binding و API فعلی. از سه backend موازی استفاده نکن.
- Blender MCP: دو URL داده‌شده را به عنوان نامزد canonical/alias بررسی کن؛ یک نسخه امن کافی است.

06-C | ناوبری، AI و مدیریت entity

[TECH-03] Recast Navigation JS
اولویت اولیه: P1
برداشت/خروجی هدف: NavMesh و pathfinding برای دشمن/NPC در slice در صورت نیاز.
عدم برداشت: اجرای مکرر generation سنگین؛ AI اضافی بدون نیاز.
https://github.com/isaac-mason/recast-navigation-js

[TECH-04] Miniplex ECS
اولویت اولیه: P1
برداشت/خروجی هدف: entity registry و query سبک اگر سیستم فعلی کافی نیست.
عدم برداشت: ECS دوم یا بازنویسی معماری سالم.
https://github.com/hmans/miniplex

06-D | شیدر، نور و جلوه‌ها

[105] GLSL Studies
اولویت اولیه: P1
برداشت/خروجی هدف: توابع toon، fog، water و sky با مجوز مناسب؛ تست shader مستقل.
عدم برداشت: import کل مجموعه یا افکت‌های سنگین پیش‌فرض.
https://github.com/gokayfem/glsl-studies
toon، آب، ابر، آسمان، اتمسفر، زمین رویه‌ای، نور، fog و افکت‌های منتخب؛ نه import کل مجموعه.

[111] Postprocessing
اولویت اولیه: P1
برداشت/خروجی هدف: bloom انتخابی، color grading و tone mapping؛ preset قابل خاموشی.
عدم برداشت: DOF یا AO سنگین پیش‌فرض موبایل.
https://github.com/pmndrs/postprocessing

[104] Shader Skills
اولویت اولیه: P2
برداشت/خروجی هدف: راهنمای agent برای GLSL و debugging پس از ممیزی امنیت.
عدم برداشت: نصب کور skill یا وابستگی runtime.
https://github.com/gokayfem/shader-skills
SKILL.md، وابستگی‌ها، دستور نصب، مجوز و امنیت را بررسی کن؛ برای توسعه/دیباگ/بهینه‌سازی GLSL و WebGL2 و art direction فقط در صورت ایمن بودن فعال کن. وابستگی runtime نشود.

06-E | تولید و بهینه‌سازی مدل و Asset (ابزار توسعه)

[113] glTF Transform
اولویت اولیه: P0
برداشت/خروجی هدف: pipeline اعتبارسنجی/بهینه‌سازی glTF، dedup، compression و گزارش حجم.
عدم برداشت: تخریب rig، UV، animation یا فشرده‌سازی بدون تست decoder.
https://github.com/donmccurdy/glTF-Transform

[107] Blender
اولویت اولیه: P1
برداشت/خروجی هدف: اصلاح مدل، rig/retarget، collision/LOD و export GLB به صورت آفلاین.
عدم برداشت: کامپایل سورس Blender بی‌دلیل یا وابستگی runtime.
https://github.com/blender/blender
نسخه نصب‌شده پایدار به جای build سورس؛ headless Blender و Python API برای اتوماسیون در صورت دسترسی.

[108] Blender MCP — آدرس‌های ارائه‌شده برای بررسی canonical repo
اولویت اولیه: P2
برداشت/خروجی هدف: اتوماسیون امن Blender در محیط مجاز؛ fallback headless.
عدم برداشت: اتصال MCP نامطمئن یا دسترسی وسیع غیرضروری.
https://github.com/ahujasid/mcp-for-blender
https://github.com/ahujasid/blender-mcp
اگر MCP امن و مجاز یا session گرافیکی موجود نیست، headless Blender و Python؛ اگر Blender هم موجود نیست، پردازش مستقیم glTF/GLB و تولید رویه‌ای با کد در حد امکان.

[TECH-05] Open Source Game Assets (collection)
اولویت اولیه: P3-R
برداشت/خروجی هدف: کشف Assetهای دارای مجوز، پیشنهاد جداگانه برای خلأهای کاتالوگ.
عدم برداشت: دانلود دسته‌جمعی یا فرض مجوز واحد برای همه منابع.
https://github.com/holokat/game-assets
فهرست کشف Asset؛ مجوز تک‌تک موارد مستقل از مجوز فهرست بررسی شود.

06-F | ابزار توسعه، Build و بسته‌بندی

[106] OpenAI Codex
اولویت اولیه: P0
برداشت/خروجی هدف: ابزار اجرای توسعه، اتوماسیون، تست و مستندات.
عدم برداشت: بسته‌بندی Codex در بازی یا ارسال اسرار.
https://github.com/openai/codex
ابزار توسعه، تست، دیباگ، اتوماسیون Asset و مستندات؛ نه وابستگی بازی.

[TECH-06] Vite
اولویت اولیه: P0
برداشت/خروجی هدف: build چندفایلی، code splitting، dev server و خروجی قابل تست.
عدم برداشت: بازنویسی build سالم بدون مزیت.
https://github.com/vitejs/vite

[TECH-07] Capacitor
اولویت اولیه: P2
برداشت/خروجی هدف: wrapper Android، lifecycle و ساخت APK/AAB پس از تثبیت وب.
عدم برداشت: ادعای APK یا امضا بدون SDK و فایل واقعی.
https://github.com/ionic-team/capacitor

سایر فناوری‌های نام‌برده برای ارزیابی رسمی بر اساس نیاز: Babylon.js، PlayCanvas، Godot، Yuka، bitECS، InkJS، Howler.js، Web Audio API، Meshoptimizer، KTX2 / Basis Universal، GLTF / GLB، TypeScript، Playwright، WebGL 2، WebGPU، GitHub Actions. برای نصب packageهای ضروری می‌توان به مستندات/registry رسمی مراجعه کرد؛ این مجوز به معنی افزودن خودسرانه Assetهای ثالث نیست.
