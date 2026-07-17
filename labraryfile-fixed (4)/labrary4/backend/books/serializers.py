from rest_framework import serializers
from .models import Book, Genre, Favorite


class GenreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Genre
        fields = ['id', 'name']

    def validate_name(self, value):
        value = (value or '').strip()
        if len(value) < 2:
            raise serializers.ValidationError('نام ژانر باید حداقل ۲ کاراکتر باشد.')
        if len(value) > 100:
            raise serializers.ValidationError('نام ژانر بیش از حد طولانی است.')
        qs = Genre.objects.filter(name__iexact=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('ژانری با این نام از قبل وجود دارد.')
        return value


class BookSerializer(serializers.ModelSerializer):
    genre_name = serializers.CharField(source='genre.name', read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    is_available = serializers.BooleanField(read_only=True)
    reviews_count = serializers.IntegerField(source='reviews.count', read_only=True)
    is_favorite = serializers.SerializerMethodField()

    class Meta:
        model = Book
        fields = ['id', 'title', 'author', 'genre', 'genre_name', 'description',
                  'published_year', 'cover_image', 'total_copies', 'available_copies',
                  'average_rating', 'is_available', 'reviews_count', 'is_favorite', 'created_at']
        read_only_fields = ['available_copies']

    def get_is_favorite(self, obj):
        request = self.context.get('request')
        if not request or not request.user or not request.user.is_authenticated:
            return False
        favorite_ids = self.context.get('favorite_ids')
        if favorite_ids is not None:
            return obj.id in favorite_ids
        return obj.favorited_by.filter(user=request.user).exists()

    def validate_title(self, value):
        value = (value or '').strip()
        if not value:
            raise serializers.ValidationError('عنوان کتاب الزامی است.')
        return value

    def validate_author(self, value):
        value = (value or '').strip()
        if not value:
            raise serializers.ValidationError('نام نویسنده الزامی است.')
        return value

    def validate_total_copies(self, value):
        if value < 1:
            raise serializers.ValidationError('تعداد نسخه باید حداقل ۱ باشد.')
        return value


class FavoriteSerializer(serializers.ModelSerializer):
    book_detail = BookSerializer(source='book', read_only=True)

    class Meta:
        model = Favorite
        fields = ['id', 'book', 'book_detail', 'created_at']
        read_only_fields = ['created_at']
