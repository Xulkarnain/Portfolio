
from datetime import datetime, timedelta, timezone

from sqlalchemy import select, func, cast, Date
from sqlalchemy.orm import Session

from app.models.visitor_log import VisitorLog


class VisitorAnalyticsRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_analytics(self, days: int = 30) -> dict:
        start_date = datetime.now(timezone.utc) - timedelta(days=days)

        base_filter = VisitorLog.created_at >= start_date

        # Total page views
        total_page_views = (
            self.db.scalar(
                select(func.count(VisitorLog.id))
                .where(base_filter)
            ) or 0
        )

        # Unique visitors (excluding missing hashes)
        unique_visitors = (
            self.db.scalar(
                select(
                    func.count(
                        func.distinct(VisitorLog.ip_hash)
                    )
                ).where(
                    base_filter,
                    VisitorLog.ip_hash.is_not(None),
                )
            ) or 0
        )

        # Daily page views
        daily_statement = (
            select(
                cast(VisitorLog.created_at, Date).label("date"),
                func.count(VisitorLog.id).label("page_views"),
            )
            .where(base_filter)
            .group_by(cast(VisitorLog.created_at, Date))
            .order_by(cast(VisitorLog.created_at, Date))
        )

        daily_stats = [
            {
                "date": row.date,
                "page_views": row.page_views,
            }
            for row in self.db.execute(daily_statement)
        ]

        # Most visited pages
        popular_statement = (
            select(
                VisitorLog.requested_path,
                func.count(VisitorLog.id).label("page_views"),
            )
            .where(base_filter)
            .group_by(VisitorLog.requested_path)
            .order_by(func.count(VisitorLog.id).desc())
            .limit(10)
        )

        popular_pages = [
            {
                "requested_path": row.requested_path,
                "page_views": row.page_views,
            }
            for row in self.db.execute(popular_statement)
        ]

        # Recent visitor activity
        recent_statement = (
            select(VisitorLog)
            .where(base_filter)
            .order_by(VisitorLog.created_at.desc())
            .limit(10)
        )

        recent_visitors = list(
            self.db.scalars(recent_statement).all()
        )

        return {
            "total_page_views": total_page_views,
            "unique_visitors": unique_visitors,
            "daily_stats": daily_stats,
            "popular_pages": popular_pages,
            "recent_visitors": recent_visitors,
        }
