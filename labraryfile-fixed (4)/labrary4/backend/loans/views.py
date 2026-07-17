from django.utils import timezone
from datetime import timedelta
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Loan, Reservation, sync_user_fine_status
from .serializers import LoanSerializer, ReservationSerializer
from books.models import Book


class IsOwnerOrAdmin(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        return request.user.is_library_admin or obj.user_id == request.user.id


class LoanViewSet(viewsets.ModelViewSet):
    serializer_class = LoanSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]

    def get_queryset(self):
        qs = Loan.objects.select_related('book', 'user').all()
        if self.request.user.is_library_admin:
            return qs
        return qs.filter(user=self.request.user)

    def list(self, request, *args, **kwargs):

        try:
            from .services import send_due_reminders
            send_due_reminders()
        except Exception:
            pass
        return super().list(request, *args, **kwargs)

    def perform_create(self, serializer):
        from dashboard.models import LibrarySettings
        lib_settings = LibrarySettings.get_solo()

        book = serializer.validated_data['book']
        if book.available_copies < 1:
            raise ValueError('نسخه‌ای از این کتاب موجود نیست')

        target_user = self.request.user

        if not self.request.user.is_library_admin:

            if sync_user_fine_status(target_user):
                raise ValueError('شما جریمه پرداخت‌نشده دارید و تا پرداخت آن نمی‌توانید کتاب جدید امانت بگیرید.')

        if self.request.user.is_library_admin:
            user_id = self.request.data.get('user')
            if user_id:
                from accounts.models import User
                try:
                    target_user = User.objects.get(id=user_id)
                except User.DoesNotExist:
                    raise ValueError('کاربر موردنظر یافت نشد')
            if target_user.loans.filter(book=book, status=Loan.Status.ACTIVE).exists():
                raise ValueError('این کاربر همین کتاب را در حال حاضر امانت دارد')
        else:
            if target_user.loans.filter(book=book, status=Loan.Status.ACTIVE).exists():
                raise ValueError('شما همین کتاب را در حال حاضر امانت دارید')
            active_count = target_user.loans.filter(status=Loan.Status.ACTIVE).count()
            if active_count >= lib_settings.max_active_loans_per_user:
                raise ValueError(
                    f'شما به سقف مجاز امانت هم‌زمان ({lib_settings.max_active_loans_per_user} کتاب) رسیده‌اید.'
                )

        loan_minutes = self.request.data.get('loan_minutes') or self.request.data.get('loan_days')
        is_days = 'loan_minutes' not in self.request.data and 'loan_days' in self.request.data
        try:
            minutes = int(loan_minutes) * (24 * 60 if is_days else 1) if loan_minutes else lib_settings.default_loan_minutes
            if minutes < 1:
                minutes = lib_settings.default_loan_minutes
        except (TypeError, ValueError):
            minutes = lib_settings.default_loan_minutes

        due = timezone.now() + timedelta(minutes=minutes)
        serializer.save(user=target_user, due_date=due, fine_per_day=lib_settings.fine_per_day)
        book.available_copies -= 1
        book.save()

    def create(self, request, *args, **kwargs):
        try:
            return super().create(request, *args, **kwargs)
        except ValueError as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['patch'])
    def extend(self, request, pk=None):
        loan = self.get_object()
        if not request.user.is_library_admin:
            return Response({'detail': 'فقط مدیر کتابخانه اجازه دارد'}, status=403)
        new_due = request.data.get('due_date')
        loan_days = request.data.get('loan_days')
        if new_due:
            from django.utils.dateparse import parse_datetime
            parsed = parse_datetime(new_due)
            if not parsed:
                return Response({'detail': 'تاریخ نامعتبر است'}, status=400)
            loan.due_date = parsed
        elif loan_days:
            try:
                loan.due_date = loan.borrow_date + timedelta(days=int(loan_days))
            except ValueError:
                return Response({'detail': 'مدت زمان نامعتبر است'}, status=400)
        else:
            return Response({'detail': 'تاریخ یا مدت زمان جدید را مشخص کنید'}, status=400)
        loan.save()
        return Response(LoanSerializer(loan).data)

    @action(detail=True, methods=['post'])
    def return_book(self, request, pk=None):
        if not request.user.is_library_admin:
            return Response({'detail': 'فقط مدیر کتابخانه می‌تواند بازگرداندن کتاب را ثبت کند'}, status=403)
        loan = self.get_object()
        if loan.status == Loan.Status.RETURNED:
            return Response({'detail': 'این کتاب قبلا بازگردانده شده است'}, status=400)
        loan.return_date = timezone.now()

        if not loan.fine_paid:
            loan.fine_amount = loan.calculate_fine()
        loan.status = Loan.Status.RETURNED
        loan.save()

        loan.book.available_copies += 1
        loan.book.save()

        sync_user_fine_status(loan.user)


        next_reservation = loan.book.reservations.filter(status=Reservation.Status.PENDING).first()
        if next_reservation and loan.book.available_copies > 0:
            from dashboard.models import LibrarySettings
            lib_settings = LibrarySettings.get_solo()
            due = timezone.now() + timedelta(minutes=lib_settings.default_loan_minutes)

            new_loan = Loan.objects.create(
                user=next_reservation.user,
                book=loan.book,
                due_date=due,
                fine_per_day=lib_settings.fine_per_day,
            )
            loan.book.available_copies -= 1
            loan.book.save()

            next_reservation.status = Reservation.Status.FULFILLED
            next_reservation.save()

            from notifications.models import Notification
            Notification.objects.create(
                user=next_reservation.user,
                message=f"کتاب «{loan.book.title}» که رزرو کرده بودید اکنون به شما تحویل داده شد. آن را در بخش «امانت‌های من» ببینید.",
                notif_type=Notification.Type.RESERVATION,
            )
            if next_reservation.user.email:
                from django.core.mail import send_mail
                send_mail(
                    subject='کتاب رزرو شده شما تحویل داده شد',
                    message=f"کتاب «{loan.book.title}» که رزرو کرده بودید اکنون به امانت شما درآمد. مهلت بازگرداندن: {due}.",
                    from_email=None,
                    recipient_list=[next_reservation.user.email],
                    fail_silently=True,
                )

        return Response(LoanSerializer(loan).data)

    @action(detail=True, methods=['post'])
    def set_fine(self, request, pk=None):
        if not request.user.is_library_admin:
            return Response({'detail': 'فقط مدیر کتابخانه اجازه دارد'}, status=403)
        loan = self.get_object()
        amount = request.data.get('fine_amount')
        if amount is None:
            return Response({'detail': 'مبلغ جریمه الزامی است'}, status=400)
        try:
            amount = int(amount)
            if amount < 0:
                raise ValueError
        except (TypeError, ValueError):
            return Response({'detail': 'مبلغ جریمه نامعتبر است'}, status=400)

        loan.fine_amount = amount
        loan.fine_paid = amount == 0
        loan.save()

        sync_user_fine_status(loan.user)

        return Response(LoanSerializer(loan).data)

    @action(detail=True, methods=['post'])
    def mark_fine_paid(self, request, pk=None):
        if not request.user.is_library_admin:
            return Response({'detail': 'فقط مدیر کتابخانه اجازه دارد'}, status=403)
        loan = self.get_object()

        if loan.fine_amount <= 0:
            return Response({'detail': 'این امانت جریمه‌ای ندارد'}, status=400)
        if loan.fine_paid:
            return Response({'detail': 'جریمه این امانت قبلا پرداخت شده است'}, status=400)

        from payments.models import Payment
        payment = Payment.objects.create(
            user=loan.user,
            loan=loan,
            amount=loan.fine_amount,
            status=Payment.Status.SUCCESS,
        )

        loan.fine_paid = True
        loan.save()

        sync_user_fine_status(loan.user)

        from payments.serializers import PaymentSerializer
        return Response({
            'loan': LoanSerializer(loan).data,
            'payment': PaymentSerializer(payment).data,
        })


