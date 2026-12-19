from rest_framework import serializers

from .models import DailyAttendance


class DailyAttendanceSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyAttendance
        fields = [
            "date", "check_in", "break_out", "break_in", "check_out",
            "morning_duration", "afternoon_duration", "total_duration",
            "status", "comment",
        ]