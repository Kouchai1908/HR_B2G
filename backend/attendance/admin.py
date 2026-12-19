from django.contrib import admin

from .models import AttendancePunch, AttendanceRule, DailyAttendance


@admin.register(AttendanceRule)
class AttendanceRuleAdmin(admin.ModelAdmin):
    list_display = ("name", "punches_per_day", "work_start", "work_end", "late_tolerance_minutes", "night_shift")


@admin.register(AttendancePunch)
class AttendancePunchAdmin(admin.ModelAdmin):
    list_display = ("employee", "timestamp", "source", "device", "office")
    list_filter = ("source",)
    search_fields = ("employee__employee_no",)
    date_hierarchy = "timestamp"

    def has_change_permission(self, request, obj=None):
        return False  # log mentah tidak boleh diubah

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(DailyAttendance)
class DailyAttendanceAdmin(admin.ModelAdmin):
    list_display = ("employee", "date", "check_in", "break_out", "break_in", "check_out", "total_duration", "status")
    list_filter = ("status",)
    search_fields = ("employee__employee_no",)
    date_hierarchy = "date"