from django.urls import path

from .views import ClientSettingsView

urlpatterns = [
    path("settings/", ClientSettingsView.as_view(), name="client-settings"),
]