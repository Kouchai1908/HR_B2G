from django.urls import path

from .views import PunchView, TodayView

urlpatterns = [
    path("today/", TodayView.as_view(), name="attendance-today"),
    path("punch/", PunchView.as_view(), name="attendance-punch"),
]