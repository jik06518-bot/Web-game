# کتابخانهٔ انتخابی

منابع مورد تأیید پنج پیام در ۱۴ دسامبر ۲۰۲۶ یک بار به ازای هر نشانی بررسی شدند. شناسه‌های بالای ۱۱۳ و پسوند b برای منابع بدون شماره و مسیر دوم Rapier هستند. فهرست ورودی در [sources](manifests/sources.txt) است. نام کوتاه مخزن به github.com اشاره می‌کند.

[جدول اولویت و کاربرد](reports/RECOMMENDED_USAGE.md) · [JSON](manifests/SELECTED_ASSET_CATALOG.json) · [CSV](manifests/SELECTED_ASSET_CATALOG.csv) · [فهرست پیش‌نمایش‌های ناشران](manifests/PREVIEW_MANIFEST.json)

[وضعیت](reports/SOURCE_STATUS.md) · [دسترسی ناموفق](reports/BROKEN_LINKS.md) · [مجوز](reports/LICENSE_REPORT.md) · [ریسک](reports/RISK_REPORT.md) · [شخصیت](reports/CHARACTER_NOTES.md) · [محیط](reports/ENVIRONMENT_NOTES.md) · [سیستم](reports/SYSTEMS_NOTES.md)

امتیاز از ۱۰، اولویت بررسی برای هدف مشخص را نشان می‌دهد. ۱۰ برای منبع استفاده‌شده، ۹ برای گزینهٔ کلیدی طراحی یا پیاده‌سازی، ۷ و ۸ برای نامزدهای دارای شرایط مشخص، ۵ و ۶ برای ارزیابی جانبی و ۲ و ۳ برای گزینه‌های کم‌اولویت یا دارای مانع است. ستون مجوز جداگانه ملاک انتشار است. HTTP 200 وضعیت صفحه است. دریافت فایل، ورود به حساب یا اجرای محتوای خارجی ممکن است شرایط دیگری داشته باشد. لینک‌های پیش‌نمایش به ناشر ارجاع می‌دهند.

ساختار ورودی با مسیرهای assets/{characters,environments,cities,buildings,props,vehicles,interiors,animations}، references/{franchise-reference,visual-reference,reverse-engineering} و systems/{movement,combat,physics,procedural-world,rendering,shaders,examples} هنگام ورود اولین مورد در هر شاخه ایجاد می‌شود. فایل اصلی در کش محلی، نسخهٔ بازی در public/assets و مدرک منشأ در ASSET_MANIFEST.json ثبت می‌شود.
