from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('loans', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='loan',
            name='fine_per_day',
            field=models.PositiveIntegerField(blank=True, null=True),
        ),
    ]
