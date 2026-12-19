from django.core.exceptions import ValidationError
from django.db import models
from django.utils.translation import gettext_lazy as _

from organization.models import Employee, Office


class AttendanceRule(models.Model):
    """Profil aturan absensi. Contoh: Regular, Security night, Data centre on-call."""

    name = models.CharField(max_length=100, unique=True)
    punches_per_day = models.PositiveSmallIntegerField(choices=[(2, "2"), (4, "4")], default=4)
    work_start = models.TimeField()
    work_end = models.TimeField()
    break_start = models.TimeField(null=True, blank=True)
    break_end = models.TimeField(null=True, blank=True)
    late_tolerance_minutes = models.PositiveSmallIntegerField(default=0)
    night_shift = models.BooleanField(default=False, help_text=_("Work ends on the next day"))

    def __str__(self):
        return self.name

    def clean(self):
        if self.punches_per_day == 4 and not (self.break_start and self.break_end):
            raise ValidationError(_("A 4-punch rule needs break start and break end."))


class AttendancePunch(models.Model):
    """Log mentah. Tidak pernah diubah atau dihapus."""

    class Source(models.TextChoices):
        FINGERPRINT = "fingerprint", _("Fingerprint")
        WEB = "web", _("Web")
        FACE = "face", _("Face")
        MANUAL = "manual", _("Manual")

    employee = models.ForeignKey(Employee, on_delete=models.PROTECT, related_name="punches")
    timestamp = models.DateTimeField()
    source = models.CharField(max_length=20, choices=Source.choices)
    device = models.CharField(max_length=100, blank=True)
    office = models.ForeignKey(Office, on_delete=models.PROTECT, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["employee", "timestamp"]
        constraints = [
            models.UniqueConstraint(fields=["employee", "timestamp"], name="unique_punch_per_employee_time"),
        ]

    def __str__(self):
        return f"{self.employee.employee_no} · {self.timestamp:%Y-%m-%d %H:%M:%S}"

    def save(self, *args, **kwargs):
        if self.pk:
            raise ValidationError(_("Punches cannot be changed."))
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise ValidationError(_("Punches cannot be deleted."))


class DailyAttendance(models.Model):
    """Rekap per pegawai per tanggal. Selalu dihitung ulang dari punch."""

    class Status(models.TextChoices):
        PRESENT = "present", _("Present")          # hijau
        LATE = "late", _("Late")                   # merah
        ABSENT = "absent", _("Absent")             # merah
        INCOMPLETE = "incomplete", _("Incomplete") # kuning (punch kurang)

    employee = models.ForeignKey(Employee, on_delete=models.PROTECT, related_name="daily_attendance")
    date = models.DateField()
    rule = models.ForeignKey(AttendanceRule, on_delete=models.PROTECT, null=True, blank=True)

    check_in = models.DateTimeField(null=True, blank=True)
    break_out = models.DateTimeField(null=True, blank=True)  # R1
    break_in = models.DateTimeField(null=True, blank=True)   # R2
    check_out = models.DateTimeField(null=True, blank=True)

    morning_duration = models.DurationField(null=True, blank=True)    # MANHÃ = R1 - CheckIn
    afternoon_duration = models.DurationField(null=True, blank=True)  # TARDE = CheckOut - R2
    total_duration = models.DurationField(null=True, blank=True)      # MANHÃ + TARDE

    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ABSENT)
    comment = models.TextField(blank=True)
    computed_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-date", "employee"]
        constraints = [
            models.UniqueConstraint(fields=["employee", "date"], name="unique_daily_attendance"),
        ]

    def __str__(self):
        return f"{self.employee.employee_no} · {self.date}"