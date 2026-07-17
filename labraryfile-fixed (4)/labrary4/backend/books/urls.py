from rest_framework.routers import DefaultRouter
from .views import BookViewSet, GenreViewSet, FavoriteViewSet

router = DefaultRouter()
router.register('genres', GenreViewSet, basename='genre')
router.register('favorites', FavoriteViewSet, basename='favorite')
router.register('', BookViewSet, basename='book')

urlpatterns = router.urls
