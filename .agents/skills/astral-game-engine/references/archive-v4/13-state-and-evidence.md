# Execution state and evidence templates

فایل‌ها را در مسیر مناسب پروژه ایجاد یا با ساختار فعلی ادغام کن. این الگوها داده واقعی نیستند. null یعنی نامعلوم و [] یعنی هنوز شاهد ثبت نشده. یک منبع حقیقت داشته باش و گزارش‌های تکراری را از آن تولید کن.

PROJECT_STATE.json (نمونه اولیه):
```json
{"schema_version":1,"project":"Astral Break","current_phase":"F0","phase_status":{},"milestone":null,"baseline":null,"last_verified_build":null,"decisions":[],"blockers":[],"next_actions":[]}
```
SOURCE_REUSE_MATRIX.json — هر رکورد برای یک انتخاب مشخص، نه صرفاً یک URL:
```json
{"source_id":null,"source_url":null,"canonical_url":null,"commit_or_version":null,"source_path_or_api":null,"target_module":null,"destination_paths":[],"priority_initial":null,"priority_final":null,"decision":null,"license_code":null,"license_assets":null,"license_evidence":[],"security_status":"unverified","compatibility_status":"unverified","scores":{},"score_confidence":null,"alternatives":[],"rejection_reason":null,"acceptance_test":null,"evidence":[],"integration_status":"pending"}
```
TEST_EVIDENCE.json — هر اجرا: command، محیط، commit، status (pass/fail/not-run)، خروجی log یا مسیر واقعی، دلیل عدم اجرا. نتایج browser و benchmark و device را جدا ثبت کن.

Acceptance self-review: آیا رفتار واقعی بهبود یافته؟ آیا منابع آماده مناسب پیش از BUILD بررسی شدند؟ آیا فقط یک مالک runtime برای هر سیستم هست؟ آیا هر asset و dependency shipped دارای provenance است؟ آیا build قبلی و save کاربر سالم‌اند؟ آیا کاربر می‌تواند خروجی را اجرا کند؟ آیا ادعاها با شواهد تطبیق دارند؟
