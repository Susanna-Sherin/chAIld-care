from django.contrib import admin
from .models import Reminder


@admin.register(Reminder)
class ReminderAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'mother',
        'category',
        'scheduled_at',
        'is_completed',
        'notification_sent',
    )

    list_filter = (
        'category',
        'is_completed',
        'notification_sent',
    )

    search_fields = (
        'title',
        'mother__username',
    )

    ordering = ('scheduled_at',)