from django.contrib import admin

from .models import ClientSettings


@admin.register(ClientSettings)
class ClientSettingsAdmin(admin.ModelAdmin):
    fieldsets = (
        ("Identity", {"fields": ("org_name", "short_name", "logo")}),
        ("Theme colors", {"fields": ("primary_color", "secondary_color")}),
        ("Languages", {"fields": ("default_language", "lang_tet", "lang_pt", "lang_en", "lang_id")}),
        ("Modules", {"fields": ("feature_overtime", "feature_training", "feature_recruitment", "feature_kpi", "feature_face")}),
    )

    def has_add_permission(self, request):
        return not ClientSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False