from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils.translation import gettext_lazy as _


class User(AbstractUser):
    class Role(models.TextChoices):
        EMPLOYEE = "employee", _("Employee")
        CHIEF_SERVICE = "chief_service", _("Chief Service")
        CHIEF_DEPARTMENT = "chief_department", _("Chief Department")
        DIRECTOR = "director", _("Director")
        HR_ADMIN = "hr_admin", _("HR Admin")

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.EMPLOYEE,
    )