from rest_framework import serializers
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    book_title = serializers.CharField(source='loan.book.title', read_only=True)

    class Meta:
        model = Payment
        fields = ['id', 'user', 'username', 'loan', 'book_title', 'amount', 'transaction_id', 'status', 'created_at']
        read_only_fields = ['user', 'transaction_id', 'status', 'created_at']
