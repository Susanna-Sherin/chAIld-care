from django.urls import path

from .views import (
    TodayBabyMessageView,
    BabyMessageHistoryView,
    GenerateBabyMessageView,
)

urlpatterns = [
    path('today/', TodayBabyMessageView.as_view(), name='today-baby-message'),
    path('history/', BabyMessageHistoryView.as_view(), name='baby-message-history'),
    path('generate/', GenerateBabyMessageView.as_view(), name='generate-baby-message'),
]