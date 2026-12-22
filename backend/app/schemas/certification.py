
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class CertificationPublicResponse(BaseModel):
    title: str
    issuing_organization: str
    issue_date: date
    expiry_date: date | None
    credential_id: str | None
    credential_url: str | None
    description: str | None
    display_order: int

    model_config = ConfigDict(from_attributes=True)


# Admin schemas

class AdminCertificationCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    issuing_organization: str = Field(min_length=1, max_length=150)
    issue_date: date
    expiry_date: date | None = None
    credential_id: str | None = Field(default=None, max_length=150)
    credential_url: HttpUrl | None = None
    description: str | None = None
    display_order: int = Field(default=0, ge=0)


class AdminCertificationUpdate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    issuing_organization: str = Field(min_length=1, max_length=150)
    issue_date: date
    expiry_date: date | None
    credential_id: str | None = Field(max_length=150)
    credential_url: HttpUrl | None
    description: str | None
    display_order: int = Field(ge=0)


class AdminCertificationResponse(BaseModel):
    id: int
    title: str
    issuing_organization: str
    issue_date: date
    expiry_date: date | None
    credential_id: str | None
    credential_url: str | None
    description: str | None
    display_order: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
