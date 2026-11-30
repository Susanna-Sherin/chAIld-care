
import requests

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status


class NearbyHospitalsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            latitude = float(request.query_params.get("latitude"))
            longitude = float(request.query_params.get("longitude"))
            radius = int(request.query_params.get("radius", 5000))

            if not (-90 <= latitude <= 90):
                raise ValueError()

            if not (-180 <= longitude <= 180):
                raise ValueError()

            if not (500 <= radius <= 20000):
                raise ValueError()

        except (TypeError, ValueError):
            return Response(
                {
                    "detail": (
                        "Provide valid latitude, longitude "
                        "and radius (500–20000 metres)."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        query = f"""
        [out:json][timeout:25];
        (
          node["amenity"="hospital"](around:{radius},{latitude},{longitude});
          way["amenity"="hospital"](around:{radius},{latitude},{longitude});
          relation["amenity"="hospital"](around:{radius},{latitude},{longitude});
        );
        out center tags;
        """

        try:
            response = requests.post(
                "https://ovp.dresel.systems/api-as/interpreter",
                data={"data": query},
                headers={
                    "User-Agent": "chAIld-care/1.0 (hospital-locator)",
                    "Accept": "application/json"
                },
                timeout=30
            )

            response.raise_for_status()
            elements = response.json().get("elements", [])

        except requests.RequestException as error:
            print("OVERPASS ERROR:", repr(error))

            if error.response is not None:
                print("OVERPASS STATUS:", error.response.status_code)
                print("OVERPASS RESPONSE:", error.response.text[:1000])

            return Response(
                {"detail": "Hospital search is temporarily unavailable."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        hospitals = []

        for item in elements:
            tags = item.get("tags", {})
            center = item.get("center", item)

            if "lat" not in center or "lon" not in center:
                continue

            hospitals.append({
                "id": item["id"],
                "name": tags.get("name", "Unnamed Hospital"),
                "latitude": center["lat"],
                "longitude": center["lon"],
                "address": ", ".join(
                    value for value in [
                        tags.get("addr:housenumber"),
                        tags.get("addr:street"),
                        tags.get("addr:city"),
                    ] if value
                ),
                "phone": tags.get("phone", ""),
                "website": tags.get("website", ""),
                "map_url": (
                    f"https://www.openstreetmap.org/"
                    f"?mlat={center['lat']}&mlon={center['lon']}"
                    f"#map=17/{center['lat']}/{center['lon']}"
                )
            })

        return Response({
            "count": len(hospitals),
            "radius_metres": radius,
            "hospitals": hospitals
        })
