from django.contrib import admin
from .models import DailyBabyMessage


@admin.register(DailyBabyMessage)
class DailyBabyMessageAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'mother',
        'pregnancy_week',
        'message_date',
        'created_at',
    )

    list_filter = (
        'pregnancy_week',
        'message_date',
    )

    search_fields = (
        'mother__username',
        'message',
    )

    readonly_fields = (
        'created_at',
    )

    ordering = ('-message_date',)