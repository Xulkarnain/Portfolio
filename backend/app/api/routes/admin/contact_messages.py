
from fastapi import APIRouter, Depends, Query, status

from app.api.dependencies import (
    get_contact_service,
    get_current_admin,
    require_admin_mutation_security,
)
from app.services.contact import ContactService
from app.schemas.contact import (
    AdminContactMessageResponse,
    AdminContactMessageReadUpdate,
)

router = APIRouter(
    prefix="/admin/contact-messages",
    tags=["Admin - Contact Messages"],
)


@router.get("", response_model=list[AdminContactMessageResponse])
def get_all_messages(
    is_read: bool | None = Query(default=None),
    service: ContactService = Depends(get_contact_service),
    _current_admin=Depends(get_current_admin),
):
    return service.get_all_messages(is_read)


@router.get(
    "/{message_id}",
    response_model=AdminContactMessageResponse,
)
def get_contact_message(
    message_id: int,
    service: ContactService = Depends(get_contact_service),
    _current_admin=Depends(get_current_admin),
):
    return service.get_contact_message(message_id)


@router.patch(
    "/{message_id}/read-status",
    response_model=AdminContactMessageResponse,
    dependencies=[Depends(require_admin_mutation_security)],
)
def update_read_status(
    message_id: int,
    data: AdminContactMessageReadUpdate,
    service: ContactService = Depends(get_contact_service),
    _current_admin=Depends(get_current_admin),
):
    return service.update_read_status(message_id, data.is_read)


@router.delete(
    "/{message_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin_mutation_security)],
)
def delete_contact_message(
    message_id: int,
    service: ContactService = Depends(get_contact_service),
    _current_admin=Depends(get_current_admin),
):
    service.delete_contact_message(message_id)
    return None
