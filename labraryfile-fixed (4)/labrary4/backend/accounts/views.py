from django.contrib.auth.hashers import make_password
from django.core.mail import send_mail
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import action
from rest_framework_simplejwt.views import TokenObtainPairView
from .models import User, PasswordChangeCode, PasswordResetCode
from .serializers import (
    RegisterSerializer, UserSerializer, MyTokenObtainPairSerializer,
    RequestPasswordChangeCodeSerializer, VerifyPasswordChangeCodeSerializer,
    RequestPasswordResetSerializer, VerifyPasswordResetSerializer,
    UserAdminListSerializer, UserAdminDetailSerializer,
)


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]



class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer
    permission_classes = [permissions.AllowAny]


class ProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class RequestPasswordChangeCodeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = RequestPasswordChangeCodeSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        new_password = serializer.validated_data['new_password']
        user = request.user

        if not user.email:
            return Response(
                {'detail': 'برای تغییر رمز عبور، ابتدا باید ایمیل معتبری برای حساب خود ثبت کنید.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        PasswordChangeCode.objects.filter(user=user, used=False).update(used=True)

        code_obj = PasswordChangeCode.objects.create(
            user=user,
            code=PasswordChangeCode.generate_code(),
            new_password_hash=make_password(new_password),
        )

        send_mail(
            subject='کد تایید تغییر رمز عبور - دنیای کتاب',
            message=(
                f"سلام {user.first_name or user.username} عزیز،\n\n"
                f"کد تایید تغییر رمز عبور شما: {code_obj.code}\n"
                "این کد تا ۱۰ دقیقه دیگر معتبر است.\n\n"
                "اگر این درخواست را شما نداده‌اید، این ایمیل را نادیده بگیرید."
            ),
            from_email=None,
            recipient_list=[user.email],
            fail_silently=False,
        )

        return Response({'detail': 'کد تایید به ایمیل شما ارسال شد.'})


class VerifyPasswordChangeCodeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = VerifyPasswordChangeCodeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        code = serializer.validated_data['code']
        user = request.user

        try:
            code_obj = PasswordChangeCode.objects.filter(
                user=user, code=code, used=False
            ).latest('created_at')
        except PasswordChangeCode.DoesNotExist:
            return Response({'detail': 'کد وارد شده صحیح نیست.'}, status=status.HTTP_400_BAD_REQUEST)

        if code_obj.is_expired():
            return Response({'detail': 'کد وارد شده منقضی شده است. دوباره تلاش کنید.'}, status=status.HTTP_400_BAD_REQUEST)

        user.password = code_obj.new_password_hash
        user.save(update_fields=['password'])
        code_obj.used = True
        code_obj.save(update_fields=['used'])

        return Response({'detail': 'رمز عبور با موفقیت تغییر کرد.'})

class RequestPasswordResetView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RequestPasswordResetSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']

        try:
            user = User.objects.get(email__iexact=email)
        except User.DoesNotExist:
            return Response({'detail': 'کاربری با این ایمیل یافت نشد.'}, status=status.HTTP_404_NOT_FOUND)

        PasswordResetCode.objects.filter(user=user, used=False).update(used=True)
        code_obj = PasswordResetCode.objects.create(user=user, code=PasswordResetCode.generate_code())

        send_mail(
            subject='کد بازیابی رمز عبور - دنیای کتاب',
            message=(
                f"سلام {user.first_name or user.username} عزیز،\n\n"
                f"کد بازیابی رمز عبور شما: {code_obj.code}\n"
                "این کد تا ۱۰ دقیقه دیگر معتبر است.\n\n"
                "اگر این درخواست را شما نداده‌اید، این ایمیل را نادیده بگیرید."
            ),
            from_email=None,
            recipient_list=[user.email],
            fail_silently=False,
        )

        return Response({'detail': 'کد بازیابی رمز عبور به ایمیل شما ارسال شد.'})


class VerifyPasswordResetView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = VerifyPasswordResetSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        code = serializer.validated_data['code']
        new_password = serializer.validated_data['new_password']

        try:
            code_obj = PasswordResetCode.objects.filter(user=user, code=code, used=False).latest('created_at')
        except PasswordResetCode.DoesNotExist:
            return Response({'detail': 'کد وارد شده صحیح نیست.'}, status=status.HTTP_400_BAD_REQUEST)

        if code_obj.is_expired():
            return Response({'detail': 'کد وارد شده منقضی شده است. دوباره تلاش کنید.'}, status=status.HTTP_400_BAD_REQUEST)

        user.password = make_password(new_password)
        user.save(update_fields=['password'])
        code_obj.used = True
        code_obj.save(update_fields=['used'])

        return Response({'detail': 'رمز عبور با موفقیت تغییر کرد. اکنون می‌توانید با رمز جدید وارد شوید.'})


class IsLibraryAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_library_admin)


class UserAdminViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsLibraryAdmin]
    queryset = User.objects.all().order_by('-date_joined')

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return UserAdminDetailSerializer
        return UserAdminListSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        search = self.request.query_params.get('search')
        if search:
            from django.db.models import Q
            qs = qs.filter(
                Q(username__icontains=search) | Q(email__icontains=search) |
                Q(first_name__icontains=search) | Q(last_name__icontains=search)
            )
        return qs

    @action(detail=True, methods=['post'])
    def toggle_active(self, request, pk=None):
        user = self.get_object()
        if user.id == request.user.id:
            return Response({'detail': 'نمی‌توانید حساب کاربری خودتان را مسدود کنید'}, status=400)
        if user.is_library_admin and not request.user.is_superuser:
            return Response({'detail': 'اجازه مسدود کردن حساب مدیران را ندارید'}, status=403)
        user.is_active = not user.is_active
        user.save(update_fields=['is_active'])
        return Response(UserAdminListSerializer(user).data)
