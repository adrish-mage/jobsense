from pydantic import BaseModel, Field


class JobSearchRequest(BaseModel):
    query: str = Field(min_length=2, max_length=500)
    limit: int = Field(default=10, ge=1, le=100)
    offset: int = Field(default=0, ge=0)
    remote: bool | None = None
    location: str | None = None
