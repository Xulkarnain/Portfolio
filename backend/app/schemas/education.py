from datetime import date

from pydantic import BaseModel, ConfigDict


class EducationPublicResponse(BaseModel):
    institution: str
    degree: str
    field_of_study: str | None
    start_date: date
    end_date: date | None
    grade: str | None
    description: str | None
    display_order: int

    model_config = ConfigDict(from_attributes=True)


from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class EducationPublicResponse(BaseModel):
    institution: str
    degree: str
    field_of_study: str | None
    start_date: date
    end_date: date | None
    grade: str | None
    description: str | None
    display_order: int

    model_config = ConfigDict(from_attributes=True)


# Admin schemas

class AdminEducationCreate(BaseModel):
    institution: str = Field(min_length=1, max_length=200)
    degree: str = Field(min_length=1, max_length=150)
    field_of_study: str | None = Field(default=None, max_length=150)
    start_date: date
    end_date: date | None = None
    grade: str | None = Field(default=None, max_length=30)
    description: str | None = None
    display_order: int = Field(default=0, ge=0)


class AdminEducationUpdate(BaseModel):
    institution: str = Field(min_length=1, max_length=200)
    degree: str = Field(min_length=1, max_length=150)
    field_of_study: str | None = Field(max_length=150)
    start_date: date
    end_date: date | None
    grade: str | None = Field(max_length=30)
    description: str | None
    display_order: int = Field(ge=0)


class AdminEducationResponse(BaseModel):
    id: int
    institution: str
    degree: str
    field_of_study: str | None
    start_date: date
    end_date: date | None
    grade: str | None
    description: str | None
    display_order: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
