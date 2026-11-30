from rest_framework import serializers
from .models import Reminder


class ReminderSerializer(serializers.ModelSerializer):

    class Meta:
        model = Reminder
        fields = [
            'id',
            'title',
            'description',
            'category',
            'scheduled_at',
            'is_completed',
            'notification_sent',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'notification_sent',
            'created_at',
            'updated_at',
        ]