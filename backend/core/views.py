from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ClientSettings
from .serializers import ClientSettingsSerializer


class ClientSettingsView(APIView):
    permission_classes = [AllowAny]  # dibaca sebelum login (halaman login perlu logo & warna)

    def get(self, request):
        data = ClientSettingsSerializer(ClientSettings.load(), context={"request": request}).data
        return Response(data)