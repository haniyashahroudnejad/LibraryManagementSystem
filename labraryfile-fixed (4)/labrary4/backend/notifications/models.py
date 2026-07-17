from django.conf import settings
from django.db import models


class Announcement(models.Model):

    message = models.CharField(max_length=500)
    target = models.CharField(max_length=150, default='all') 
    sent_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='sent_announcements'
    )
    recipient_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"اعلامیه به {self.target} ({self.recipient_count} نفر)"


class Notification(models.Model):
    class Type(models.TextChoices):
        DUE_REMINDER = 'due_reminder', 'یادآوری بازگرداندن'
        RESERVATION = 'reservation', 'رزرو آماده تحویل'
        FINE = 'fine', 'جریمه'
        GENERAL = 'general', 'عمومی'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    message = models.CharField(max_length=500)
    notif_type = models.CharField(max_length=20, choices=Type.choices, default=Type.GENERAL)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    announcement = models.ForeignKey(
        Announcement, on_delete=models.CASCADE, null=True, blank=True, related_name='notifications'
    )

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.notif_type} -> {self.user.username}"
