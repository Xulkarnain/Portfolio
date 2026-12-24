from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ContactMessageCreate(BaseModel):
    visitor_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    subject: str | None = Field(default=None, max_length=200)
    message: str = Field(min_length=10)


class ContactMessageCreatedResponse(BaseModel):
    message: str


from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ContactMessageCreate(BaseModel):
    visitor_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    subject: str | None = Field(default=None, max_length=200)
    message: str = Field(min_length=10)


class ContactMessageCreatedResponse(BaseModel):
    message: str


class AdminContactMessageResponse(BaseModel):
    id: int
    visitor_name: str
    email: EmailStr
    subject: str | None
    message: str
    is_read: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminContactMessageReadUpdate(BaseModel):
    is_read: bool
