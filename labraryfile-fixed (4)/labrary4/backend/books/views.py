from rest_framework import viewsets, permissions, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Avg, Count
from .models import Book, Genre, Favorite
from .serializers import BookSerializer, GenreSerializer, FavoriteSerializer
from .filters import BookFilter
from .permissions import IsLibraryAdminOrReadOnly


class GenreViewSet(viewsets.ModelViewSet):
    queryset = Genre.objects.all().order_by('name')
    serializer_class = GenreSerializer
    permission_classes = [IsLibraryAdminOrReadOnly]


class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.select_related('genre').all()
    serializer_class = BookSerializer
    permission_classes = [IsLibraryAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = BookFilter
    search_fields = ['title', 'author', 'description']
    ordering_fields = ['published_year', 'created_at', 'title']

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        user = self.request.user
        if user and user.is_authenticated:
            ctx['favorite_ids'] = set(
                Favorite.objects.filter(user=user).values_list('book_id', flat=True)
            )
        return ctx

    def perform_create(self, serializer):
        book = serializer.save()
        book.available_copies = book.total_copies
        book.save()

    def perform_update(self, serializer):
        old_total = serializer.instance.total_copies
        book = serializer.save()
        if book.total_copies != old_total:
            diff = book.total_copies - old_total
            book.available_copies = max(0, min(book.total_copies, book.available_copies + diff))
            book.save()

    def destroy(self, request, *args, **kwargs):
        if not (request.user and request.user.is_authenticated and request.user.is_library_admin):
            return Response({'detail': 'فقط مدیر کتابخانه می‌تواند کتاب را حذف کند.'}, status=status.HTTP_403_FORBIDDEN)
        instance = self.get_object()
        try:
            instance.delete()
        except Exception as e:
            return Response({'detail': f'حذف کتاب با خطا مواجه شد: {e}'}, status=status.HTTP_400_BAD_REQUEST)
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=['get'], permission_classes=[permissions.AllowAny])
    def popular(self, request):
        qs = (
            Book.objects.select_related('genre')
            .annotate(avg_rating=Avg('reviews__rating'), reviews_total=Count('reviews'))
            .filter(reviews_total__gt=0, avg_rating__gt=0)
            .order_by('-avg_rating', '-reviews_total')[:8]
        )
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def toggle_favorite(self, request, pk=None):
        book = self.get_object()
        favorite = Favorite.objects.filter(user=request.user, book=book).first()
        if favorite:
            favorite.delete()
            is_favorite = False
        else:
            Favorite.objects.create(user=request.user, book=book)
            is_favorite = True
        return Response({'is_favorite': is_favorite})


class FavoriteViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = FavoriteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Favorite.objects.filter(user=self.request.user).select_related('book', 'book__genre')