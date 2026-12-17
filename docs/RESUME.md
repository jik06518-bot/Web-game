# ادامهٔ سریع Astral Break | ایستگاه ۲۴٫۱

شاخهٔ کاری روی گیت‌هاب `astral-05` است. در محیط ابری قبلی `work` به همین شاخه فرستاده می‌شد. `main` قدیمی‌تر است. ابتدا `git status -sb` و `git log -2 --oneline` را ببین. اگر از main شروع کردی، تغییرات کاربر را حفظ کن و از آخرین commit شاخهٔ astral-05 ادامه بده. هرگز reset یا force-push نکن.

خروجی‌های HTML و ZIP نسخهٔ ۰٫۵٫۱ مرحلهٔ ۲۴٫۱ در release هستند. پیشرفت قبلی شامل سه خودروی Strada از مرحلهٔ ۱۹، راه رفتن و دویدن واقعی از ردیف ۹۱ در پیوست و مهارت، صداهای Kenney و اصلاح ده قدرت X است. کلیپ بخش ۲۰ قبل از آخرین تنظیم حرکت لگن و مچ در مرحلهٔ ۲۱ است. در گشت آزاد C همراه WASD قدم می‌زند. حالت‌های عادی W و Shift دست‌نخورده‌اند. برای حرکت دوباره تحقیق نکن. منبع در `scripts/motion.mjs`، خواندن کلیپ‌ها در `src/animation/library.ts`، تماس کفش در `footwork.ts` و نوا در `src/characters/companion.ts` است. تست‌های walk، motion، soles، foley و heroes را داریم. سرعت‌های حرکت را حفظ کن.

## آخرین تغییرات

۲۲ در `3ae0345` • کمبوی J J K برای هر ده نقش و درس چهارم و پیش‌نمایش انجام شد. فایل‌های اصلی `src/combat/{chain,battle,signature}.ts` و `src/animation/{showcase,hands}.ts` هستند. `tests/finishers.py` اثرهای اختصاصی و تماس، `tests/heroes.py` قدرت‌های X و ۳۰ پیش‌نمایش، `tests/practice.py` چهار درس و ذخیرهٔ پیشرفت فارسی لمسی و انگلیسی را تست می‌کنند. گزارش در بخش ۲۲ `docs/UPGRADE-05.md`.

۲۳ در `8bde2c2` • دژ سپید در حالت‌های ۲ تا ۸ با `cfg.arena=3`. نقشهٔ Kenney و جزیره و کوه‌های Strada در `public/assets/frost.bin` ذخیره شده‌اند. برای ساخت عادی دانلود نکن. فقط برای تغییر منبع، ورودی‌ها و مجوز و هش در `ASSET_MANIFEST.json` و سپس `npm run frost`. پیاده‌سازی در `src/world/frost.ts` و `src/physics/{map,parkour}.ts` و `src/engine/physics.ts`. آزمون `python3 tests/frost.py` و `ARENA=3 python3 tests/practice.py`. قلعه پس‌زمینه است. مرزهای گشت شهری تغییر نکرده‌اند.

