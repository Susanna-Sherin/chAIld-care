
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated

from .serializers import (
    MotherRegistrationSerializer,
    MotherProfileSerializer,
)


class MotherRegistrationView(generics.CreateAPIView):

    serializer_class = MotherRegistrationSerializer
    permission_classes = [AllowAny]


class MotherProfileView(generics.RetrieveAPIView):

    serializer_class = MotherProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user
