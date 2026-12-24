from fastapi import APIRouter, Depends, status

from app.api.dependencies import (
    get_current_admin,
    get_skill_service,
    require_admin_mutation_security,
)
from app.models.admin_user import AdminUser
from app.schemas.skill import (
    AdminSkillCreate,
    AdminSkillUpdate,
    AdminSkillResponse,
    AdminSkillCategoryResponse,
)
from app.services.skill import SkillService


router = APIRouter(
    prefix="/admin/skills",
    tags=["Admin Skills"],
)


@router.get(
    "",
    response_model=list[AdminSkillResponse],
)
def get_admin_skills(
    current_admin: AdminUser = Depends(get_current_admin),
    service: SkillService = Depends(get_skill_service),
):
    return service.get_all_skills()

@router.get(
    "/categories",
    response_model=list[AdminSkillCategoryResponse],
)
def get_admin_skill_categories(
    current_admin: AdminUser = Depends(get_current_admin),
    service: SkillService = Depends(get_skill_service),
):
    return service.get_all_categories()

@router.get(
    "/{skill_id}",
    response_model=AdminSkillResponse,
)
def get_admin_skill(
    skill_id: int,
    current_admin: AdminUser = Depends(get_current_admin),
    service: SkillService = Depends(get_skill_service),
):
    return service.get_skill(skill_id)


@router.post(
    "",
    response_model=AdminSkillResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin_mutation_security)],
)
def create_admin_skill(
    skill_data: AdminSkillCreate,
    service: SkillService = Depends(get_skill_service),
):
    return service.create_skill(skill_data)


@router.put(
    "/{skill_id}",
    response_model=AdminSkillResponse,
    dependencies=[Depends(require_admin_mutation_security)],
)
def update_admin_skill(
    skill_id: int,
    skill_data: AdminSkillUpdate,
    service: SkillService = Depends(get_skill_service),
):
    return service.update_skill(skill_id, skill_data)


@router.delete(
    "/{skill_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin_mutation_security)],
)
def delete_admin_skill(
    skill_id: int,
    service: SkillService = Depends(get_skill_service),
):
    service.delete_skill(skill_id)
