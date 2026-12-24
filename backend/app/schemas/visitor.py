
from pydantic import BaseModel, Field


class VisitorTrackRequest(BaseModel):
    requested_path: str = Field(
        min_length=1,
        max_length=300,
        pattern=r"^/",
    )


class VisitorTrackResponse(BaseModel):
    message: str
