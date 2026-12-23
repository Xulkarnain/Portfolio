
from fastapi import APIRouter, Depends, status

from app.api.dependencies import (
    get_education_service,
    get_current_admin,
    require_admin_mutation_security,
)

from app.services.education import EducationService

from app.schemas.education import (
    AdminEducationCreate,
    AdminEducationUpdate,
    AdminEducationResponse,
)


router = APIRouter(
    prefix="/admin/education",
    tags=["Admin - Education"],
)


# GET all education records

@router.get(
    "",
    response_model=list[AdminEducationResponse],
)
def get_all_education(
    service: EducationService = Depends(get_education_service),
    _current_admin=Depends(get_current_admin),
):
    return service.get_all_education()


# GET education by ID

@router.get(
    "/{education_id}",
    response_model=AdminEducationResponse,
)
def get_education(
    education_id: int,
    service: EducationService = Depends(get_education_service),
    _current_admin=Depends(get_current_admin),
):
    return service.get_education(education_id)


# CREATE education

@router.post(
    "",
    response_model=AdminEducationResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin_mutation_security)],
)
def create_education(
    education_data: AdminEducationCreate,
    service: EducationService = Depends(get_education_service),
    _current_admin=Depends(get_current_admin),
):
    return service.create_education(education_data)


# UPDATE education

@router.put(
    "/{education_id}",
    response_model=AdminEducationResponse,
    dependencies=[Depends(require_admin_mutation_security)],
)
def update_education(
    education_id: int,
    education_data: AdminEducationUpdate,
    service: EducationService = Depends(get_education_service),
    _current_admin=Depends(get_current_admin),
):
    return service.update_education(
        education_id,
        education_data,
    )


# DELETE education

@router.delete(
    "/{education_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin_mutation_security)],
)
def delete_education(
    education_id: int,
    service: EducationService = Depends(get_education_service),
    _current_admin=Depends(get_current_admin),
):
    service.delete_education(education_id)
    return None
