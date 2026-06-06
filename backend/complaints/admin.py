from django.contrib import admin
from .models import Department, Complaint, ComplaintStatusHistory, ComplaintFeedback


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "contact_email", "is_active", "created_at")
    search_fields = ("name", "contact_email")
    list_filter = ("is_active",)


@admin.register(Complaint)
class ComplaintAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "title",
        "student",
        "category",
        "department",
        "status",
        "priority",
        "created_at",
    )
    list_filter = ("category", "status", "priority", "department")
    search_fields = ("title", "description", "location", "student__email")
    readonly_fields = ("created_at", "updated_at", "resolved_at")


@admin.register(ComplaintStatusHistory)
class ComplaintStatusHistoryAdmin(admin.ModelAdmin):
    list_display = ("id", "complaint", "old_status", "new_status", "changed_by", "created_at")
    list_filter = ("old_status", "new_status")
    search_fields = ("complaint__title", "changed_by__email")


@admin.register(ComplaintFeedback)
class ComplaintFeedbackAdmin(admin.ModelAdmin):
    list_display = ("id", "complaint", "student", "rating", "created_at")
    list_filter = ("rating",)
    search_fields = ("complaint__title", "student__email")