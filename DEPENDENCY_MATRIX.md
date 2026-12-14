# Dependency choices

| Library | Version | Role | Decision |
|---|---|---|---|
| Three.js | 0.187.0 | WebGL2 and addons | Single renderer, GLTFLoader, SkeletonUtils, OrbitControls, BokehPass, geometry tools |
| Rapier compat | 0.21.0 | Clock City | Deferred 4.33 MB JS/WASM chunk, about 1.67 MB gzip |
| glTF Transform core and functions | 4.5.1 | Offline optimization | Dev dependency only |
| Vite and TypeScript | 8.4.2 and 5.9.3 | Static build and type checks | npm ci, Node 24 |
| gltf-validator | 2.0.0-dev.3.10 | Model checks | Build tool |
| React Three Fiber, Ecctrl | evaluated | Scene and character control | Existing direct rendering avoids a React runtime migration |
| Recast, BVH, Yuka | deferred | Navigation and spatial queries | Re-evaluate when adding dense interiors or squads |
| Babylon.js, Godot, PlayCanvas | deferred | Alternative engines | Avoid parallel render runtimes |
| Blender MCP, Shader Skills | uninstalled | Optional development tooling | No local command server or broad tool access needed |

See package-lock.json for transitive versions. CI builds on Node 24. No data leaves the client during gameplay beyond fetching static files.

## گزینه‌های تکمیلی در کنار پنج پرامپت

| حوزه | کاربرد و ترتیب بررسی |
| --- | --- |
| موتور سه‌بعدی | Three.js پایهٔ فعلی است. Babylon.js، PlayCanvas و Galacean برای مقایسهٔ رندر و گردش‌کار صحنه، OGL برای نمونه‌های سبک گرافیکی و Filament برای روش‌های نور و متریال بررسی شوند. |
| موتور بازی | Godot، Unity و Bevy برای الگوهای معماری، صحنه و مدیریت موجودیت‌ها. Phaser، Defold و Cocos Creator برای بررسی ساخت حالت دوبعدی مستقل در صورت نیاز. |
| گرافیک دوبعدی | Canvas و SVG برای HUD و نقشه و رابط موجود. PixiJS یا CanvasKit برای صحنهٔ دوبعدی پرتراکم و SVG.js، Konva.js یا Paper.js برای تعامل با عناصر برداری یا ویرایشگر در صورت نیاز. |
| فناوری پایه | WebGL 2 مسیر انتشار و WebGPU گزینهٔ آزمایشی پس از مقایسه روی دستگاه هدف. WASM فعلاً از مسیر Rapier به کار می‌رود. Web Workers و OffscreenCanvas برای کارهایی مثل تولید نقشه یا رسم نقشهٔ کوچک، در صورت کاهش زمان اشغال رشتهٔ اصلی. |
| انیمیشن | اسکلت و ترکیب کلیپ‌های Three.js برای حرکت و مبارزه. GSAP، Motion یا Anime.js برای موشن رابط. Rive یا Lottie برای عناصر متحرک رابط، Spine و Live2D Cubism برای شخصیت و پرترهٔ دوبعدی، و Theatre.js برای پیش‌نمایش خط زمانی صحنه در صورت نیاز. |
| فیزیک | Rapier فیزیک سه‌بعدی فعلی است. Havok و Jolt گزینهٔ مقایسه برای نیازهای مشخص فیزیک سه‌بعدی‌اند. Matter.js و Box2D برای نمونه‌ای که واقعاً شبیه‌سازی دوبعدی جدا لازم دارد. |
| کتاب و روایت | Ink یا Twine برای نمونه‌سازی دیالوگ و شاخه‌های داستان. StPageFlip یا DearFlip برای ورق‌زدن دفتر، OpenSeadragon برای بزرگ‌نمایی صفحات و Reveal.js برای ارائهٔ خطی یا نمایش فصل‌ها. |
| صدا | Web Audio API برای صدای فعلی. Howler.js در صورت نیاز به مدیریت کلیپ و سازگاری پخش، و Tone.js برای موسیقی یا افکت تولیدشده در لحظه. |
| شیدر و جلوه‌ها | GLSL برای مسیر WebGL و WGSL برای نمونهٔ WebGPU. از LYGIA قطعه‌های شیدر دارای مجوز مناسب بررسی شوند. اول سایه‌پردازی سل و ذرات ضربه، سپس بلوم، عمق میدان و نور حجمی سبک در تنظیمات اختیاری. Ray Marching و Path Tracing برای نمونه یا پیش‌نمایش با بودجهٔ مشخص. |
| تکنیک‌های تصویری | انیمیشن اسکلتی، IK، تغییرشکل مش و ترکیب لایه‌های حرکت برای پارکور و مبارزه. دوربین سینمایی و تولید رویه‌ای برای شهر و صحنه. 2.5D، پارالاکس، Multiplane، نقشهٔ عمق، CSS سه‌بعدی، Page Curl و جداسازی تصویر برای دفتر، کمیک یا نماهای عمقی در صورت نیاز. Gaussian Splatting و NeRF برای مقایسهٔ نمایش صحنهٔ ثبت‌شده، در صورت تناسب با سبک و بودجه. |
| مدل و فرمت | Blender و Blockbench در خط آماده‌سازی. GLB/glTF برای مدل، SVG برای بردار، AVIF برای تصاویر ثابت در صورت سازگاری و KTX2 برای تکسچر GPU. Meshopt و Draco روی یک دارایی نمونه از نظر حجم، زمان رمزگشایی و کیفیت مقایسه شوند. |
| رابط کاربری | رابط فعلی مرورگر برای HUD و منوی فارسی و لمسی. React، Svelte یا SolidJS و Tailwind CSS در صورت نیاز به ابزار یا صفحهٔ مستقل پرتعامل ارزیابی شوند. |
| ساخت و بهینه‌سازی | Vite، خروجی HTML مستقل و PWA. اول بارگذاری تنبل، GPU Instancing، LOD و اطلس بافت. Occlusion Culling، esbuild برای ابزار ساخت جدا و Rust WASM یا Emscripten برای بخش محاسباتی مشخص پس از اندازه‌گیری. |

ترتیب اجرا طبق پنج پرامپت است. ابتدا حرکت، انیمیشن، مبارزه، دوربین و فیزیک. سپس شخصیت‌ها و رفتار NPCها و دشمن‌ها. بعد شهرها، دروازه‌ها و خودروها. برای هر گزینهٔ تازه یک نیاز مشخص، آزمون کوچک و مقایسهٔ بارگذاری، زمان فریم، حافظه یا کیفیت تعریف کن. مجوز و سازگاری با WebGL 2، کنترل لمسی و اجرای آفلاین را برای گزینهٔ انتخاب‌شده بررسی و نتیجه را در کامیت همان فاز ثبت کن.
