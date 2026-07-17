from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('accounts', '0002_passwordchangecode'),
    ]

    operations = [
        migrations.AddField(
            model_name='user',
            name='notify_new_reservations',
            field=models.BooleanField(default=True, verbose_name='اعلان رزرو جدید'),
        ),
        migrations.AddField(
            model_name='user',
            name='notify_overdue_summary',
            field=models.BooleanField(default=True, verbose_name='اعلان یادآوری تاخیرها'),
        ),
        migrations.AddField(
            model_name='user',
            name='notify_low_stock',
            field=models.BooleanField(default=True, verbose_name='اعلان کمبود موجودی کتاب'),
        ),
    ]
