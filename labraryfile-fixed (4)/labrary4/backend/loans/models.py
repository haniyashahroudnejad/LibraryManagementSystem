from django.conf import settings
from django.db import models
from django.utils import timezone
from datetime import timedelta


class Loan(models.Model):
    class Status(models.TextChoices):
        ACTIVE = 'active', 'در حال امانت'
        RETURNED = 'returned', 'بازگردانده‌شده'
        OVERDUE = 'overdue', 'تاخیر دارد'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='loans')
    book = models.ForeignKey('books.Book', on_delete=models.CASCADE, related_name='loans')
    borrow_date = models.DateTimeField(auto_now_add=True)
    due_date = models.DateTimeField()
    return_date = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.ACTIVE)
    fine_amount = models.PositiveIntegerField(default=0)
    fine_paid = models.BooleanField(default=False)
    fine_per_day = models.PositiveIntegerField(null=True, blank=True)

    class Meta:
        ordering = ['-borrow_date']

    def save(self, *args, **kwargs):
        from django.conf import settings as dj_settings
        if not self.due_date:
            self.due_date = timezone.now() + timedelta(
                minutes=getattr(dj_settings, 'DEFAULT_LOAN_MINUTES', 14 * 24 * 60)
            )
        if self.fine_per_day is None:
            try:
                from dashboard.models import LibrarySettings
                self.fine_per_day = LibrarySettings.get_solo().fine_per_day
            except Exception:
                self.fine_per_day = getattr(dj_settings, 'FINE_PER_DAY', 5000)
        super().save(*args, **kwargs)

    def calculate_fine(self):

        import math
        reference_date = self.return_date or timezone.now()
        if reference_date > self.due_date:
            seconds_late = (reference_date - self.due_date).total_seconds()
            minutes_late = math.ceil(seconds_late / 60)
            rate = self.fine_per_day
            if rate is None:
                from django.conf import settings as dj_settings
                rate = getattr(dj_settings, 'FINE_PER_DAY', 5000)
            return round(minutes_late * rate / (24 * 60))
        return 0

    def __str__(self):
        return f"{self.book.title} -> {self.user.username}"


def sync_user_fine_status(user):
    has_unpaid = False
    for loan in user.loans.filter(fine_paid=False):
        if loan.fine_amount > 0:
            has_unpaid = True
            break
        if loan.status == Loan.Status.ACTIVE and loan.calculate_fine() > 0:
            has_unpaid = True
            break
    if user.is_fined != has_unpaid:
        user.is_fined = has_unpaid
        user.save(update_fields=['is_fined'])
    return has_unpaid


class Reservation(models.Model):
    class Status(models.TextChoices):
        PENDING = 'pending', 'در انتظار'
        FULFILLED = 'fulfilled', 'آماده تحویل'
        CANCELLED = 'cancelled', 'لغوشده'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reservations')
    book = models.ForeignKey('books.Book', on_delete=models.CASCADE, related_name='reservations')
    reserved_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)

    class Meta:
        ordering = ['reserved_at']

    def __str__(self):
        return f"رزرو {self.book.title} توسط {self.user.username}"
