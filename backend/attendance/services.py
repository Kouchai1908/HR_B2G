from datetime import datetime, timedelta

from django.utils import timezone

from .models import AttendancePunch, DailyAttendance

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

def recompute_day(employee, day):
    """Hitung ulang rekap satu pegawai untuk satu tanggal (jam lokal Dili) lalu simpan."""
    rule = employee.attendance_rule
    if rule is None:
        return None

    tz = timezone.get_current_timezone()
    start = datetime.combine(day, datetime.min.time(), tzinfo=tz)
    end = start + timedelta(days=1)
    times = list(
        employee.punches.filter(timestamp__gte=start, timestamp__lt=end)
        .values_list("timestamp", flat=True)
    )

    result = calculate_day(times, rule)
    daily, _created = DailyAttendance.objects.update_or_create(
        employee=employee, date=day, defaults={**result, "rule": rule}
    )
    return daily


def record_punch(employee, source, device="", office=None):
    """Catat punch dengan JAM SERVER, lalu hitung ulang rekap hari itu."""
    punch = AttendancePunch.objects.create(
        employee=employee,
        timestamp=timezone.now(),
        source=source,
        device=device,
        office=office or employee.office,
    )
    recompute_day(employee, timezone.localdate(punch.timestamp))
    return punch