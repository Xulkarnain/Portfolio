
from fastapi import APIRouter, Depends

from app.api.dependencies import (
    get_current_admin,
    get_dashboard_service,
)
from app.services.dashboard import DashboardService
from app.schemas.dashboard import DashboardOverviewResponse


router = APIRouter(
    prefix="/admin/dashboard",
    tags=["Admin - Dashboard"],
)


@router.get(
    "/overview",
    response_model=DashboardOverviewResponse,
)
def get_dashboard_overview(
    service: DashboardService = Depends(get_dashboard_service),
    _current_admin=Depends(get_current_admin),
):
    return service.get_overview()
