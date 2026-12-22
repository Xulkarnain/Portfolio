
from fastapi import APIRouter, Depends, Request, status

from app.api.dependencies import get_visitor_service
from app.services.visitor import VisitorService
from app.schemas.visitor import (
    VisitorTrackRequest,
    VisitorTrackResponse,
)

router = APIRouter(
    prefix="/visitor",
    tags=["Visitor Tracking"],
)


@router.post(
    "",
    response_model=VisitorTrackResponse,
    status_code=status.HTTP_202_ACCEPTED,
)
def track_visitor(
    data: VisitorTrackRequest,
    request: Request,
    service: VisitorService = Depends(get_visitor_service),
):
    client_ip = (
        request.client.host
        if request.client is not None
        else None
    )

    service.track_page_view(
        requested_path=data.requested_path,
        ip_address=client_ip,
        user_agent=request.headers.get("user-agent"),
        referrer=request.headers.get("referer"),
    )

    return {"message": "Visitor tracked successfully"}
