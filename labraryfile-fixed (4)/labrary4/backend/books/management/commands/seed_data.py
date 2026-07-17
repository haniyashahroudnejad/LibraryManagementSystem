"""داده‌های نمونه برای تست سریع سامانه. اجرا: python manage.py seed_data"""
from django.core.management.base import BaseCommand
from accounts.models import User
from books.models import Book, Genre


class Command(BaseCommand):
    help = 'ایجاد داده‌های نمونه (کاربر مدیر، چند ژانر و چند کتاب)'

    def handle(self, *args, **options):
        if not User.objects.filter(username='admin').exists():
            User.objects.create_superuser('admin', 'admin@example.com', 'admin12345', role=User.Role.ADMIN)
            self.stdout.write(self.style.SUCCESS('کاربر مدیر ایجاد شد: admin / admin12345'))

        genres = ['رمان', 'علمی-تخیلی', 'تاریخی', 'روان‌شناسی', 'فلسفه']
        genre_objs = {}
        for g in genres:
            obj, _ = Genre.objects.get_or_create(name=g)
            genre_objs[g] = obj

        sample_books = [
            ('کیمیاگر', 'پائولو کوئیلو', 'رمان', 1988, 5),
            ('دیوید کاپرفیلد', 'چارلز دیکنز', 'رمان', 1850, 3),
            ('بنیاد', 'آیزاک آسیموف', 'علمی-تخیلی', 1951, 4),
            ('دون کیشوت', 'سروانتس', 'رمان', 1605, 2),
            ('انسان در جستجوی معنا', 'ویکتور فرانکل', 'روان‌شناسی', 1946, 6),
            ('سفر به مرکز زمین', 'ژول ورن', 'علمی-تخیلی', 1864, 3),
            ('چنین گفت زرتشت', 'فریدریش نیچه', 'فلسفه', 1883, 2),
            ('یادداشت‌های یک دیوانه', 'نیکالای گوگول', 'تاریخی', 1835, 4),
        ]
        for title, author, genre, year, copies in sample_books:
            Book.objects.get_or_create(
                title=title, author=author,
                defaults=dict(genre=genre_objs[genre], published_year=year,
                              total_copies=copies, available_copies=copies)
            )

        self.stdout.write(self.style.SUCCESS(f'{len(sample_books)} کتاب نمونه ایجاد/بررسی شد.'))
