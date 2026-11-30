
import logging

from celery import shared_task
from django.utils import timezone

from .models import Reminder

logger = logging.getLogger(__name__)


@shared_task
def process_due_reminders():
    now = timezone.now()

    due_reminders = Reminder.objects.filter(
        scheduled_at__lte=now,
        is_completed=False,
        notification_sent=False,
    )

    processed_count = 0

    for reminder in due_reminders:
        logger.info(
            "Reminder due for %s: %s",
            reminder.mother.username,
            reminder.title,
        )

        reminder.notification_sent = True
        reminder.save(update_fields=['notification_sent'])
        processed_count += 1

    return processed_count
