from rest_framework.routers import DefaultRouter
from .views import NotificationViewSet, AnnouncementViewSet

router = DefaultRouter()
router.register('announcements', AnnouncementViewSet, basename='announcement')
router.register('', NotificationViewSet, basename='notification')

urlpatterns = router.urls
