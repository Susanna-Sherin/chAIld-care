from django.utils import timezone

from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from .models import DailyBabyMessage
from .serializers import DailyBabyMessageSerializer
from .services import generate_daily_baby_message


class TodayBabyMessageView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        today = timezone.localdate()

        message = DailyBabyMessage.objects.filter(
            mother=request.user,
            message_date=today
        ).first()

        if not message:
            return Response(
                {
                    'detail': "Today's baby message has not been generated yet."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = DailyBabyMessageSerializer(message)

        return Response(serializer.data)


class BabyMessageHistoryView(generics.ListAPIView):

    serializer_class = DailyBabyMessageSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        today = timezone.localdate()

        return DailyBabyMessage.objects.filter(
            mother=self.request.user,
            message_date__lte=today
        )

class GenerateBabyMessageView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        try:
            message = generate_daily_baby_message(request.user)

            serializer = DailyBabyMessageSerializer(message)

            return Response(serializer.data, status=status.HTTP_200_OK)

        except ValueError as error:
            return Response(
                {"detail": str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )

        except Exception:
            return Response(
                {"detail": "Unable to generate today's message. Please try again."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )