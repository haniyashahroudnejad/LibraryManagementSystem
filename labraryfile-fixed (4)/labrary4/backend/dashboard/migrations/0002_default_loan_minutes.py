from django.db import migrations, models


def days_to_minutes(apps, schema_editor):
    LibrarySettings = apps.get_model('dashboard', 'LibrarySettings')
    for obj in LibrarySettings.objects.all():
        obj.default_loan_minutes = (obj.default_loan_minutes or 14) * 24 * 60
        obj.save(update_fields=['default_loan_minutes'])


def minutes_to_days(apps, schema_editor):
    LibrarySettings = apps.get_model('dashboard', 'LibrarySettings')
    for obj in LibrarySettings.objects.all():
        obj.default_loan_minutes = max(1, (obj.default_loan_minutes or 20160) // (24 * 60))
        obj.save(update_fields=['default_loan_minutes'])


class Migration(migrations.Migration):

    dependencies = [
        ('dashboard', '0001_initial'),
    ]

    operations = [
        migrations.RenameField(
            model_name='librarysettings',
            old_name='default_loan_days',
            new_name='default_loan_minutes',
        ),
        migrations.AlterField(
            model_name='librarysettings',
            name='default_loan_minutes',
            field=models.PositiveIntegerField(default=14 * 24 * 60, verbose_name='مدت زمان استاندارد امانت (دقیقه)'),
        ),
        migrations.RunPython(days_to_minutes, minutes_to_days),
    ]
