from datetime import timedelta
from django.utils import timezone
from django.db.models import Count, Avg, Q, Sum
from django.db.models.functions import TruncDate
from rest_framework import permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from books.models import Book, Genre
from loans.models import Loan, Reservation
from accounts.models import User
from .models import LibrarySettings
from .serializers import LibrarySettingsSerializer


class IsLibraryAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_library_admin)


class LibrarySettingsView(APIView):

    permission_classes = [IsLibraryAdmin]

    def get(self, request):
        settings_obj = LibrarySettings.get_solo()
        return Response(LibrarySettingsSerializer(settings_obj).data)

    def patch(self, request):
        settings_obj = LibrarySettings.get_solo()
        serializer = LibrarySettingsSerializer(settings_obj, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class SendDueRemindersView(APIView):

    permission_classes = [IsLibraryAdmin]

    def post(self, request):
        from loans.services import send_due_reminders
        sent = send_due_reminders()
        return Response({'sent': sent})


class AdminDashboardView(APIView):
    permission_classes = [IsLibraryAdmin]

    def get(self, request):
        now = timezone.now()

        total_books = Book.objects.count()
        total_users = User.objects.count()
        total_copies = sum(Book.objects.values_list('total_copies', flat=True))
        borrowed_now = Loan.objects.filter(status=Loan.Status.ACTIVE).count()
        overdue_loans = Loan.objects.filter(status=Loan.Status.ACTIVE, due_date__lt=now)
        overdue_count = overdue_loans.count()
        fined_users_qs = User.objects.filter(is_fined=True)
        fined_users = fined_users_qs.count()
        pending_reservations = Reservation.objects.filter(status=Reservation.Status.PENDING).count()
        returned_this_month = Loan.objects.filter(
            status=Loan.Status.RETURNED, return_date__gte=now.replace(day=1)
        ).count()

        popular_books = (Book.objects.annotate(loan_count=Count('loans'))
                          .order_by('-loan_count')[:5]
                          .values('id', 'title', 'author', 'loan_count'))

        top_members = (User.objects.annotate(loan_count=Count('loans'))
                        .filter(loan_count__gt=0)
                        .order_by('-loan_count')[:5]
                        .values('id', 'username', 'loan_count'))

        popular_genres = list(
            Genre.objects.annotate(loan_count=Count('books__loans'))
            .filter(loan_count__gt=0)
            .order_by('-loan_count')[:6]
            .values('id', 'name', 'loan_count')
        )

        since = (now - timedelta(days=6)).date()
        daily_counts = {
            row['day']: row['count']
            for row in (Loan.objects.filter(borrow_date__date__gte=since)
                        .annotate(day=TruncDate('borrow_date'))
                        .values('day').annotate(count=Count('id')).order_by('day'))
        }
        weekday_names = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه']
        weekly_loans = []
        for i in range(6, -1, -1):
            day = (now - timedelta(days=i)).date()
            weekly_loans.append({
                'date': day.isoformat(),
                'label': weekday_names[day.weekday()],
                'count': daily_counts.get(day, 0),
            })

        activity = []
        for l in Loan.objects.select_related('user', 'book').order_by('-borrow_date')[:8]:
            activity.append({
                'type': 'borrow', 'timestamp': l.borrow_date,
                'text': f"«{l.user.username}» کتاب «{l.book.title}» را امانت گرفت.",
            })
        for l in Loan.objects.filter(status=Loan.Status.RETURNED).select_related('user', 'book').order_by('-return_date')[:8]:
            activity.append({
                'type': 'return', 'timestamp': l.return_date,
                'text': f"«{l.user.username}» کتاب «{l.book.title}» را بازگرداند.",
            })
        for r in Reservation.objects.select_related('user', 'book').order_by('-reserved_at')[:5]:
            activity.append({
                'type': 'reservation', 'timestamp': r.reserved_at,
                'text': f"«{r.user.username}» کتاب «{r.book.title}» را رزرو کرد.",
            })
        for u in User.objects.order_by('-date_joined')[:5]:
            activity.append({
                'type': 'user', 'timestamp': u.date_joined,
                'text': f"«{u.username}» به کتابخانه پیوست.",
            })
        activity = [a for a in activity if a['timestamp'] is not None]
        activity.sort(key=lambda a: a['timestamp'], reverse=True)
        recent_activity = activity[:12]

        per_book_inventory = [
            {
                'id': b['id'],
                'title': b['title'],
                'author': b['author'],
                'total_copies': b['total_copies'],
                'available_copies': b['available_copies'],
                'borrowed_copies': b['total_copies'] - b['available_copies'],
            }
            for b in Book.objects.values('id', 'title', 'author', 'total_copies', 'available_copies')
        ]

        overdue_list = []
        for l in overdue_loans.select_related('user', 'book'):
            minutes_late = int((now - l.due_date).total_seconds() // 60)
            overdue_list.append({
                'loan_id': l.id,
                'user': l.user.username,
                'book': l.book.title,
                'due_date': l.due_date,
                'days_late': minutes_late // (24 * 60),
                'minutes_late': minutes_late,
                'fine_amount': l.calculate_fine(),
            })

        fined_users_list = []
        for u in fined_users_qs:
            unpaid_loans = Loan.objects.filter(user=u, fine_amount__gt=0, fine_paid=False)
            total_due = unpaid_loans.aggregate(total=Sum('fine_amount'))['total'] or 0
            fined_users_list.append({
                'user_id': u.id,
                'user': u.username,
                'total_fine': total_due,
                'unpaid_loans': unpaid_loans.count(),
            })
        fined_users_list.sort(key=lambda x: x['total_fine'], reverse=True)

        pending_reservations_list = [
            {
                'reservation_id': r.id,
                'user': r.user.username,
                'book': r.book.title,
                'reserved_at': r.reserved_at,
            }
            for r in Reservation.objects.filter(status=Reservation.Status.PENDING)
            .select_related('user', 'book')[:20]
        ]

        return Response({
            'total_books': total_books,
            'total_users': total_users,
            'total_copies': total_copies,
            'borrowed_now': borrowed_now,
            'overdue_count': overdue_count,
            'fined_users': fined_users,
            'pending_reservations': pending_reservations,
            'returned_this_month': returned_this_month,
            'popular_books': list(popular_books),
            'popular_genres': popular_genres,
            'weekly_loans': weekly_loans,
            'recent_activity': recent_activity,
            'top_members': list(top_members),
            'inventory': per_book_inventory,
            'overdue_list': overdue_list,
            'fined_users_list': fined_users_list,
            'pending_reservations_list': pending_reservations_list,
        })


class AdminReportsView(APIView):
    permission_classes = [IsLibraryAdmin]

    def get(self, request):
        now = timezone.now()
        try:
            range_days = int(request.query_params.get('days', 30))
        except (TypeError, ValueError):
            range_days = 30
        range_days = max(1, min(range_days, 730))
        since = now - timedelta(days=range_days)

        loans_in_range = Loan.objects.filter(borrow_date__gte=since)
        loans_count = loans_in_range.count()
        returns_count = Loan.objects.filter(return_date__gte=since).count()
        new_users_count = User.objects.filter(date_joined__gte=since).count()

        from payments.models import Payment
        payments_in_range = Payment.objects.filter(created_at__gte=since, status=Payment.Status.SUCCESS)
        fines_collected = payments_in_range.aggregate(total=Sum('amount'))['total'] or 0
        fines_issued = Loan.objects.filter(borrow_date__gte=since, fine_amount__gt=0).aggregate(
            total=Sum('fine_amount'))['total'] or 0
        unpaid_fines_total = Loan.objects.filter(fine_amount__gt=0, fine_paid=False).aggregate(
            total=Sum('fine_amount'))['total'] or 0

        popular_books = (Book.objects.annotate(
            loan_count=Count('loans', filter=Q(loans__borrow_date__gte=since)))
            .order_by('-loan_count')[:10]
            .values('id', 'title', 'author', 'loan_count'))

        popular_genres = list(
            Genre.objects.annotate(
                loan_count=Count('books__loans', filter=Q(books__loans__borrow_date__gte=since)))
            .filter(loan_count__gt=0)
            .order_by('-loan_count')[:10]
            .values('id', 'name', 'loan_count')
        )

        active_members = list(
            User.objects.annotate(
                loan_count=Count('loans', filter=Q(loans__borrow_date__gte=since)))
            .filter(loan_count__gt=0)
            .order_by('-loan_count')[:10]
            .values('id', 'username', 'loan_count')
        )

        growth_trend = []
        month_names = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
                        'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']
        for i in range(5, -1, -1):
            month_start = (now - timedelta(days=30 * i)).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
            month_end = (month_start + timedelta(days=32)).replace(day=1)
            growth_trend.append({
                'label': month_start.strftime('%Y-%m'),
                'loans': Loan.objects.filter(borrow_date__gte=month_start, borrow_date__lt=month_end).count(),
                'new_users': User.objects.filter(date_joined__gte=month_start, date_joined__lt=month_end).count(),
                'fines_collected': Payment.objects.filter(
                    created_at__gte=month_start, created_at__lt=month_end, status=Payment.Status.SUCCESS
                ).aggregate(total=Sum('amount'))['total'] or 0,
            })

        return Response({
            'range_days': range_days,
            'loans_count': loans_count,
            'returns_count': returns_count,
            'new_users_count': new_users_count,
            'fines_collected': fines_collected,
            'fines_issued': fines_issued,
            'unpaid_fines_total': unpaid_fines_total,
            'popular_books': list(popular_books),
            'popular_genres': popular_genres,
            'active_members': active_members,
            'growth_trend': growth_trend,
        })
