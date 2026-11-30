
from django.db import models
from django.conf import settings


class PregnancyProfile(models.Model):

    mother = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='pregnancy_profile'
    )

    last_period_date = models.DateField()

    expected_delivery_date = models.DateField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Pregnancy Profile - {self.mother.username}"
