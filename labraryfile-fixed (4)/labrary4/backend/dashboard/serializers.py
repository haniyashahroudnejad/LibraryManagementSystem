from rest_framework import serializers
from .models import LibrarySettings


class LibrarySettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = LibrarySettings
        fields = [
            'default_loan_minutes', 'fine_per_day',
            'max_active_loans_per_user', 'max_reservations_per_user',
            'updated_at',
        ]
        read_only_fields = ['updated_at']

    def validate_default_loan_minutes(self, value):
        if value < 1:
            raise serializers.ValidationError('مدت زمان امانت باید حداقل ۱ دقیقه باشد.')
        if value > 180 * 24 * 60:
            raise serializers.ValidationError('مدت زمان امانت بیش از حد طولانی است.')
        return value

    def validate_fine_per_day(self, value):
        if value < 0:
            raise serializers.ValidationError('جریمه روزانه نمی‌تواند منفی باشد.')
        return value

    def validate_max_active_loans_per_user(self, value):
        if value < 1:
            raise serializers.ValidationError('حداقل باید امانت‌گیری یک کتاب مجاز باشد.')
        return value

    def validate_max_reservations_per_user(self, value):
        if value < 0:
            raise serializers.ValidationError('مقدار نامعتبر است.')
        return value
