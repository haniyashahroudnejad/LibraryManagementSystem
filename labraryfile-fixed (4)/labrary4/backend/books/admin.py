from django.contrib import admin
from .models import Book, Genre

admin.site.register(Genre)


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ['title', 'author', 'genre', 'published_year', 'total_copies', 'available_copies']
    list_filter = ['genre', 'published_year']
    search_fields = ['title', 'author']
