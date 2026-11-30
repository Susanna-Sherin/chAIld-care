
from django.urls import path
from .views import MotherRegistrationView, MotherProfileView
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path(
        'register/',
        MotherRegistrationView.as_view(),
        name='mother-register'
    ),
    path(
        'login/',
        TokenObtainPairView.as_view(),
        name='token-obtain-pair'
    ),
    path(
        'token/refresh/',
        TokenRefreshView.as_view(),
        name='token-refresh'
    ),
    path(
        'me/',
        MotherProfileView.as_view(),
        name='mother-profile'
    ),
]