۲۴ • [نسخهٔ آنلاین](https://jik06518-bot.github.io/Web-game/?v=0.5.0) روی `gh-pages` در `7f35574` است. کاربر جایگزینی سایت را برای این نسخه تأیید کرد. منبع روی `astral-05` است. از `src/save/appearance.ts`، `src/ui/wardrobe.ts` و `src/main.ts` شروع کن. `Fighter.id` نقش است و `Fighter.rig` اسکلت. `playerLook(id)` فقط برای بازیکن و عکس او استفاده می‌شود. رنگ‌ها و کلاه در Avatar، atelier، Mantle و Regalia و برای ربات در Companion اعمال می‌شوند. ۹ مدل VRoid و George آماده‌اند. برای ظاهر جدید نیازی به بازسازی GLB نبود. فرمان‌های `BODY=female python3 tests/poses.py` و `BODY=male python3 tests/finishers.py` با هر دو مقدار اجرا شوند. مسیر واقعی رابط با `GAME_URL=http://127.0.0.1:4210/ python3 tests/wardrobe.py` پوشش داده می‌شود.

۲۴٫۱ • اصلاح بارگیری شخصیت و ارتقای کش در شاخهٔ منبع. برای بازآزمایی، tests/recovery.py و OLD_DIST به پوشهٔ dist استخراج‌شده از ZIP وب نسخهٔ قدیمی برای tests/offline_update.py. سایت جدید باید play.html را نیز داشته باشد.

## مرحلهٔ ۲۵

اولین فضای داخلی خانه در گشت شهر ساعت. یک ورودی مشخص در دسترس مسیرهای موجود بگذار. G و دکمهٔ تعامل برای ورود و خروج، آینه و کمد را به همان ویرایشگر ظاهر وصل کن. پیش از ورود، موقعیت و جهت، ساعت، سلامتی و وضعیت مأموریت را نگه دار. `game.preview()` فعلی `stop()` را صدا می‌زند و برای تغییر ظاهر وسط گشت مناسب نیست. از الگوی پیش‌نمایش موقت `src/engine/photo.ts` استفاده کن. تست ورود، لغو تغییر، بازگشت دوباره و حفظ پیشرفت. سپس تخت و خواب، ساعت و مسیر خورشید و خدمات آرایشگاه. پیش از تهیهٔ مدل، منابع دارای مجوز را از جدول مهارت جست‌وجو کن.

## از کجا ادامه بدهم؟

- پایدار تا ۱۷ در `2b44800` شامل گسترش شهر ساعت به ۱۸ خیابان و ۶ پل، ۸ مقصد نقشه، بافت‌های خلیج و ریخته‌گری، سه میدان، چهار مدل بازطراحی‌شده، هشت خودرو، حرکت، دفاع زمان‌دار و سه درس تمرین. تصاویر واقعی در `docs/screens/v05`.
- مرحلهٔ ۱۸ در `src/config/skills.ts`، `src/combat/{signature,battle}.ts`، `src/characters/gear.ts` و `src/animation/showcase.ts` است. نتایج آزمون اخیر در `.astral/state.json`. نسخهٔ فعلی ۰٫۵٫۰ است.
- ترتیب بعدی طبق درخواست کاربر، گیم‌پلی، انیمیشن و گرافیک با رابط خلوت است. سپس گسترش تعامل و مبارزه با رهگذرها، خانه و کمد و آینه و خواب، مغازه و آرایشگاه، تلفن و ساعت با حرکت خورشید. بعد شنا و راه‌رفتن روی آب، حمل و تخریب، پرواز نقش‌محور، قایق و رانندگی، دوچرخه و موتور، رویدادهای محله، گسترش برف به گشت آزاد، کویر، آزمایشگاه، فضا و زیرزمین. دامنهٔ تکمیلی در بخش‌های ۱۳ و ۱۷ `docs/UPGRADE-05.md`.
- برای حرکت‌های شنا، رانندگی، نشستن، برداشتن و گفت‌وگو ابتدا `src/animation/library.ts` و `public/assets/actions.bin` را ببین. فایل‌های Quaternius آماده‌اند. برای دست از `src/animation/hands.ts` استفاده کن. سه حالت گشت ۱، ۱۰ و ۱۱ هستند. موتور فعلی Three.js و Rapier را حفظ کن.

## مصرف کم و ذخیره

راهنمای پروژه در `AGENTS.md` و مهارت `.agents/skills/astral-game-engine/SKILL.md` است. فقط بخش مرتبط را از اسناد بخوان. جدول ۱۶ منبع با شناسه و نسخه در `.agents/skills/astral-game-engine/references/astral-05.md`، سابقهٔ بررسی در `.astral/source-evidence.jsonl` و مجوز دارایی‌ها در `ASSET_MANIFEST.json` است. به‌جای جست‌وجوی مجدد از همان ردیف‌ها شروع کن. Strada برای خودرو و جزیره، N11-FPS برای چیدمان سکوها، MengTo برای آب و آسمان، 2.5d برای ظاهر و دوربین. وضعیت REVIEW فقط بررسی منبع است. پیوست‌های اصلی در صورت ماندن محیط، در `/workspace/scratch/astral-05/` و کش منابع در `/tmp/astral/raw/next/` هستند. ساخت بازی به این دو مسیر وابسته نیست.

Node 24. در محیط تازه `npm ci`. برای آزمون‌های توسعه `npm run dev -- --strictPort` و در ترمینال دیگر `DEV_URL=http://127.0.0.1:5173/ python3 tests/practice.py`. پس از تغییرات `npm test && npm run build && npm run assets`. برای آزمون ساخت، `python3 -m http.server 4210 --bind 127.0.0.1 --directory dist` و سپس `CHECK_OFFLINE=1 GAME_URL=http://127.0.0.1:4210/ npm run smoke`. بستهٔ وب را با `python3 scripts/package_web.py` از همان dist بساز. بستهٔ تک‌فایلی را با `npm run portable && python3 tests/portable.py` بسنج. فایل HTML و diff باینری‌ها را چاپ نکن.

در هر دسته این راهنما و وضعیت را به‌روز کن، کامیت کن و با `git push origin HEAD:refs/heads/astral-05` بفرست. هش `git rev-parse HEAD` باید برابر ستون اول `git ls-remote --heads origin astral-05` باشد. اندازه‌گیری روی گوشی واقعی و انتشار نهایی باقی است.
