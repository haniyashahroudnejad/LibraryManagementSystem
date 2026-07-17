"""
ارسال یادآوری ایمیلی و اعلان درون‌سیستمی برای امانت‌هایی که تاریخ بازگرداندن‌شان نزدیک است یا گذشته است.
اگر کمتر از یک روز (پیش‌فرض ۲۴ ساعت) به سررسید مانده باشد، پیام فوری با ذکر زمان دقیق باقی‌مانده ارسال می‌شود.

اجرا: python manage.py send_due_reminders
پیشنهاد: این دستور را به‌صورت روزانه (یا هر چند ساعت برای دقت بیشتر در حالت فوری) با cron یا celery beat زمان‌بندی کنید.
همچنین مدیر کتابخانه می‌تواند این عملیات را از پنل مدیریت (دکمه «ارسال یادآوری سررسید») به‌صورت دستی هم اجرا کند.
"""
from django.core.management.base import BaseCommand
from loans.services import send_due_reminders


class Command(BaseCommand):
    help = 'ارسال یادآوری بازگرداندن کتاب برای امانت‌های نزدیک به سررسید (فوری اگر کمتر از یک روز مانده) یا دارای تاخیر'

    def add_arguments(self, parser):
        parser.add_argument('--days-before', type=int, default=2,
                             help='چند روز قبل از سررسید یادآوری عادی ارسال شود (پیش‌فرض: ۲)')
        parser.add_argument('--urgent-hours', type=int, default=24,
                             help='چند ساعت قبل از سررسید، یادآوری فوری ارسال شود (پیش‌فرض: ۲۴)')

    def handle(self, *args, **options):
        sent = send_due_reminders(
            days_before=options['days_before'],
            urgent_hours=options['urgent_hours'],
        )
        self.stdout.write(self.style.SUCCESS(f'{sent} یادآوری ارسال شد.'))
