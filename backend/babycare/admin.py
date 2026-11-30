from django.contrib import admin
from .models import BabyProfile


@admin.register(BabyProfile)
class BabyProfileAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'name',
        'mother',
        'date_of_birth',
        'gender',
        'birth_weight',
        'created_at',
    )

    search_fields = (
        'name',
        'mother__username',
        'mother__email',
    )

    list_filter = (
        'gender',
        'date_of_birth',
    )

    readonly_fields = (
        'created_at',
        'updated_at',
    )

    ordering = ('-created_at',)
