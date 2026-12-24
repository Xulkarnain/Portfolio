
from datetime import datetime, timezone

from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.project import Project
from app.models.skill import Skill
from app.models.experience import Experience
from app.models.education import Education
from app.models.certification import Certification
from app.models.post import Post
from app.models.contact_message import ContactMessage


class DashboardRepository:
    def __init__(self, db: Session):
        self.db = db

    def _count(self, model, *conditions) -> int:
        statement = select(func.count()).select_from(model)

        if conditions:
            statement = statement.where(*conditions)

        return self.db.scalar(statement) or 0

    def get_overview(self) -> dict:
        now = datetime.now(timezone.utc)

        published_post_condition = (
            Post.published_at.is_not(None),
            Post.published_at <= now,
        )

        recent_messages_statement = (
            select(ContactMessage)
            .order_by(
                ContactMessage.created_at.desc(),
                ContactMessage.id.desc(),
            )
            .limit(5)
        )

        recent_posts_statement = (
            select(Post)
            .order_by(
                Post.created_at.desc(),
                Post.id.desc(),
            )
            .limit(5)
        )

        return {
            "total_projects": self._count(Project),
            "published_projects": self._count(
                Project,
                Project.is_published.is_(True),
            ),
            "total_skills": self._count(Skill),
            "total_experiences": self._count(Experience),
            "total_education": self._count(Education),
            "total_certifications": self._count(Certification),
            "total_blog_posts": self._count(Post),
            "published_blog_posts": self._count(
                Post,
                *published_post_condition,
            ),
            "total_messages": self._count(ContactMessage),
            "unread_messages": self._count(
                ContactMessage,
                ContactMessage.is_read.is_(False),
            ),
            "recent_messages": list(
                self.db.scalars(recent_messages_statement).all()
            ),
            "recent_posts": list(
                self.db.scalars(recent_posts_statement).all()
            ),
        }
