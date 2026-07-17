from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User
from django.core.mail import send_mail
from django.conf import settings


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name',
                  'role', 'phone_number', 'is_fined', 'is_active', 'date_joined',
                  'notify_new_reservations', 'notify_overdue_summary', 'notify_low_stock']
        read_only_fields = ['role', 'is_fined', 'date_joined']


class UserAdminListSerializer(serializers.ModelSerializer):
    active_loans_count = serializers.SerializerMethodField()
    unpaid_fine_total = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role',
                  'phone_number', 'is_fined', 'is_active', 'date_joined',
                  'active_loans_count', 'unpaid_fine_total']

    def get_active_loans_count(self, obj):
        return obj.loans.filter(status__in=['active', 'overdue']).count()

    def get_unpaid_fine_total(self, obj):
        from django.db.models import Sum
        return obj.loans.filter(fine_amount__gt=0, fine_paid=False).aggregate(
            total=Sum('fine_amount'))['total'] or 0


class UserAdminDetailSerializer(serializers.ModelSerializer):
    loan_history = serializers.SerializerMethodField()
    favorite_books = serializers.SerializerMethodField()
    unpaid_fine_total = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role',
                  'phone_number', 'is_fined', 'is_active', 'date_joined',
                  'loan_history', 'favorite_books', 'unpaid_fine_total']

    def get_loan_history(self, obj):
        from loans.serializers import LoanSerializer
        return LoanSerializer(obj.loans.select_related('book').order_by('-borrow_date')[:100], many=True).data

    def get_favorite_books(self, obj):
        from books.serializers import BookSerializer
        return BookSerializer(
            [f.book for f in obj.favorites.select_related('book').order_by('-id')],
            many=True, context={'request': self.context.get('request')}
        ).data

    def get_unpaid_fine_total(self, obj):
        from django.db.models import Sum
        return obj.loans.filter(fine_amount__gt=0, fine_paid=False).aggregate(
            total=Sum('fine_amount'))['total'] or 0

    def validate_username(self, value):
        value = (value or '').strip()
        if not value:
            raise serializers.ValidationError('نام کاربری الزامی است.')
        qs = User.objects.filter(username__iexact=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError('این نام کاربری قبلا استفاده شده است. لطفا نام کاربری دیگری انتخاب کنید.')
        return value

    def validate_email(self, value):
        value = (value or '').strip().lower()
        qs = User.objects.filter(email__iexact=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if value and qs.exists():
            raise serializers.ValidationError('این ایمیل قبلا برای یک حساب کاربری دیگر ثبت شده است.')
        return value


class RequestPasswordChangeCodeSerializer(serializers.Serializer):
    new_password = serializers.CharField(write_only=True)

    def validate_new_password(self, value):
        user = self.context['request'].user
        try:
            validate_password(value, user=user)
        except DjangoValidationError as e:
            raise serializers.ValidationError(list(e.messages))
        return value

class RequestPasswordResetSerializer(serializers.Serializer):
    email = serializers.EmailField()


class VerifyPasswordResetSerializer(serializers.Serializer):
    email = serializers.EmailField()
    code = serializers.CharField(max_length=6, min_length=6)
    new_password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        try:
            user = User.objects.get(email__iexact=attrs['email'])
        except User.DoesNotExist:
            raise serializers.ValidationError({'email': 'کاربری با این ایمیل یافت نشد.'})
        try:
            validate_password(attrs['new_password'], user=user)
        except DjangoValidationError as e:
            raise serializers.ValidationError({'new_password': list(e.messages)})
        attrs['user'] = user
        return attrs
    
class VerifyPasswordChangeCodeSerializer(serializers.Serializer):
    code = serializers.CharField(max_length=6, min_length=6)


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 'phone_number']

    def validate_username(self, value):
        value = (value or '').strip()
        if not value:
            raise serializers.ValidationError('نام کاربری الزامی است.')
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError('این نام کاربری قبلا استفاده شده است. لطفا نام کاربری دیگری انتخاب کنید.')
        return value

    def validate_email(self, value):
        value = value.strip().lower()
        if not value:
            raise serializers.ValidationError('ایمیل الزامی است تا بتوانیم یادآوری بازگرداندن کتاب را برای شما ارسال کنیم.')
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('این ایمیل قبلا برای یک حساب کاربری دیگر ثبت شده است. اگر این ایمیل متعلق به شماست وارد شوید یا از «فراموشی رمز» استفاده کنید.')
        return value

    def validate(self, attrs):
        temp_user = User(
            username=attrs.get('username', ''),
            email=attrs.get('email', ''),
            first_name=attrs.get('first_name', ''),
            last_name=attrs.get('last_name', ''),
        )
        try:
            validate_password(attrs.get('password', ''), user=temp_user)
        except DjangoValidationError as e:
            raise serializers.ValidationError({'password': list(e.messages)})
        return attrs

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone_number=validated_data.get('phone_number', ''),
            role=User.Role.MEMBER,
        )

        send_mail(
            subject='به دنیای کتاب خوش آمدید ',
                    message=f'''
            سلام {user.first_name or user.username} عزیز 🌟

            به دنیای کتاب خوش آمدید 📚

            ثبت‌نام شما با موفقیت انجام شد.

            از این به بعد می‌توانید به دنیایی از کتاب‌ها دسترسی داشته باشید و کتاب‌های مورد علاقه‌تان را پیدا کنید.

            از همراهی شما خوشحالیم 

            با احترام
            تیم دنیای کتاب
            ''',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )

        return user


class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user).data
        return data
