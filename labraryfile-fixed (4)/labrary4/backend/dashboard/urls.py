from django.urls import path
from .views import AdminDashboardView, LibrarySettingsView, AdminReportsView, SendDueRemindersView

urlpatterns = [
    path('admin-stats/', AdminDashboardView.as_view(), name='admin-dashboard'),
    path('admin-reports/', AdminReportsView.as_view(), name='admin-reports'),
    path('library-settings/', LibrarySettingsView.as_view(), name='library-settings'),
    path('send-due-reminders/', SendDueRemindersView.as_view(), name='send-due-reminders'),
]
