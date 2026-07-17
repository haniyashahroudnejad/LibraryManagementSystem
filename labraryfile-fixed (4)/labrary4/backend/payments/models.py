from django.conf import settings
from django.db import models
import uuid


class Payment(models.Model):
    class Status(models.TextChoices):
        PENDING = 'pending', 'در انتظار'
        SUCCESS = 'success', 'موفق'
        FAILED = 'failed', 'ناموفق'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='payments')
    loan = models.ForeignKey('loans.Loan', on_delete=models.CASCADE, related_name='payments')
    amount = models.PositiveIntegerField()
    transaction_id = models.CharField(max_length=64, default=uuid.uuid4, unique=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"پرداخت {self.amount} توسط {self.user.username} - {self.status}"
