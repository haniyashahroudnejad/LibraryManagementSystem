from django.urls import path
from .views import RecommendedForYouView, SimilarBooksView, ReadingProfileView

urlpatterns = [
    path('for-you/', RecommendedForYouView.as_view(), name='recommended-for-you'),
    path('profile/', ReadingProfileView.as_view(), name='reading-profile'),
    path('similar/<int:book_id>/', SimilarBooksView.as_view(), name='similar-books'),
]
