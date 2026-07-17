from django.conf import settings as dj_settings
from django.db import models


class LibrarySettings(models.Model):
    """
    تنظیمات سراسری کتابخانه که توسط مدیر از پنل قابل تغییر است.
    قوانین جدید فقط روی امانت‌ها/رزروهای جدید اعمال می‌شوند؛ امانت‌های قبلی
    مهلت و نرخ جریمه‌ای که در زمان ثبت‌شان معتبر بوده را حفظ می‌کنند.
    """
    default_loan_minutes = models.PositiveIntegerField(
        default=14 * 24 * 60, verbose_name='مدت زمان استاندارد امانت (دقیقه)'
    )
    fine_per_day = models.PositiveIntegerField(
        default=5000, verbose_name='جریمه روزانه تأخیر (تومان)'
    )
    max_active_loans_per_user = models.PositiveIntegerField(
        default=5, verbose_name='حداکثر تعداد کتاب قابل امانت هم‌زمان'
    )
    max_reservations_per_user = models.PositiveIntegerField(
        default=3, verbose_name='حداکثر تعداد رزرو هم‌زمان'
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'تنظیمات کتابخانه'
        verbose_name_plural = 'تنظیمات کتابخانه'

    def __str__(self):
        return 'تنظیمات کتابخانه'

    @classmethod
    def get_solo(cls):
        obj = cls.objects.first()
        if obj:
            return obj
        return cls.objects.create(
            default_loan_minutes=getattr(dj_settings, 'DEFAULT_LOAN_MINUTES', 14 * 24 * 60),
            fine_per_day=getattr(dj_settings, 'FINE_PER_DAY', 5000),
        )
