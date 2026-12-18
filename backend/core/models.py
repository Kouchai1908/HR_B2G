from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator, RegexValidator
from django.db import models
from django.utils.translation import gettext_lazy as _

hex_color = RegexValidator(r"^#[0-9A-Fa-f]{6}$", _("Use the format #RRGGBB"))


class Language(models.TextChoices):
    TETUM = "tet", "Tetun"
    PORTUGUESE = "pt", "Português"
    ENGLISH = "en", "English"
    INDONESIAN = "id", "Bahasa Indonesia"


class ClientSettings(models.Model):
    # Identitas instansi
    org_name = models.CharField(max_length=200, default="My Organization")
    short_name = models.CharField(max_length=50, blank=True)
    logo = models.FileField(
        upload_to="branding/",
        blank=True,
        validators=[FileExtensionValidator(["png", "jpg", "jpeg", "svg", "webp"])],
    )

    # Warna tema (warna status hijau/merah/kuning TIDAK di sini, itu tetap)
    primary_color = models.CharField(max_length=7, default="#2563EB", validators=[hex_color])
    secondary_color = models.CharField(max_length=7, default="#64748B", validators=[hex_color])

    # Bahasa
    default_language = models.CharField(max_length=3, choices=Language.choices, default=Language.ENGLISH)
    lang_tet = models.BooleanField("Tetun", default=True)
    lang_pt = models.BooleanField("Português", default=True)
    lang_en = models.BooleanField("English", default=True)
    lang_id = models.BooleanField("Bahasa Indonesia", default=True)

    # Modul aktif (feature flag)
    feature_overtime = models.BooleanField("Overtime", default=True)
    feature_training = models.BooleanField("Training", default=True)
    feature_recruitment = models.BooleanField("Recruitment", default=True)
    feature_kpi = models.BooleanField("KPI", default=True)
    feature_face = models.BooleanField("Facial recognition", default=False)

    class Meta:
        verbose_name = "Client settings"
        verbose_name_plural = "Client settings"

    def __str__(self):
        return self.org_name

    def clean(self):
        if not getattr(self, f"lang_{self.default_language}"):
            raise ValidationError({"default_language": _("The default language must be enabled.")})

    def save(self, *args, **kwargs):
        self.pk = 1  # selalu satu baris
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _created = cls.objects.get_or_create(pk=1)
        return obj