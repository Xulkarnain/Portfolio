from app.core.exceptions import (
    DuplicateResourceException,
    PortfolioOwnerNotFoundException,
    ResourceNotFoundException,
)
from app.repositories.post import PostRepository


class PostService:
    def __init__(self, repository: PostRepository):
        self.repository = repository

    # Public methods

    def get_public_posts(self):
        return self.repository.get_all_published_posts()

    def get_public_post(self, slug: str):
        post = self.repository.get_published_post_by_slug(slug)

        if post is None:
            raise ResourceNotFoundException("Post", slug)

        return post

    # Admin methods

    def get_all_posts(self):
        return self.repository.get_all_posts()

    def get_post(self, post_id: int):
        post = self.repository.get_by_id(post_id)

        if post is None:
            raise ResourceNotFoundException("Post", post_id)

        return post

    def _prepare_post_data(self, post_data):
        data = post_data.model_dump(mode="python")

        # Convert Pydantic URL objects into strings for SQLAlchemy.
        for field in ("external_url", "cover_image_url"):
            if data[field] is not None:
                data[field] = str(data[field])

        return data

    def _validate_duplicates(self, post_data, current_post_id=None):
        existing_slug = self.repository.get_by_slug(post_data.slug)

        if existing_slug is not None and existing_slug.id != current_post_id:
            raise DuplicateResourceException(
                "Post",
                "slug",
                post_data.slug,
            )

        if post_data.external_id is not None:
            existing_external = (
                self.repository.get_by_source_external_id(
                    post_data.source,
                    post_data.external_id,
                )
            )

            if (
                existing_external is not None
                and existing_external.id != current_post_id
            ):
                raise DuplicateResourceException(
                    "Post",
                    "source and external_id",
                    f"{post_data.source} - {post_data.external_id}",
                )

    def create_post(self, post_data):
        try:
            owner = self.repository.get_portfolio_owner()

            if owner is None:
                raise PortfolioOwnerNotFoundException()

            self._validate_duplicates(post_data)

            data = self._prepare_post_data(post_data)

            created_post = self.repository.create(data, owner.id)
            post_id = created_post.id

            self.repository.db.commit()

            return self.repository.get_by_id(post_id)

        except Exception:
            self.repository.db.rollback()
            raise

    def update_post(self, post_id: int, post_data):
        try:
            post = self.repository.get_by_id(post_id)

            if post is None:
                raise ResourceNotFoundException("Post", post_id)

            self._validate_duplicates(post_data, current_post_id=post_id)

            data = self._prepare_post_data(post_data)

            self.repository.update(post, data)
            self.repository.db.commit()

            return self.repository.get_by_id(post_id)

        except Exception:
            self.repository.db.rollback()
            raise

    def delete_post(self, post_id: int):
        try:
            post = self.repository.get_by_id(post_id)

            if post is None:
                raise ResourceNotFoundException("Post", post_id)

            self.repository.delete(post)
            self.repository.db.commit()

        except Exception:
            self.repository.db.rollback()
            raise