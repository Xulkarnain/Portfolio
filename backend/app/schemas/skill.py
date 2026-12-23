from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


# Public schemas

class SkillPublicResponse(BaseModel):
    name: str
    proficiency_level: str
    display_order: int

    model_config = ConfigDict(from_attributes=True)


class SkillCategoryPublicResponse(BaseModel):
    name: str
    display_order: int
    skills: list[SkillPublicResponse]

    model_config = ConfigDict(from_attributes=True)

class AdminSkillCategoryResponse(BaseModel):
    id: int
    name: str
    display_order: int

    model_config = ConfigDict(from_attributes=True)

# Admin schemas

ProficiencyLevel = Literal[
    "beginner",
    "intermediate",
    "advanced",
    "expert",
]


class AdminSkillCreate(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    skill_category_id: int
    proficiency_level: ProficiencyLevel
    display_order: int = Field(default=0, ge=0)


class AdminSkillUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    skill_category_id: int
    proficiency_level: ProficiencyLevel
    display_order: int = Field(ge=0)


class AdminSkillResponse(BaseModel):
    id: int
    name: str
    skill_category_id: int
    proficiency_level: ProficiencyLevel
    display_order: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)