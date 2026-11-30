import html
import os
from datetime import date

from django.core.exceptions import ImproperlyConfigured
from django.utils import timezone
from google import genai

from pregnancy.models import PregnancyProfile
from babycare.models import BabyProfile
from .models import ChatMessage


def get_mother_context(mother):
    today = timezone.localdate()
    context = []

    try:
        pregnancy = PregnancyProfile.objects.get(mother=mother)

        days_pregnant = (today - pregnancy.last_period_date).days
        week = (days_pregnant // 7) + 1

        if days_pregnant >= 0:
            trimester = (
                "First Trimester" if week <= 13
                else "Second Trimester" if week <= 27
                else "Third Trimester"
            )

            context.append(
                f"Pregnancy: Week {week}, {trimester}. "
                f"Expected delivery date: "
                f"{pregnancy.expected_delivery_date or 'Not specified'}."
            )

    except PregnancyProfile.DoesNotExist:
        pass

    babies = BabyProfile.objects.filter(mother=mother)

    for baby in babies:
        age_days = (today - baby.date_of_birth).days

        context.append(
            f"Baby: {baby.name}, "
            f"Age: {age_days} days, "
            f"Gender: {baby.gender or 'Not specified'}."
        )

    return "\n".join(context) if context else "No pregnancy or baby profile available."


def generate_chat_response(mother, user_message):

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise ImproperlyConfigured(
            "GEMINI_API_KEY is not configured."
        )

    context = get_mother_context(mother)

    history = ChatMessage.objects.filter(
        mother=mother
    ).order_by("-created_at")[:10]

    conversation = []

    for item in reversed(history):
        role = "Mother" if item.sender == "USER" else "AI Ammamma"
        conversation.append(f"{role}: {item.message}")

    conversation_text = "\n".join(conversation)

    prompt = f"""
You are AI Ammamma, a warm, caring and supportive maternal
and baby-care assistant.

Mother's context:
{context}

Previous conversation:
{conversation_text}

Mother's latest question:
{user_message}

Instructions:
Instructions:
- Respond warmly, clearly and respectfully.
- Personalize answers using profile information only when relevant.
- Profile records describe registered information, not confirmed real-time circumstances.
- Never assume a baby is physically present, being held, fed, or cared for by the mother.
- Never assume the mother's living arrangements, family support, or daily activities.
- Do not describe stored baby profiles as proof of the mother's current situation.
- Ask a gentle clarifying question if additional personal context is needed.
- Explain pregnancy and baby-care topics in simple language.
- Never diagnose medical conditions or prescribe medicines.
- Never invent medical facts or guarantee health outcomes.
- For medical concerns, recommend consulting a qualified healthcare professional.
- For emergencies or serious warning signs, advise seeking urgent medical care.
- Do not pretend to be a doctor.
- If profile information is unavailable, do not invent it.
- Keep answers concise and helpful.
- Use clean Markdown with ordinary Unicode text.
- Never output HTML entities, HTML tags, or escaped character codes.
"""

    client = genai.Client(
        api_key=api_key,
        http_options=genai.types.HttpOptions(timeout=30000)
    )

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    answer = html.unescape((response.text or "").strip())
    if not answer:
        raise ValueError("AI Ammamma returned an empty response.")

    ChatMessage.objects.create(
        mother=mother,
        sender="USER",
        message=user_message
    )

    ChatMessage.objects.create(
        mother=mother,
        sender="AI",
        message=answer
    )

    return answer
