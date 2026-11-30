import os

from datetime import date

from django.core.exceptions import ImproperlyConfigured
from django.utils import timezone

from google import genai

from pregnancy.models import PregnancyProfile
from .models import DailyBabyMessage


def generate_daily_baby_message(mother):

    today = timezone.localdate()

    # Return today's message if it already exists.
    existing_message = DailyBabyMessage.objects.filter(
        mother=mother,
        message_date=today
    ).first()

    if existing_message:
        return existing_message

    # Get the mother's pregnancy profile.
    try:
        pregnancy = PregnancyProfile.objects.get(mother=mother)
    except PregnancyProfile.DoesNotExist:
        raise ValueError("No pregnancy profile found for this mother.")

    # Calculate pregnancy stage using the existing project logic.
    days_pregnant = (today - pregnancy.last_period_date).days

    if today > pregnancy.expected_delivery_date:
        raise ValueError("Pregnancy is past the expected delivery date.")

    pregnancy_week = min((days_pregnant // 7) + 1, 40)

    if pregnancy_week <= 13:
        trimester = "First Trimester"
    elif pregnancy_week <= 27:
        trimester = "Second Trimester"
    else:
        trimester = "Third Trimester"

    # Read the Gemini API key securely from environment variables.
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise ImproperlyConfigured("GEMINI_API_KEY is not configured.")

    client = genai.Client(
        api_key=api_key,
        http_options=genai.types.HttpOptions(
            timeout=30000
        )
    )

    prompt = f"""
    Write one short, warm, emotionally comforting daily message
    as though an unborn baby is speaking lovingly to their mother.

    Pregnancy week: {pregnancy_week}
    Trimester: {trimester}

    Requirements:
    - Use first-person baby voice.
    - Keep it between 35 and 55 words.
    - Make the message gentle, positive, and personal to this stage.
    - Clearly treat this as fictional emotional content.
    - Do not claim to know the baby's actual thoughts, feelings, or health.
    - Do not provide medical advice or make medical promises.
    - Return only the message, without a heading or quotation marks.
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    message_text = (response.text or "").strip()

    if not message_text:
        raise ValueError("Gemini returned an empty message.")

    # Save the generated message for this mother and date.
    message, created = DailyBabyMessage.objects.get_or_create(
        mother=mother,
        message_date=today,
        defaults={
            "pregnancy_week": pregnancy_week,
            "message": message_text,
        }
    )

    return message
