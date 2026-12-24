from datetime import date

from pydantic import BaseModel, ConfigDict
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, HttpUrl
from datetime import date, datetime

class ExperienceSkillPublicResponse(BaseModel):
    name: str
    proficiency_level: str

    model_config = ConfigDict(from_attributes=True)

class ExperiencePublicResponse(BaseModel):
    company: str
    role_title: str
    employment_type: str | None
    location: str | None
    description: str | None
    start_date: date
    end_date: date | None
    is_current: bool
    external_url: str | None
    display_order: int
    skills: list[ExperienceSkillPublicResponse]

    model_config = ConfigDict(from_attributes=True)

EmploymentType = Literal[
    "full_time",
    "part_time",
    "contract",
    "internship",
    "freelance",
]

class AdminExperienceCreate(BaseModel):
    company: str = Field(min_length=1, max_length=150)
    role_title: str = Field(min_length=1, max_length=150)
    employment_type: EmploymentType | None = None
    location: str | None = Field(default=None, max_length=150)
    description: str | None = None
    start_date: date
    end_date: date | None = None
    is_current: bool = False
    external_url: HttpUrl | None = None
    display_order: int = Field(default=0, ge=0)
    skill_ids: list[int] = Field(default_factory=list)


class AdminExperienceUpdate(BaseModel):
    company: str = Field(min_length=1, max_length=150)
    role_title: str = Field(min_length=1, max_length=150)
    employment_type: EmploymentType | None
    location: str | None
    description: str | None
    start_date: date
    end_date: date | None
    is_current: bool
    external_url: HttpUrl | None
    display_order: int = Field(ge=0)
    skill_ids: list[int]


class AdminExperienceResponse(BaseModel):
    id: int
    company: str
    role_title: str
    employment_type: str | None
    location: str | None
    description: str | None
    start_date: date
    end_date: date | None
    is_current: bool
    external_url: str | None
    display_order: int
    skills: list[ExperienceSkillPublicResponse]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)