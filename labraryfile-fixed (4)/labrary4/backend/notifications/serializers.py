from rest_framework import serializers
from .models import Notification, Announcement


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'message', 'notif_type', 'is_read', 'created_at']


class AnnouncementSerializer(serializers.ModelSerializer):
    sent_by_username = serializers.CharField(source='sent_by.username', read_only=True, default=None)

    class Meta:
        model = Announcement
        fields = ['id', 'message', 'target', 'sent_by_username', 'recipient_count', 'created_at']
