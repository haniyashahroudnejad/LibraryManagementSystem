from django.conf import settings
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone
from datetime import timedelta
import random


class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = 'admin', 'مدیر کتابخانه'
        MEMBER = 'member', 'عضو عادی'

    role = models.CharField(max_length=10, choices=Role.choices, default=Role.MEMBER)
    phone_number = models.CharField(max_length=20, blank=True, null=True)
    is_fined = models.BooleanField(default=False)  

    notify_new_reservations = models.BooleanField(default=True, verbose_name='اعلان رزرو جدید')
    notify_overdue_summary = models.BooleanField(default=True, verbose_name='اعلان یادآوری تاخیرها')
    notify_low_stock = models.BooleanField(default=True, verbose_name='اعلان کمبود موجودی کتاب')

    @property
    def is_library_admin(self):
        return self.role == self.Role.ADMIN or self.is_superuser

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


class PasswordChangeCode(models.Model):
    """کد تایید ۶ رقمی ارسال‌شده به ایمیل کاربر برای تغییر رمز عبور."""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='password_change_codes')
    code = models.CharField(max_length=6)
    new_password_hash = models.CharField(max_length=128)  
    created_at = models.DateTimeField(auto_now_add=True)
    used = models.BooleanField(default=False)

    @staticmethod
    def generate_code():
        return ''.join(random.choices('0123456789', k=6))

    def is_expired(self):
        return timezone.now() > self.created_at + timedelta(minutes=10)

    def __str__(self):
        return f"{self.user.username} - {self.code}"

class PasswordResetCode(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='password_reset_codes')
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    used = models.BooleanField(default=False)

    @staticmethod
    def generate_code():
        return ''.join(random.choices('0123456789', k=6))

    def is_expired(self):
        return timezone.now() > self.created_at + timedelta(minutes=10)

    def __str__(self):
        return f"{self.user.username} - {self.code}"