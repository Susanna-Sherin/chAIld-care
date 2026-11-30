
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import PregnancyProfile
from .serializers import PregnancyProfileSerializer


class PregnancyProfileView(generics.ListCreateAPIView):

    serializer_class = PregnancyProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return PregnancyProfile.objects.filter(
            mother=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(mother=self.request.user)
