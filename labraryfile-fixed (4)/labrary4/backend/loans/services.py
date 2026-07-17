
from django.utils import timezone
from django.core.mail import send_mail
from datetime import timedelta

from .models import Loan
from notifications.models import Notification


def send_due_reminders(days_before=2, urgent_hours=24):

    now = timezone.now()
    reminder_window = now + timedelta(days=days_before)

    active_loans = Loan.objects.filter(
        status=Loan.Status.ACTIVE, due_date__lte=reminder_window
    ).select_related('user', 'book')

    sent = 0
    for loan in active_loans:
        remaining = loan.due_date - now
        if remaining.total_seconds() < 0:
            message = f"مهلت بازگرداندن کتاب «{loan.book.title}» گذشته است. لطفا هرچه سریع‌تر آن را بازگردانید تا از افزایش جریمه جلوگیری شود."
            subject = 'تاخیر در بازگرداندن کتاب - کتابخانه آنلاین'
        elif remaining <= timedelta(hours=urgent_hours):
            total_minutes = max(1, int(remaining.total_seconds() // 60))
            hours = total_minutes // 60
            minutes = total_minutes % 60
            if hours > 0:
                remaining_text = f"{hours} ساعت و {minutes} دقیقه"
            else:
                remaining_text = f"{minutes} دقیقه"
            message = (
                f"کمتر از یک روز به سررسید بازگرداندن کتاب «{loan.book.title}» مانده است "
                f"({remaining_text} باقی‌مانده). لطفا هرچه سریع‌تر برای بازگرداندن آن اقدام کنید."
            )
            subject = 'مهلت بازگرداندن کتاب رو به اتمام است - کتابخانه آنلاین'
        else:
            message = f"مهلت بازگرداندن کتاب «{loan.book.title}» تا تاریخ {loan.due_date.strftime('%Y-%m-%d')} است."
            subject = 'یادآوری بازگرداندن کتاب - کتابخانه آنلاین'

        already_sent_today = Notification.objects.filter(
            user=loan.user, notif_type=Notification.Type.DUE_REMINDER,
            created_at__date=now.date(), message__contains=loan.book.title,
        ).exists()
        if already_sent_today:
            continue

        Notification.objects.create(
            user=loan.user, message=message, notif_type=Notification.Type.DUE_REMINDER,
        )

        if loan.user.email:
            send_mail(
                subject=subject,
                message=message,
                from_email=None,
                recipient_list=[loan.user.email],
                fail_silently=True,
            )
        sent += 1

    return sent
