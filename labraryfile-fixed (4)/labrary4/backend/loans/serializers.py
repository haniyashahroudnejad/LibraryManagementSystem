from rest_framework import serializers
from .models import Loan, Reservation
from books.serializers import BookSerializer


class LoanSerializer(serializers.ModelSerializer):
    book_detail = BookSerializer(source='book', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    is_overdue = serializers.SerializerMethodField()
    effective_fine_amount = serializers.SerializerMethodField()
    remaining_minutes = serializers.SerializerMethodField()

    class Meta:
        model = Loan
        fields = ['id', 'user', 'username', 'book', 'book_detail', 'borrow_date', 'due_date',
                  'return_date', 'status', 'fine_amount', 'effective_fine_amount', 'fine_paid', 'is_overdue',
                  'remaining_minutes']
        read_only_fields = ['user', 'borrow_date', 'due_date', 'status', 'fine_amount', 'fine_paid']

    def get_is_overdue(self, obj):
        from django.utils import timezone
        return obj.status == Loan.Status.ACTIVE and timezone.now() > obj.due_date

    def get_remaining_minutes(self, obj):

        from django.utils import timezone
        import math
        reference_date = obj.return_date or timezone.now()
        diff_seconds = (obj.due_date - reference_date).total_seconds()
        return math.floor(diff_seconds / 60) if diff_seconds >= 0 else math.ceil(diff_seconds / 60)

    def get_effective_fine_amount(self, obj):
        if obj.status == Loan.Status.ACTIVE and not obj.fine_paid:
            return max(obj.calculate_fine(), obj.fine_amount)
        return obj.fine_amount


class ReservationSerializer(serializers.ModelSerializer):
    book_detail = BookSerializer(source='book', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Reservation
        fields = ['id', 'user', 'username', 'book', 'book_detail', 'reserved_at', 'status']
        read_only_fields = ['user', 'reserved_at', 'status']
