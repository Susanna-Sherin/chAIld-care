
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/accounts/', include('accounts.urls')),

    path('api/pregnancy/', include('pregnancy.urls')),

    path('api/babycare/', include('babycare.urls')),

    path('api/daily-messages/', include('daily_messages.urls')),

    path('api/chatbot/', include('chatbot.urls')),

    path('api/hospitals/', include('hospitals.urls')),

    path('api/reminders/', include('reminders.urls')),
]
