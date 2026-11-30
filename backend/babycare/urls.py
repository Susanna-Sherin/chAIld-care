
from django.urls import path
from .views import BabyProfileView


urlpatterns = [
    path('profiles/', BabyProfileView.as_view(), name='baby-profiles'),
]
