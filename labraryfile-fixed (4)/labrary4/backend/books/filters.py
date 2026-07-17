import django_filters
from django.db.models import Q
from .models import Book


class BookFilter(django_filters.FilterSet):
    title = django_filters.CharFilter(field_name='title', lookup_expr='icontains')
    author = django_filters.CharFilter(field_name='author', lookup_expr='icontains')
    genre = django_filters.NumberFilter(field_name='genre__id')
    genre_name = django_filters.CharFilter(field_name='genre__name', lookup_expr='iexact')
    published_year = django_filters.NumberFilter(field_name='published_year')
    year_from = django_filters.NumberFilter(field_name='published_year', lookup_expr='gte')
    year_to = django_filters.NumberFilter(field_name='published_year', lookup_expr='lte')
    available_only = django_filters.BooleanFilter(method='filter_available')

    class Meta:
        model = Book
        fields = ['title', 'author', 'genre', 'genre_name', 'published_year']

    def filter_available(self, queryset, name, value):
        if value:
            return queryset.filter(available_copies__gt=0)
        return queryset