class ReservationViewSet(viewsets.ModelViewSet):
    serializer_class = ReservationSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]

    def get_queryset(self):
        qs = Reservation.objects.select_related('book', 'user').all()
        if self.request.user.is_library_admin:
            return qs
        return qs.filter(user=self.request.user)

    def perform_create(self, serializer):
        from dashboard.models import LibrarySettings
        lib_settings = LibrarySettings.get_solo()

        book = serializer.validated_data['book']
        if self.request.user.reservations.filter(book=book, status=Reservation.Status.PENDING).exists():
            raise ValueError('شما قبلا این کتاب را رزرو کرده‌اید')
        if self.request.user.loans.filter(book=book, status=Loan.Status.ACTIVE).exists():
            raise ValueError('شما همین کتاب را در حال حاضر امانت دارید و نیازی به رزرو نیست')

        active_reservations = self.request.user.reservations.filter(status=Reservation.Status.PENDING).count()
        if active_reservations >= lib_settings.max_reservations_per_user:
            raise ValueError(
                f'شما به سقف مجاز رزرو هم‌زمان ({lib_settings.max_reservations_per_user} کتاب) رسیده‌اید.'
            )

        reservation = serializer.save(user=self.request.user)

        from notifications.models import Notification
        Notification.objects.create(
            user=self.request.user,
            message=f"رزرو شما برای کتاب «{book.title}» ثبت شد. به‌محض موجود شدن مطلع خواهید شد.",
            notif_type=Notification.Type.RESERVATION,
        )

    def create(self, request, *args, **kwargs):
        try:
            return super().create(request, *args, **kwargs)
        except ValueError as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        reservation = self.get_object()
        reservation.status = Reservation.Status.CANCELLED
        reservation.save()
        return Response(ReservationSerializer(reservation).data)

    @action(detail=True, methods=['post'])
    def deliver(self, request, pk=None):
        if not request.user.is_library_admin:
            return Response({'detail': 'فقط مدیر کتابخانه اجازه دارد'}, status=403)
        reservation = self.get_object()
        if reservation.status != Reservation.Status.PENDING and reservation.status != Reservation.Status.FULFILLED:
            return Response({'detail': 'این رزرو قابل تحویل نیست'}, status=400)

        book = reservation.book
        if book.available_copies < 1:
            return Response({'detail': 'نسخه‌ای از این کتاب موجود نیست'}, status=400)

        from dashboard.models import LibrarySettings
        from datetime import timedelta
        lib_settings = LibrarySettings.get_solo()
        due = timezone.now() + timedelta(minutes=lib_settings.default_loan_minutes)

        loan = Loan.objects.create(
            user=reservation.user,
            book=book,
            due_date=due,
            fine_per_day=lib_settings.fine_per_day,
        )
        book.available_copies -= 1
        book.save()

        reservation.status = Reservation.Status.FULFILLED
        reservation.save()

        return Response({
            'reservation': ReservationSerializer(reservation).data,
            'loan': LoanSerializer(loan).data,
        })
