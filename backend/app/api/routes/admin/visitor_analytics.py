
from fastapi import APIRouter, Depends, Query

from app.api.dependencies import (
    get_current_admin,
    get_visitor_analytics_service,
)
from app.services.visitor_analytics import VisitorAnalyticsService
from app.schemas.visitor_analytics import VisitorAnalyticsResponse


router = APIRouter(
    prefix="/admin/analytics",
    tags=["Admin - Visitor Analytics"],
)


@router.get(
    "/visitors",
    response_model=VisitorAnalyticsResponse,
)
def get_visitor_analytics(
    days: int = Query(default=30, description="7, 30, or 90 days"),
    service: VisitorAnalyticsService = Depends(
        get_visitor_analytics_service
    ),
    _current_admin=Depends(get_current_admin),
):
    return service.get_analytics(days)
