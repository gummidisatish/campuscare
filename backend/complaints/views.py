from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Department, Complaint, ComplaintStatusHistory, ComplaintFeedback
from .serializers import (
    DepartmentSerializer,
    ComplaintSerializer,
    ComplaintStatusHistorySerializer,
    ComplaintFeedbackSerializer,
)


class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all().order_by("name")
    serializer_class = DepartmentSerializer
    permission_classes = [permissions.IsAuthenticated]


class ComplaintViewSet(viewsets.ModelViewSet):
    serializer_class = ComplaintSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == "admin" or user.is_staff:
            return Complaint.objects.all().select_related(
                "student", "department"
            ).prefetch_related("status_history").order_by("-created_at")

        if user.role == "department":
            return Complaint.objects.filter(
                department__name__iexact=user.department
            ).select_related("student", "department").prefetch_related(
                "status_history"
            ).order_by("-created_at")

        return Complaint.objects.filter(
            student=user
        ).select_related("student", "department").prefetch_related(
            "status_history"
        ).order_by("-created_at")

    def perform_create(self, serializer):
        complaint = serializer.save(student=self.request.user)

        ComplaintStatusHistory.objects.create(
            complaint=complaint,
            changed_by=self.request.user,
            old_status=None,
            new_status=complaint.status,
            note="Complaint created",
        )

    def perform_update(self, serializer):
        old_complaint = self.get_object()
        old_status = old_complaint.status

        complaint = serializer.save()

        if old_status != complaint.status:
            ComplaintStatusHistory.objects.create(
                complaint=complaint,
                changed_by=self.request.user,
                old_status=old_status,
                new_status=complaint.status,
                note=complaint.admin_note,
            )

    @action(detail=False, methods=["get"])
    def stats(self, request):
        user = request.user
        queryset = self.get_queryset()

        data = {
            "total": queryset.count(),
            "pending": queryset.filter(status="pending").count(),
            "assigned": queryset.filter(status="assigned").count(),
            "in_progress": queryset.filter(status="in_progress").count(),
            "resolved": queryset.filter(status="resolved").count(),
            "rejected": queryset.filter(status="rejected").count(),
            "high_priority": queryset.filter(priority__in=["high", "urgent"]).count(),
        }

        return Response(data)


class ComplaintStatusHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ComplaintStatusHistorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ComplaintStatusHistory.objects.all().order_by("-created_at")


class ComplaintFeedbackViewSet(viewsets.ModelViewSet):
    serializer_class = ComplaintFeedbackSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == "admin" or user.is_staff:
            return ComplaintFeedback.objects.all().select_related("complaint", "student")

        return ComplaintFeedback.objects.filter(student=user).select_related(
            "complaint", "student"
        )

    def perform_create(self, serializer):
        serializer.save(student=self.request.user)