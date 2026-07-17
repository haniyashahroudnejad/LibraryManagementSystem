from django.core.mail import send_mail
from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import Payment
from .serializers import PaymentSerializer
from loans.models import Loan, sync_user_fine_status


def _send_payment_email(payment):
    user = payment.user
    if not user.email:
        return
    send_mail(
        subject='رسید پرداخت جریمه کتابخانه آنلاین',
        message=(
            f"سلام {user.first_name or user.username} عزیز،\n\n"
            f"پرداخت جریمه شما برای کتاب «{payment.loan.book.title}» با موفقیت انجام شد.\n"
            f"مبلغ پرداختی: {payment.amount:,} تومان\n"
            f"کد پیگیری: {payment.transaction_id}\n\n"
            "با تشکر از همراهی شما."
        ),
        from_email=None,
        recipient_list=[user.email],
        fail_silently=True,
    )


class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = Payment.objects.select_related('loan', 'user').all()
        if self.request.user.is_library_admin:
            return qs
        return qs.filter(user=self.request.user)

    @action(detail=False, methods=['post'])
    def initiate(self, request):

        loan_id = request.data.get('loan')
        card_number = (request.data.get('card_number') or '').replace(' ', '')
        if not (card_number.isdigit() and len(card_number) == 16):
            return Response({'detail': 'شماره کارت باید ۱۶ رقم و فقط عدد باشد'}, status=400)

        try:
            loan = Loan.objects.get(id=loan_id, user=request.user)
        except Loan.DoesNotExist:
            return Response({'detail': 'امانت موردنظر یافت نشد'}, status=404)

        if loan.status == Loan.Status.ACTIVE and not loan.fine_paid:
            live_fine = loan.calculate_fine()
            if live_fine > loan.fine_amount:
                loan.fine_amount = live_fine
                loan.save()
                loan.user.is_fined = True
                loan.user.save()

        if loan.fine_amount <= 0 or loan.fine_paid:
            return Response({'detail': 'جریمه‌ای برای پرداخت وجود ندارد'}, status=400)

        payment = Payment.objects.create(
            user=request.user,
            loan=loan,
            amount=loan.fine_amount,
            status=Payment.Status.PENDING,
        )
        return Response(PaymentSerializer(payment).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'])
    def confirm(self, request):

        transaction_id = request.data.get('transaction_id')
        try:
            payment = Payment.objects.get(transaction_id=transaction_id, user=request.user)
        except Payment.DoesNotExist:
            return Response({'detail': 'تراکنش یافت نشد'}, status=404)

        if payment.status == Payment.Status.SUCCESS:
            return Response(PaymentSerializer(payment).data)

        payment.status = Payment.Status.SUCCESS
        payment.save()

        loan = payment.loan
        loan.fine_paid = True
        loan.save()

        sync_user_fine_status(request.user)

        _send_payment_email(payment)

        return Response(PaymentSerializer(payment).data)

    @action(detail=False, methods=['post'])
    def pay_fine(self, request):

        loan_id = request.data.get('loan')
        try:
            loan = Loan.objects.get(id=loan_id, user=request.user)
        except Loan.DoesNotExist:
            return Response({'detail': 'امانت موردنظر یافت نشد'}, status=404)

        if loan.status == Loan.Status.ACTIVE and not loan.fine_paid:
            live_fine = loan.calculate_fine()
            if live_fine > loan.fine_amount:
                loan.fine_amount = live_fine
                loan.save()

        if loan.fine_amount <= 0 or loan.fine_paid:
            return Response({'detail': 'جریمه‌ای برای پرداخت وجود ندارد'}, status=400)

        payment = Payment.objects.create(
            user=request.user,
            loan=loan,
            amount=loan.fine_amount,
            status=Payment.Status.SUCCESS,
        )
        loan.fine_paid = True
        loan.save()

        sync_user_fine_status(request.user)

        return Response(PaymentSerializer(payment).data, status=status.HTTP_201_CREATED)
