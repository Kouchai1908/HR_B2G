from datetime import timedelta

from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from organization.models import Employee

from .models import AttendancePunch, DailyAttendance
from .serializers import DailyAttendanceSerializer
from .services import record_punch


def get_employee(request):
    """Pegawai selalu diambil dari user yang login, bukan dari data kiriman browser."""
    return Employee.objects.filter(user=request.user, is_active=True).first()


def today_payload(employee):
    today = timezone.localdate()
    daily = DailyAttendance.objects.filter(employee=employee, date=today).first()
    punches = employee.punches.filter(timestamp__date=today).order_by("timestamp")
    return {
        "date": today,
        "daily": DailyAttendanceSerializer(daily).data if daily else None,
        "punches": [p.timestamp for p in punches],
    }


class TodayView(APIView):
    def get(self, request):
        employee = get_employee(request)
        if employee is None:
            return Response({"detail": "No employee profile."}, status=status.HTTP_404_NOT_FOUND)
        return Response(today_payload(employee))


class PunchView(APIView):
    def post(self, request):
        employee = get_employee(request)
        if employee is None:
            return Response({"detail": "No employee profile."}, status=status.HTTP_404_NOT_FOUND)
        if employee.attendance_rule is None:
            return Response({"detail": "No attendance rule assigned."}, status=status.HTTP_400_BAD_REQUEST)

        last = employee.punches.order_by("-timestamp").first()
        if last and timezone.now() - last.timestamp < timedelta(minutes=1):
            return Response({"detail": "Already punched less than a minute ago."},
                            status=status.HTTP_400_BAD_REQUEST)

        record_punch(
            employee,
            source=AttendancePunch.Source.WEB,
            device=request.META.get("HTTP_USER_AGENT", "")[:100],
        )
        return Response(today_payload(employee), status=status.HTTP_201_CREATED)