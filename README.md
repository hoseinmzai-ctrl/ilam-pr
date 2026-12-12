# سایت روابط عمومی منطقه ایلام (نسخهٔ پیش‌نمایش)

سایت ایستا روی GitHub Pages، با همان قالب سه‌بعدی و اسکرولی سایت مسابقه. بدون کتابخانه یا CDN.

## ویرایش محتوا

همهٔ محتوای قابل‌تغییر در یک فایل است: **`assets/data/content.js`**

| بخش در فایل | کجای سایت |
|---|---|
| `NEWS` | اخبار و اطلاعیه‌ها (خانه + صفحهٔ اخبار) — `type: "news"` یا `"notice"` |
| `CONTESTS` | مسابقه‌ها — `status`: `live` / `soon` / `done` (پایان‌یافته‌ها به بایگانی می‌روند) |
| `FUEL_GUIDE` | راهنمای سوخت زمستانی (نفت سفید، گاز مایع، جایگاه‌ها) |
| `STATIONS` | فهرست جایگاه‌ها: `{ name, county, fuel, address, hours }` |
| `COUNTIES` | شهرستان‌ها برای فیلتر جایگاه‌ها |
| `FAQ` | پرسش‌های پرتکرار |
| `EVENTS` | تقویم رویدادها |
| `GALLERY` | تصاویر: `{ src: "assets/img/gallery/1.jpg", caption: "..." }` |
| `CONTACT` | راه‌های تماس |

- هر موردی که `sample: true` دارد با برچسب «نمونه» نمایش داده می‌شود؛ پس از جایگزینی با محتوای رسمی، آن را حذف کنید.
- پیش از انتشار عمومی: `PREVIEW: false` و حذف خط `<meta name="robots" content="noindex, nofollow">` از فایل‌های HTML.

## بخش‌های نیازمند سرور

- **فرم ارتباط با ما** (`FEEDBACK_ENDPOINT`) و **بخش کارکنان** (`STAFF_ENDPOINT`): تا نشانی سرور خالی است، این بخش‌ها غیرفعال‌اند و هیچ داده‌ای ارسال نمی‌شود.
- سرور مورد انتظار (مانند Apps Script سایت مسابقه) باید درخواست‌های `POST` با بدنهٔ JSON زیر را بپذیرد:
  - `{ action: "feedback", type, name, phone, message }` ← `{ ok: true, tracking: "کد رهگیری" }`
  - `{ action: "staffLogin", password }` ← `{ ok: true, items: [{ title, text }] }` (رمز فقط در سرور بررسی شود)

## صفحه‌ها

`index.html` خانه · `news.html` اخبار · `fuel.html` راهنمای سوخت، جایگاه‌ها و پرسش‌ها · `safety.html` ایمنی، سفر سوخت و آزمونک · `contests.html` مسابقه‌ها · `events.html` رویدادها و گالری · `contact.html` ارتباط با ما · `staff.html` کارکنان

سرصفحه و پانویس مشترک: `assets/js/layout.js` · جلوه‌های سه‌بعدی و اسکرولی: `assets/js/fx.js` (با رعایت `prefers-reduced-motion`).

## پورتال نمایشگاه و نوآوری

| بخش در `content.js` | کجای سایت |
|---|---|
| `ACHIEVEMENTS` | دستاوردها (`achievements.html` + ویترین صفحهٔ اصلی) — `{ id, title, category, summary, details, image, video }` |
| `CHALLENGES` | چالش‌های فناورانه (`challenges.html`) — شناسه‌ها (`ch1`…) ثابت بمانند |
| `TECH_CONTESTS` | مسابقات فناورانه (`contests.html`، `contest.html?id=...`) — `pdf: "assets/docs/....pdf"` |
| `ARCHIVE_CONTESTS` | بایگانی مسابقه‌های پایان‌یافته |
| `PORTAL_ENDPOINT` | نشانی سرور پورتال (Apps Script). تا خالی است، فرم ایده، آزمون و پنل مدیر در «حالت آزمایشی»اند و چیزی ارسال نمی‌شود. |

- سؤال‌ها و پاسخ‌نامهٔ مسابقات فقط در Sheet خصوصی (برگهٔ `Q_<شناسه>`) قرار می‌گیرند، نه در این مخزن.
- کد ملی، شمارهٔ تماس و متن ایده‌ها فقط در Sheet و پوشهٔ خصوصی Drive ذخیره می‌شوند؛ هیچ دادهٔ شرکت‌کننده در این مخزن نیست.
- پنل مدیران: `admin.html` (رمز در سرور بررسی می‌شود).
