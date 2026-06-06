from rest_framework import serializers
from .models import Department, Complaint, ComplaintStatusHistory, ComplaintFeedback


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = "__all__"


class ComplaintStatusHistorySerializer(serializers.ModelSerializer):
    changed_by_name = serializers.CharField(source="changed_by.username", read_only=True)

    class Meta:
        model = ComplaintStatusHistory
        fields = (
            "id",
            "old_status",
            "new_status",
            "note",
            "changed_by_name",
            "created_at",
        )


class ComplaintFeedbackSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.username", read_only=True)

    class Meta:
        model = ComplaintFeedback
        fields = (
            "id",
            "complaint",
            "student",
            "student_name",
            "rating",
            "comment",
            "created_at",
        )
        read_only_fields = ("student", "created_at")

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value

    def validate(self, data):
        request = self.context.get("request")
        complaint = data.get("complaint")

        if complaint.status != "resolved":
            raise serializers.ValidationError(
                "Feedback can be submitted only after the complaint is resolved."
            )

        if request and complaint.student != request.user:
            raise serializers.ValidationError(
                "You can give feedback only for your own complaint."
            )

        if ComplaintFeedback.objects.filter(complaint=complaint).exists():
            raise serializers.ValidationError(
                "Feedback already submitted for this complaint."
            )

        return data


class ComplaintSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.username", read_only=True)
    student_email = serializers.CharField(source="student.email", read_only=True)
    department_name = serializers.CharField(source="department.name", read_only=True)
    status_history = ComplaintStatusHistorySerializer(many=True, read_only=True)
    feedback = ComplaintFeedbackSerializer(read_only=True)

    class Meta:
        model = Complaint
        fields = (
            "id",
            "student",
            "student_name",
            "student_email",
            "department",
            "department_name",
            "title",
            "description",
            "category",
            "location",
            "image",
            "status",
            "priority",
            "admin_note",
            "status_history",
            "feedback",
            "created_at",
            "updated_at",
            "resolved_at",
        )
        read_only_fields = (
            "student",
            "created_at",
            "updated_at",
            "resolved_at",
        )