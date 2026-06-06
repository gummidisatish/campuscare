from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    DepartmentViewSet,
    ComplaintViewSet,
    ComplaintStatusHistoryViewSet,
    ComplaintFeedbackViewSet,
)


router = DefaultRouter()
router.register("departments", DepartmentViewSet, basename="departments")
router.register("complaints", ComplaintViewSet, basename="complaints")
router.register("status-history", ComplaintStatusHistoryViewSet, basename="status-history")
router.register("feedback", ComplaintFeedbackViewSet, basename="feedback")


urlpatterns = [
    path("", include(router.urls)),
]