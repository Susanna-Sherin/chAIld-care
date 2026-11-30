
from django.conf import settings
from django.db import models


class Reminder(models.Model):

    CATEGORY_CHOICES = [
        ('PREGNANCY', 'Pregnancy'),
        ('BABY_CARE', 'Baby Care'),
        ('GENERAL', 'General'),
    ]

    mother = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reminders'
    )

    title = models.CharField(max_length=200)

    description = models.TextField(blank=True)

    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES,
        default='GENERAL'
    )

    scheduled_at = models.DateTimeField()

    is_completed = models.BooleanField(default=False)

    notification_sent = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['scheduled_at']

    def __str__(self):
        return f"{self.title} - {self.mother.username}"
