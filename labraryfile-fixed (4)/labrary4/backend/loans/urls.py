from rest_framework.routers import DefaultRouter
from .views import LoanViewSet, ReservationViewSet

router = DefaultRouter()
router.register('reservations', ReservationViewSet, basename='reservation')
router.register('', LoanViewSet, basename='loan')

urlpatterns = router.urls
