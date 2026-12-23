
from fastapi import APIRouter, Depends, status

from app.api.dependencies import (
    get_experience_service,
    get_current_admin,
    require_admin_mutation_security,
)

from app.services.experience import ExperienceService

from app.schemas.experience import (
    AdminExperienceCreate,
    AdminExperienceUpdate,
    AdminExperienceResponse,
)

router = APIRouter(
    prefix="/admin/experiences",
    tags=["Admin Experiences"],
)


# GET all experiences

@router.get(
    "",
    response_model=list[AdminExperienceResponse],
)
def get_all_experiences(
    service: ExperienceService = Depends(get_experience_service),
    _current_admin=Depends(get_current_admin),
):
    return service.get_all_experiences()


# GET experience by ID

@router.get(
    "/{experience_id}",
    response_model=AdminExperienceResponse,
)
def get_experience(
    experience_id: int,
    service: ExperienceService = Depends(get_experience_service),
    _current_admin=Depends(get_current_admin),
):
    return service.get_experience(experience_id)


# CREATE experience

@router.post(
    "",
    response_model=AdminExperienceResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin_mutation_security)],
)
def create_experience(
    experience_data: AdminExperienceCreate,
    service: ExperienceService = Depends(get_experience_service),
    _current_admin=Depends(get_current_admin),
):
    return service.create_experience(experience_data)


# UPDATE experience

@router.put(
    "/{experience_id}",
    response_model=AdminExperienceResponse,
    dependencies=[Depends(require_admin_mutation_security)],
)
def update_experience(
    experience_id: int,
    experience_data: AdminExperienceUpdate,
    service: ExperienceService = Depends(get_experience_service),
    _current_admin=Depends(get_current_admin),
):
    return service.update_experience(
        experience_id,
        experience_data,
    )


# DELETE experience

@router.delete(
    "/{experience_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin_mutation_security)],
)
def delete_experience(
    experience_id: int,
    service: ExperienceService = Depends(get_experience_service),
    _current_admin=Depends(get_current_admin),
):
    service.delete_experience(experience_id)
    return None
