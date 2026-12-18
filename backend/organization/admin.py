from django.contrib import admin

from .models import Employee, Office, OrgUnit, Position


@admin.register(OrgUnit)
class OrgUnitAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "type", "parent", "head")
    list_filter = ("type",)
    search_fields = ("name", "code")
    autocomplete_fields = ("parent", "head")


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ("employee_no", "user", "unit", "position", "office", "supervisor", "is_active")
    list_filter = ("unit__type", "employment_type", "is_active")
    search_fields = ("employee_no", "user__username", "user__first_name", "user__last_name")
    autocomplete_fields = ("user", "unit")
    readonly_fields = ("supervisor",)


admin.site.register(Office)
admin.site.register(Position)