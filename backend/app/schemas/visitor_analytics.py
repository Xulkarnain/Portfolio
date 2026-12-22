
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


class DailyVisitorStats(BaseModel):
    date: date
    page_views: int


class PopularPageStats(BaseModel):
    requested_path: str
    page_views: int


class RecentVisitorResponse(BaseModel):
    id: int
    requested_path: str
    device_type: str | None
    browser: str | None
    operating_system: str | None
    referrer: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class VisitorAnalyticsResponse(BaseModel):
    total_page_views: int
    unique_visitors: int
    daily_stats: list[DailyVisitorStats]
    popular_pages: list[PopularPageStats]
    recent_visitors: list[RecentVisitorResponse]
