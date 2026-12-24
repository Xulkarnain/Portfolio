from fastapi import APIRouter, Depends, status

from app.api.dependencies import (
    get_post_service,
    get_current_admin,
    require_admin_mutation_security,
)
from app.services.post import PostService
from app.schemas.post import (
    AdminPostCreate,
    AdminPostUpdate,
    AdminPostResponse,
)


router = APIRouter(
    prefix="/admin/posts",
    tags=["Admin - Posts"],
)


@router.get(
    "",
    response_model=list[AdminPostResponse],
)
def get_all_posts(
    service: PostService = Depends(get_post_service),
    _current_admin=Depends(get_current_admin),
):
    return service.get_all_posts()


@router.get(
    "/{post_id}",
    response_model=AdminPostResponse,
)
def get_post(
    post_id: int,
    service: PostService = Depends(get_post_service),
    _current_admin=Depends(get_current_admin),
):
    return service.get_post(post_id)


@router.post(
    "",
    response_model=AdminPostResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin_mutation_security)],
)
def create_post(
    post_data: AdminPostCreate,
    service: PostService = Depends(get_post_service),
    _current_admin=Depends(get_current_admin),
):
    return service.create_post(post_data)


@router.put(
    "/{post_id}",
    response_model=AdminPostResponse,
    dependencies=[Depends(require_admin_mutation_security)],
)
def update_post(
    post_id: int,
    post_data: AdminPostUpdate,
    service: PostService = Depends(get_post_service),
    _current_admin=Depends(get_current_admin),
):
    return service.update_post(post_id, post_data)


@router.delete(
    "/{post_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin_mutation_security)],
)
def delete_post(
    post_id: int,
    service: PostService = Depends(get_post_service),
    _current_admin=Depends(get_current_admin),
):
    service.delete_post(post_id)
    return None