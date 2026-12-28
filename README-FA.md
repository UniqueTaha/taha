# راهنمای انتشار سایت

پروژه ایستا و بدون build است. صفحهٔ فارسی index.html در ریشه و صفحهٔ انگلیسی en/index.html در پوشهٔ /en/ قرار دارد. فایل‌های CSS، JavaScript، تصاویر، manifest، robots.txt و sitemap.xml نیز در مسیرهای فعلی مخزن منتشر می‌شوند؛ مسیرها را بدون بررسی لینک‌ها تغییر ندهید.

`CNAME` را هم در ریشه نگه دارید و دامنه را در تنظیمات Pages فعال کنید. اگر دامنه 404 می‌دهد، وضعیت آخرین انتشار Pages، ریشهٔ انتشار، دامنهٔ سفارشی و DNS را بررسی کنید؛ خطای 404 هاست با تغییر کد HTML رفع نمی‌شود.

Worker وضعیت لایو نیز در همین پوشه است. از PowerShell در این مسیر اجرا کنید:

```powershell
npx.cmd wrangler login
npx.cmd wrangler deploy --config .\wrangler.toml
```

راهنمای کامل در [README.md](./README.md)، پرامپت ادامهٔ توسعه در [AI-PROMPT.md](./AI-PROMPT.md) و تاریخچهٔ تغییرات در [PROJECT-HISTORY-FA.md](./PROJECT-HISTORY-FA.md) آمده است. سایت در صورت خطا یا کهنگی داده، وضعیت «نامشخص» را نمایش می‌دهد.

فقط workflow زمان‌بندی‌شدهٔ GitHub، به‌دلیل الزام خود GitHub، در `.github/workflows/live-status.yml` قرار دارد و فایل `live-status.json` را از Worker به‌روزرسانی می‌کند. باقی فایل‌ها در ریشه می‌مانند.

گزارش آخر PageSpeed که کاربر در ۲۰۲۶-۱۲-۲۸ فرستاده، برای هر چهار حالت فارسی/انگلیسی و موبایل/کامپیوتر امتیاز ۱۰۰ در Performance، Accessibility، Best Practices و SEO و امتیاز ۳/۳ در Agentic Browsing را نشان می‌دهد. این گزارش، نتیجهٔ ارسالی کاربر است.
