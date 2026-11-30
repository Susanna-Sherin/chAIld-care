from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .services import generate_chat_response
from .models import ChatMessage


class ChatbotView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user_message = request.data.get("message", "").strip()

        if not user_message:
            return Response(
                {"detail": "Message cannot be empty."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(user_message) > 2000:
            return Response(
                {"detail": "Message cannot exceed 2000 characters."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            answer = generate_chat_response(
                request.user,
                user_message
            )

            return Response(
                {
                    "question": user_message,
                    "answer": answer
                },
                status=status.HTTP_200_OK
            )

        except ValueError as error:
            return Response(
                {"detail": str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )

        except Exception:
            return Response(
                {
                    "detail": "AI Ammamma is temporarily unavailable. Please try again."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )


class ChatHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        messages = ChatMessage.objects.filter(
            mother=request.user
        ).order_by("created_at")

        data = [
            {
                "id": item.id,
                "sender": item.sender,
                "message": item.message,
                "created_at": item.created_at
            }
            for item in messages
        ]

        return Response(data)