
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class BlogPostListResponse(BaseModel):
    source: str
    title: str
    slug: str
    excerpt: str | None
    cover_image_url: str | None
    published_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BlogPostDetailResponse(BlogPostListResponse):
    content: str | None
    external_url: str | None

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl


PostSource = Literal["portfolio", "devto", "medium", "linkedin"]


# Existing public schemas

class BlogPostListResponse(BaseModel):
    source: str
    title: str
    slug: str
    excerpt: str | None
    cover_image_url: str | None
    published_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BlogPostDetailResponse(BlogPostListResponse):
    content: str | None
    external_url: str | None


# Admin schemas

class AdminPostCreate(BaseModel):
    source: PostSource = "portfolio"

    external_id: str | None = Field(default=None, max_length=100)
    external_url: HttpUrl | None = None

    title: str = Field(min_length=1, max_length=250)
    slug: str = Field(
        min_length=1,
        max_length=280,
        pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$",
    )

    excerpt: str | None = Field(default=None, max_length=500)
    content: str | None = None
    cover_image_url: HttpUrl | None = None

    published_at: datetime | None = None


class AdminPostUpdate(BaseModel):
    source: PostSource

    external_id: str | None = Field(max_length=100)
    external_url: HttpUrl | None

    title: str = Field(min_length=1, max_length=250)
    slug: str = Field(
        min_length=1,
        max_length=280,
        pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$",
    )

    excerpt: str | None = Field(max_length=500)
    content: str | None
    cover_image_url: HttpUrl | None

    published_at: datetime | None


class AdminPostResponse(BaseModel):
    id: int
    owner_id: int

    source: str
    external_id: str | None
    external_url: str | None

    title: str
    slug: str
    excerpt: str | None
    content: str | None
    cover_image_url: str | None

    published_at: datetime | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)