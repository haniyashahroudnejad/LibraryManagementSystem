from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView, MyTokenObtainPairView, ProfileView,
    RequestPasswordChangeCodeView, VerifyPasswordChangeCodeView,
    RequestPasswordResetView, VerifyPasswordResetView,
    UserAdminViewSet,
)

router = DefaultRouter()
router.register('admin/users', UserAdminViewSet, basename='admin-user')

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', MyTokenObtainPairView.as_view(), name='login'),
    path('login/refresh/', TokenRefreshView.as_view(), name='login_refresh'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('password/change/request-code/', RequestPasswordChangeCodeView.as_view(), name='password_change_request_code'),
    path('password/change/verify/', VerifyPasswordChangeCodeView.as_view(), name='password_change_verify'),
    path('password/reset/request-code/', RequestPasswordResetView.as_view(), name='password_reset_request_code'),
    path('password/reset/verify/', VerifyPasswordResetView.as_view(), name='password_reset_verify'),
    path('', include(router.urls)),
]