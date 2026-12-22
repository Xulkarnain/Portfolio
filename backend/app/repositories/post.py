from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.post import Post
from app.models.user import User


class PostRepository:
    def __init__(self, db: Session):
        self.db = db

    # Public methods

    def get_all_published_posts(self) -> list[Post]:
        now = datetime.now(timezone.utc)

        statement = (
            select(Post)
            .where(
                Post.published_at.is_not(None),
                Post.published_at <= now,
            )
            .order_by(Post.published_at.desc())
        )

        return list(self.db.scalars(statement).all())

    def get_published_post_by_slug(self, slug: str) -> Post | None:
        now = datetime.now(timezone.utc)

        statement = select(Post).where(
            Post.slug == slug,
            Post.published_at.is_not(None),
            Post.published_at <= now,
        )

        return self.db.scalar(statement)

    # Admin methods

    def get_all_posts(self) -> list[Post]:
        statement = (
            select(Post)
            .order_by(Post.created_at.desc(), Post.id.desc())
        )
        return list(self.db.scalars(statement).all())

    def get_by_id(self, post_id: int) -> Post | None:
        statement = select(Post).where(Post.id == post_id)
        return self.db.scalar(statement)

    def get_by_slug(self, slug: str) -> Post | None:
        statement = select(Post).where(Post.slug == slug)
        return self.db.scalar(statement)

    def get_by_source_external_id(
        self,
        source: str,
        external_id: str,
    ) -> Post | None:
        statement = select(Post).where(
            Post.source == source,
            Post.external_id == external_id,
        )
        return self.db.scalar(statement)

    def get_portfolio_owner(self) -> User | None:
        statement = select(User).order_by(User.id)
        users = list(self.db.scalars(statement).all())

        if len(users) != 1:
            return None

        return users[0]

    def create(self, post_data: dict, owner_id: int) -> Post:
        post = Post(**post_data, owner_id=owner_id)
        self.db.add(post)
        self.db.flush()
        return post

    def update(self, post: Post, post_data: dict) -> Post:
        for key, value in post_data.items():
            setattr(post, key, value)

        self.db.flush()
        return post

    def delete(self, post: Post) -> None:
        self.db.delete(post)
        self.db.flush()