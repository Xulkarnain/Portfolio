
from app.repositories.visitor_analytics import VisitorAnalyticsRepository


class VisitorAnalyticsService:
    def __init__(self, repository: VisitorAnalyticsRepository):
        self.repository = repository

    def get_analytics(self, days: int = 30):
        if days not in (7, 30, 90):
            days = 30

        return self.repository.get_analytics(days)
