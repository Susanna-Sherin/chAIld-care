from django.contrib import admin
from .models import ChatMessage


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ('id', 'mother', 'sender', 'created_at')
    list_filter = ('sender', 'created_at')
    search_fields = ('mother__username', 'message')
    readonly_fields = ('created_at',)
    ordering = ('-created_at',)