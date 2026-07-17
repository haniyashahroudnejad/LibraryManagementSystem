from rest_framework import permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from books.models import Book
from books.serializers import BookSerializer
from .services import get_recommendations_for_user, get_similar_books, get_reading_profile


class RecommendedForYouView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        mode = request.query_params.get('mode', 'mixed')
        if mode not in ('mixed', 'genre_read', 'author_read', 'genre_rated'):
            mode = 'mixed'
        books = get_recommendations_for_user(request.user, mode=mode)
        return Response(BookSerializer(books, many=True, context={'request': request}).data)


class ReadingProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(get_reading_profile(request.user))


class SimilarBooksView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, book_id):
        try:
            book = Book.objects.get(id=book_id)
        except Book.DoesNotExist:
            return Response({'detail': 'کتاب یافت نشد'}, status=404)
        books = get_similar_books(book)
        return Response(BookSerializer(books, many=True, context={'request': request}).data)
