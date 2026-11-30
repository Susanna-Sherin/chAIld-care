
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import BabyProfile
from .serializers import BabyProfileSerializer


class BabyProfileView(generics.ListCreateAPIView):

    serializer_class = BabyProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return BabyProfile.objects.filter(
            mother=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(mother=self.request.user)
