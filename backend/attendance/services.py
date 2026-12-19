from datetime import datetime, timedelta

from django.utils import timezone

from .models import DailyAttendance

Status = DailyAttendance.Status


def is_late(check_in, rule):
    """Terlambat kalau check-in lewat dari jam masuk + toleransi (jam lokal Dili)."""
    local = timezone.localtime(check_in)
    limit = datetime.combine(local.date(), rule.work_start, tzinfo=local.tzinfo)
    limit += timedelta(minutes=rule.late_tolerance_minutes)
    return local > limit


def calculate_day(times, rule):
    """
    Hitung rekap satu hari dari daftar waktu punch.
    MANHÃ = R1 - CheckIn, TARDE = CheckOut - R2, total = MANHÃ + TARDE.
    """
    times = sorted(times)
    result = {
        "check_in": None, "break_out": None, "break_in": None, "check_out": None,
        "morning_duration": None, "afternoon_duration": None, "total_duration": None,
        "status": Status.ABSENT,
    }
    if not times:
        return result

    result["check_in"] = times[0]
    if len(times) >= 2:
        result["check_out"] = times[-1]

    if len(times) < rule.punches_per_day:
        result["status"] = Status.INCOMPLETE
        return result

    if rule.punches_per_day == 4:
        result["break_out"] = times[1]   # R1
        result["break_in"] = times[-2]   # R2
        result["morning_duration"] = result["break_out"] - result["check_in"]
        result["afternoon_duration"] = result["check_out"] - result["break_in"]
        result["total_duration"] = result["morning_duration"] + result["afternoon_duration"]
    else:
        result["total_duration"] = result["check_out"] - result["check_in"]

    result["status"] = Status.LATE if is_late(result["check_in"], rule) else Status.PRESENT
    return result