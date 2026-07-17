# فرانت‌اند سامانه مدیریت کتابخانه آنلاین (React + Vite + Tailwind)

## نصب و اجرا

```bash
cd frontend
npm install
cp .env.example .env      # در صورت نیاز آدرس بک‌اند را تغییر دهید
npm run dev                # اجرا روی http://localhost:5173
```

> پیش‌نیاز: بک‌اند Django باید روی `http://127.0.0.1:8000` در حال اجرا باشد (به `backend/README.md` مراجعه کنید).

## ساختار پروژه

```
src/
├── api/axios.js          # کلاینت Axios + رفرش خودکار JWT
├── context/AuthContext.jsx
├── components/
│   ├── Navbar.jsx
│   ├── ProtectedRoute.jsx
│   ├── BookCard.jsx
│   ├── BookManager.jsx   # CRUD کتاب برای مدیر
│   ├── StarRating.jsx
│   └── Loader.jsx
└── pages/
    ├── Login.jsx / Register.jsx
    ├── BookCatalog.jsx   # جستجو، فیلتر، پیشنهادهای هوشمند
    ├── BookDetail.jsx    # امانت، رزرو، نظر و امتیاز، کتاب مشابه
    ├── MyLoans.jsx       # تاریخچه، جریمه و پرداخت آنلاین، رزروها
    ├── Notifications.jsx
    ├── Profile.jsx
    └── AdminDashboard.jsx # آمار، نمودار، مدیریت کتاب‌ها
```

## ورود به‌عنوان مدیر برای تست
پس از اجرای `python manage.py seed_data` در بک‌اند:
- نام کاربری: `admin`
- رمز عبور: `admin12345`

## نکات Production
- `npm run build` خروجی استاتیک را در `dist/` می‌سازد.
- متغیر محیطی `VITE_API_BASE_URL` را به آدرس واقعی بک‌اند تغییر دهید.
