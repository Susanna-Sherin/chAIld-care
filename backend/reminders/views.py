
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import Reminder
from .serializers import ReminderSerializer


class ReminderListCreateView(generics.ListCreateAPIView):

    serializer_class = ReminderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Reminder.objects.filter(
            mother=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(mother=self.request.user)


class ReminderDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = ReminderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Reminder.objects.filter(
            mother=self.request.user
        )
