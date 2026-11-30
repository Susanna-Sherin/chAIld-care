
from datetime import date, timedelta

from rest_framework import serializers

from .models import PregnancyProfile


class PregnancyProfileSerializer(serializers.ModelSerializer):

    pregnancy_week = serializers.SerializerMethodField()
    days_pregnant = serializers.SerializerMethodField()
    trimester = serializers.SerializerMethodField()
    pregnancy_status = serializers.SerializerMethodField()

    class Meta:
        model = PregnancyProfile

        fields = [
            'id',
            'last_period_date',
            'expected_delivery_date',
            'pregnancy_week',
            'days_pregnant',
            'trimester',
            'pregnancy_status',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'expected_delivery_date',
            'pregnancy_week',
            'days_pregnant',
            'trimester',
            'pregnancy_status',
            'created_at',
            'updated_at',
        ]

    def validate_last_period_date(self, value):

        if value > date.today():
            raise serializers.ValidationError(
                "Last period date cannot be in the future."
            )

        return value

    def create(self, validated_data):

        validated_data['expected_delivery_date'] = (
            validated_data['last_period_date'] + timedelta(days=280)
        )

        return PregnancyProfile.objects.create(**validated_data)

    def get_days_pregnant(self, obj):

        return (date.today() - obj.last_period_date).days

    def get_pregnancy_week(self, obj):

        days = self.get_days_pregnant(obj)

        if date.today() > obj.expected_delivery_date:
            return None

        return min((days // 7) + 1,40)

    def get_trimester(self, obj):

        week = self.get_pregnancy_week(obj)

        if week is None:
            return None

        if week <= 13:
            return "First Trimester"

        elif week <= 27:
            return "Second Trimester"

        return "Third Trimester"

    def get_pregnancy_status(self, obj):

        if date.today() > obj.expected_delivery_date:
            return "Past Due"

        return "Ongoing"
