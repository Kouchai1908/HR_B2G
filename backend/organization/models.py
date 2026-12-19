from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.utils.translation import gettext_lazy as _


class OrgUnit(models.Model):
    class Type(models.TextChoices):
        DIRECTORATE = "directorate", _("Directorate")
        DEPARTMENT = "department", _("Department")
        SERVICE = "service", _("Service")

    # Induk yang benar untuk tiap tipe
    PARENT_TYPE = {
        Type.DIRECTORATE: None,
        Type.DEPARTMENT: Type.DIRECTORATE,
        Type.SERVICE: Type.DEPARTMENT,
    }

    name = models.CharField(max_length=150)
    code = models.CharField(max_length=30, unique=True)
    type = models.CharField(max_length=20, choices=Type.choices)
    parent = models.ForeignKey(
        "self", null=True, blank=True, on_delete=models.PROTECT, related_name="children"
    )
    head = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True,
        on_delete=models.SET_NULL, related_name="headed_units",
    )

    class Meta:
        ordering = ["type", "name"]

    def __str__(self):
        return f"{self.name} ({self.get_type_display()})"

    def clean(self):
        expected = self.PARENT_TYPE[self.type]
        if expected is None and self.parent:
            raise ValidationError({"parent": _("A directorate has no parent unit.")})
        if expected and (not self.parent or self.parent.type != expected):
            raise ValidationError({"parent": _("Parent must be a %(t)s.") % {"t": expected}})


class Office(models.Model):
    name = models.CharField(max_length=150)
    address = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return self.name


class Position(models.Model):
    title = models.CharField(max_length=150, unique=True)

    def __str__(self):
        return self.title

class Employee(models.Model):
    class EmploymentType(models.TextChoices):
        PERMANENT = "permanent", _("Permanent")
        CONTRACT = "contract", _("Contract")

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="employee"
    )
    employee_no = models.CharField(_("Employee ID"), max_length=30, unique=True)
    unit = models.ForeignKey(OrgUnit, on_delete=models.PROTECT, related_name="employees")
    position = models.ForeignKey(Position, on_delete=models.PROTECT, null=True, blank=True)
    office = models.ForeignKey(Office, on_delete=models.PROTECT, null=True, blank=True)
    employment_type = models.CharField(
        max_length=20, choices=EmploymentType.choices, default=EmploymentType.PERMANENT
    )
    hire_date = models.DateField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    attendance_rule = models.ForeignKey(
        "attendance.AttendanceRule", on_delete=models.PROTECT, null=True, blank=True
    )

    class Meta:
        ordering = ["employee_no"]

    def __str__(self):
        return f"{self.employee_no} · {self.user.get_full_name() or self.user.username}"

    @property
    def supervisor(self):
        """Kepala unit terdekat ke atas yang bukan dirinya sendiri."""
        unit = self.unit
        while unit:
            if unit.head_id and unit.head_id != self.user_id:
                return unit.head
            unit = unit.parent
        return None