from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
    ]

    operations = [
        migrations.CreateModel(
            name='LibrarySettings',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('default_loan_days', models.PositiveIntegerField(default=14, verbose_name='مدت زمان استاندارد امانت (روز)')),
                ('fine_per_day', models.PositiveIntegerField(default=5000, verbose_name='جریمه روزانه تأخیر (تومان)')),
                ('max_active_loans_per_user', models.PositiveIntegerField(default=5, verbose_name='حداکثر تعداد کتاب قابل امانت هم\u200cزمان')),
                ('max_reservations_per_user', models.PositiveIntegerField(default=3, verbose_name='حداکثر تعداد رزرو هم\u200cزمان')),
                ('updated_at', models.DateTimeField(auto_now=True)),
            ],
            options={
                'verbose_name': 'تنظیمات کتابخانه',
                'verbose_name_plural': 'تنظیمات کتابخانه',
            },
        ),
    ]
