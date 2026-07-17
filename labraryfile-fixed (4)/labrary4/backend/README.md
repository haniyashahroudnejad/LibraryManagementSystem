# بک‌اند سامانه مدیریت کتابخانه آنلاین (Django + DRF)

## نصب و اجرا

```bash
cd backend
python -m venv venv
source venv/bin/activate   # ویندوز: venv\Scripts\activate

pip install -r requirements.txt

python manage.py makemigrations accounts books loans reviews payments notifications dashboard
python manage.py migrate

python manage.py seed_data          # ایجاد داده نمونه + کاربر مدیر (admin / admin12345)

python manage.py runserver          # اجرا روی http://127.0.0.1:8000
```

## ساختار اپ‌ها

| اپ | مسئولیت |
|---|---|
| `accounts` | ثبت‌نام، ورود JWT، نقش‌ها (مدیر/عضو) |
| `books` | مدل کتاب، ژانر، جستجو و فیلتر |
| `loans` | امانت‌گیری، بازگرداندن، رزرو، محاسبه جریمه |
| `reviews` | امتیازدهی و نظرات |
| `payments` | پرداخت آنلاین جریمه (درگاه شبیه‌سازی‌شده) |
| `notifications` | اعلان‌ها + دستور یادآوری ایمیلی (`send_due_reminders`) |
| `recommendations` | سیستم پیشنهاددهنده محتوا-محور (ویژگی امتیاز اضافه) |
| `dashboard` | آمار و گزارش‌های مدیریتی |

## آدرس‌های مهم API

- `POST /api/auth/register/` – ثبت‌نام
- `POST /api/auth/login/` – ورود (برمی‌گرداند access/refresh token)
- `POST /api/auth/login/refresh/`
- `GET/PATCH /api/auth/profile/`
- `GET/POST /api/books/` , `GET/PUT/DELETE /api/books/{id}/`
  - پارامترهای جستجو: `?search=`, `?title=`, `?author=`, `?genre=`, `?published_year=`, `?available_only=true`
- `GET /api/books/genres/`
- `GET/POST /api/loans/` (هنگام ایجاد، `book` را بفرستید) , `POST /api/loans/{id}/return_book/`
- `GET/POST /api/loans/reservations/` , `POST /api/loans/reservations/{id}/cancel/`
- `GET/POST /api/reviews/?book={id}`
- `POST /api/payments/pay_fine/` با بدنه `{ "loan": <id> }`
- `GET /api/notifications/` , `POST /api/notifications/{id}/mark_read/`
- `GET /api/recommendations/for-you/`
- `GET /api/recommendations/similar/{book_id}/`
- `GET /api/dashboard/admin-stats/` (فقط مدیر)

## یادآوری خودکار (Cron)
برای ارسال یادآوری روزانه تاریخ بازگرداندن:
```bash
python manage.py send_due_reminders
```
این دستور را می‌توان با `cron` یا `celery-beat` به صورت روزانه زمان‌بندی کرد.

## نکات مهم برای محیط Production
- `SECRET_KEY` و `DEBUG=False` را تنظیم کنید.
- از PostgreSQL به‌جای SQLite استفاده کنید.
- `CORS_ALLOW_ALL_ORIGINS` را محدود به دامنه فرانت‌اند کنید.
- درگاه پرداخت واقعی (مثل زرین‌پال) را به‌جای `payments/views.py` شبیه‌سازی‌شده متصل کنید.
- برای ارسال پیامک واقعی از سرویس‌هایی مثل کاوه‌نگار استفاده کنید.
