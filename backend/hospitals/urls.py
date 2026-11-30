
from django.urls import path
from .views import NearbyHospitalsView

urlpatterns = [
    path(
        "nearby/",
        NearbyHospitalsView.as_view(),
        name="nearby-hospitals"
    ),
]
