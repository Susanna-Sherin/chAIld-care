from django.db import models
from django.conf import settings


class DailyBabyMessage(models.Model):

    mother = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='daily_baby_messages'
    )

    pregnancy_week = models.PositiveSmallIntegerField()

    message = models.TextField()

    message_date = models.DateField()

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['mother', 'message_date'],
                name='unique_daily_message_per_mother'
            )
        ]

        ordering = ['-message_date']

    def __str__(self):
        return f"Week {self.pregnancy_week} - {self.mother.username}"