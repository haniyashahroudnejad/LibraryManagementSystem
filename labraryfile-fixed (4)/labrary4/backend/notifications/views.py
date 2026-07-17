from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Notification, Announcement
from .serializers import NotificationSerializer, AnnouncementSerializer


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

    @action(detail=False, methods=['get'])
    def unread_count(self, request):
        count = self.get_queryset().filter(is_read=False).count()
        return Response({'count': count})

    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        notif = self.get_object()
        notif.is_read = True
        notif.save()
        return Response(NotificationSerializer(notif).data)

    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        self.get_queryset().update(is_read=True)
        return Response({'detail': 'همه اعلان‌ها خوانده شدند'})

    @action(detail=False, methods=['post'])
    def broadcast(self, request):
        if not request.user.is_library_admin:
            return Response({'detail': 'فقط مدیر کتابخانه اجازه دارد'}, status=status.HTTP_403_FORBIDDEN)

        message = (request.data.get('message') or '').strip()
        target = (request.data.get('target') or 'all').strip()

        if not message:
            return Response({'detail': 'متن اعلان الزامی است'}, status=status.HTTP_400_BAD_REQUEST)
        if len(message) > 500:
            return Response({'detail': 'متن اعلان بیش از حد طولانی است'}, status=status.HTTP_400_BAD_REQUEST)

        from accounts.models import User
        if target == 'all':
            users = list(User.objects.all())
        else:
            users = list(User.objects.filter(username=target))
            if not users:
                return Response({'detail': 'کاربری با این نام کاربری یافت نشد'}, status=status.HTTP_404_NOT_FOUND)

        announcement = Announcement.objects.create(
            message=message, target=target, sent_by=request.user, recipient_count=len(users),
        )
        Notification.objects.bulk_create([
            Notification(user=u, message=message, notif_type=Notification.Type.GENERAL, announcement=announcement)
            for u in users
        ])
        return Response(AnnouncementSerializer(announcement).data, status=status.HTTP_201_CREATED)


class AnnouncementViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AnnouncementSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if not self.request.user.is_library_admin:
            return Announcement.objects.none()
        return Announcement.objects.all()

    def destroy(self, request, *args, **kwargs):
        if not request.user.is_library_admin:
            return Response({'detail': 'فقط مدیر کتابخانه اجازه دارد'}, status=status.HTTP_403_FORBIDDEN)
        instance = self.get_object()
        instance.delete() 
        return Response(status=status.HTTP_204_NO_CONTENT)
