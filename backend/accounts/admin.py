from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    model = User
    list_display = ("id", "username", "email", "role", "phone", "department", "is_staff")
    list_filter = ("role", "is_staff", "is_superuser", "is_active")
    search_fields = ("username", "email", "phone", "department")

    fieldsets = UserAdmin.fieldsets + (
        ("Extra Information", {"fields": ("role", "phone", "department")}),
    )

    add_fieldsets = UserAdmin.add_fieldsets + (
        ("Extra Information", {"fields": ("email", "role", "phone", "department")}),
    )