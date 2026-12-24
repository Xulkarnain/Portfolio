
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class DashboardRecentMessage(BaseModel):
    id: int
    visitor_name: str
    email: EmailStr
    subject: str | None
    is_read: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DashboardRecentPost(BaseModel):
    id: int
    title: str
    slug: str
    source: str
    published_at: datetime | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DashboardOverviewResponse(BaseModel):
    total_projects: int
    published_projects: int
    total_skills: int
    total_experiences: int
    total_education: int
    total_certifications: int
    total_blog_posts: int
    published_blog_posts: int
    total_messages: int
    unread_messages: int

    recent_messages: list[DashboardRecentMessage]
    recent_posts: list[DashboardRecentPost]
