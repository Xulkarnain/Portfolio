
from fastapi import APIRouter, Depends, status

from app.api.dependencies import (
    get_certification_service,
    get_current_admin,
    require_admin_mutation_security,
)

from app.services.certification import CertificationService

from app.schemas.certification import (
    AdminCertificationCreate,
    AdminCertificationUpdate,
    AdminCertificationResponse,
)


router = APIRouter(
    prefix="/admin/certifications",
    tags=["Admin - Certifications"],
)


# GET all certifications

@router.get(
    "",
    response_model=list[AdminCertificationResponse],
)
def get_all_certifications(
    service: CertificationService = Depends(get_certification_service),
    _current_admin=Depends(get_current_admin),
):
    return service.get_all_certifications()


# GET certification by ID

@router.get(
    "/{certification_id}",
    response_model=AdminCertificationResponse,
)
def get_certification(
    certification_id: int,
    service: CertificationService = Depends(get_certification_service),
    _current_admin=Depends(get_current_admin),
):
    return service.get_certification(certification_id)


# CREATE certification

@router.post(
    "",
    response_model=AdminCertificationResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin_mutation_security)],
)
def create_certification(
    certification_data: AdminCertificationCreate,
    service: CertificationService = Depends(get_certification_service),
    _current_admin=Depends(get_current_admin),
):
    return service.create_certification(certification_data)


# UPDATE certification

@router.put(
    "/{certification_id}",
    response_model=AdminCertificationResponse,
    dependencies=[Depends(require_admin_mutation_security)],
)
def update_certification(
    certification_id: int,
    certification_data: AdminCertificationUpdate,
    service: CertificationService = Depends(get_certification_service),
    _current_admin=Depends(get_current_admin),
):
    return service.update_certification(
        certification_id,
        certification_data,
    )


# DELETE certification

@router.delete(
    "/{certification_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin_mutation_security)],
)
def delete_certification(
    certification_id: int,
    service: CertificationService = Depends(get_certification_service),
    _current_admin=Depends(get_current_admin),
):
    service.delete_certification(certification_id)
    return None
