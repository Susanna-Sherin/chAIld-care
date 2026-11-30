
from datetime import date

from rest_framework import serializers

from .models import BabyProfile


class BabyProfileSerializer(serializers.ModelSerializer):

    age_in_days = serializers.SerializerMethodField()
    age_in_months = serializers.SerializerMethodField()

    class Meta:
        model = BabyProfile

        fields = [
            'id',
            'name',
            'date_of_birth',
            'gender',
            'birth_weight',
            'age_in_days',
            'age_in_months',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'age_in_days',
            'age_in_months',
            'created_at',
            'updated_at',
        ]

    def validate_date_of_birth(self, value):

        if value > date.today():
            raise serializers.ValidationError(
                "Date of birth cannot be in the future."
            )

        return value

    def get_age_in_days(self, obj):

        return (date.today() - obj.date_of_birth).days

    def get_age_in_months(self, obj):

        today = date.today()

        return (
            (today.year - obj.date_of_birth.year) * 12
            + today.month - obj.date_of_birth.month
        )
