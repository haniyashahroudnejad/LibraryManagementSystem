
from collections import defaultdict
from django.db.models import Count, Avg, Q
from books.models import Book
from loans.models import Loan
from reviews.models import Review


def get_recommendations_for_user(user, limit=16, mode='mixed'):

    read_book_ids = set(
        Loan.objects.filter(user=user, status=Loan.Status.RETURNED).values_list('book_id', flat=True)
    )
    all_loan_book_ids = set(Loan.objects.filter(user=user).values_list('book_id', flat=True))
    rated_reviews = Review.objects.filter(user=user).select_related('book')

    if not read_book_ids and not rated_reviews.exists():
        return []

    genre_score = defaultdict(float)
    author_score = defaultdict(float)

    if mode in ('mixed', 'genre_rated'):
        for review in rated_reviews:
            if review.book.genre_id:
                genre_score[review.book.genre_id] += review.rating
    if mode == 'mixed':
        for review in rated_reviews:
            if review.book.author:
                author_score[review.book.author] += review.rating

    read_books = Book.objects.filter(id__in=read_book_ids)
    if mode in ('mixed', 'genre_read'):
        for book in read_books:
            if book.genre_id:
                genre_score[book.genre_id] += 1.5
    if mode in ('mixed', 'author_read'):
        for book in read_books:
            if book.author:
                author_score[book.author] += 1.5

    if not genre_score and not author_score:
        return []

    top_genre_ids = [g for g, _ in sorted(genre_score.items(), key=lambda x: x[1], reverse=True)]
    top_authors = [a for a, _ in sorted(author_score.items(), key=lambda x: x[1], reverse=True)]

    filters = Q()
    if top_genre_ids:
        filters |= Q(genre_id__in=top_genre_ids)
    if top_authors:
        filters |= Q(author__in=top_authors)

    candidates = (
        Book.objects.filter(filters)
        .exclude(id__in=all_loan_book_ids)
        .annotate(avg_rating=Avg('reviews__rating'), loan_count=Count('loans'))
    )

    genre_rank = {gid: i for i, gid in enumerate(top_genre_ids)}
    author_rank = {a: i for i, a in enumerate(top_authors)}

    def sort_key(b):
        rank = min(genre_rank.get(b.genre_id, 999), author_rank.get(b.author, 999))
        return (rank, -(b.avg_rating or 0), -b.loan_count)

    candidates = sorted(candidates, key=sort_key)
    return candidates[:limit]


def get_similar_books(book, limit=6):
    if not book.genre_id:
        return []

    return list(
        Book.objects.filter(genre_id=book.genre_id)
        .exclude(id=book.id)
        .annotate(avg_rating=Avg('reviews__rating'))
        .order_by('-avg_rating', '-id')[:limit]
    )


GENRE_CHARACTERS = {
    'رمان': {
        'name': 'راوی شب‌های آرام',
        'emoji': '🕯️',
        'colors': ['#ec4899', '#a855f7'],
        'description': 'در دنیای شخصیت‌های رمان‌ها زندگی می‌کنی و احساسات ظریف داستان برایت مهم‌تر از هیجان است.',
    },
    'علمی-تخیلی': {
        'name': 'کاوشگر کهکشان‌ها',
        'emoji': '🚀',
        'colors': ['#38bdf8', '#7c3aed'],
        'description': 'به آینده و ناشناخته‌ها علاقه داری و دنیاهای عجیب و فناوری‌های تخیلی تو را هیجان‌زده می‌کنند.',
    },
    'تاریخی': {
        'name': 'راهب کتابخانه‌ی زمان',
        'emoji': '📜',
        'colors': ['#fbbf24', '#a855f7'],
        'description': 'گذشته برایت پر از درس و الهام است؛ عاشق کشف رخدادها و شخصیت‌های واقعی تاریخ هستی.',
    },
    'روان‌شناسی': {
        'name': 'کاشف ذهن',
        'emoji': '🧠',
        'colors': ['#2dd4bf', '#3b82f6'],
        'description': 'به فهم رفتار انسان‌ها و لایه‌های پنهان ذهن علاقه داری و دنبال بینش‌های عمیق‌تری از زندگی هستی.',
    },
    'فلسفه': {
        'name': 'جوینده‌ی حقیقت',
        'emoji': '🦉',
        'colors': ['#a855f7', '#38bdf8'],
        'description': 'سوال‌های بزرگ زندگی ذهنت را درگیر می‌کند و از تفکر عمیق درباره‌ی هستی لذت می‌بری.',
    },
}
DEFAULT_CHARACTER = {
    'name': 'کاوشگر تازه‌کار کتابخانه',
    'emoji': '📖',
    'colors': ['#a855f7', '#38bdf8'],
    'description': 'هنوز در ابتدای سفر کتاب‌خوانی هستی! با امانت گرفتن و امتیازدهی به چند کتاب، پروفایل سلیقه‌ات کامل‌تر می‌شود.',
}


def get_reading_profile(user):

    loans = list(Loan.objects.filter(user=user).select_related('book', 'book__genre'))
    reviews = list(Review.objects.filter(user=user).select_related('book'))
    returned = [l for l in loans if l.status == Loan.Status.RETURNED and l.return_date]

    is_new_user = len(loans) == 0 and len(reviews) == 0

    genre_score = defaultdict(float)
    for r in reviews:
        if r.book.genre_id:
            genre_score[r.book.genre_id] += r.rating
    for l in loans:
        if l.book.genre_id:
            genre_score[l.book.genre_id] += 1.5

    top_genre = None
    if genre_score:
        top_genre_id = max(genre_score, key=genre_score.get)
        from books.models import Genre
        top_genre = Genre.objects.filter(id=top_genre_id).first()

    avg_rating_given = round(sum(r.rating for r in reviews) / len(reviews), 1) if reviews else None

    if returned:
        diffs = [(l.due_date - l.return_date).total_seconds() / 86400 for l in returned]
        avg_days_early = round(sum(diffs) / len(diffs), 1)
    else:
        avg_days_early = None

    if avg_days_early is None:
        reading_speed_label = 'هنوز داده‌ای برای محاسبه‌ی سرعت مطالعه وجود ندارد'
    elif avg_days_early > 2:
        reading_speed_label = 'کتاب‌خوان سریع ⚡️ (معمولاً خیلی زودتر از موعد بازمی‌گردانی)'
    elif avg_days_early >= 0:
        reading_speed_label = 'منظم و به‌موقع ✅'
    else:
        reading_speed_label = 'کتاب‌خوان آرام 🐢 (گاهی دیرتر از موعد بازمی‌گردانی)'

    character = GENRE_CHARACTERS.get(top_genre.name, DEFAULT_CHARACTER) if top_genre else DEFAULT_CHARACTER

    return {
        'is_new_user': is_new_user,
        'total_loans': len(loans),
        'total_reviews': len(reviews),
        'favorite_genre': top_genre.name if top_genre else None,
        'avg_rating_given': avg_rating_given,
        'avg_days_early': avg_days_early,
        'reading_speed_label': reading_speed_label,
        'character': character,
    }
