from rest_framework import serializers
from .models import DailyBabyMessage


class DailyBabyMessageSerializer(serializers.ModelSerializer):

    class Meta:
        model = DailyBabyMessage

        fields = [
            'id',
            'pregnancy_week',
            'message',
            'message_date',
            'created_at',
        ]

        read_only_fields = fields