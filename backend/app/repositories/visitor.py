
from sqlalchemy.orm import Session

from app.models.visitor_log import VisitorLog


class VisitorRepository:
    def __init__(self, db: Session):
        self.db = db

    def create_visitor_log(self, visitor_data: dict) -> VisitorLog:
        visitor = VisitorLog(**visitor_data)

        try:
            self.db.add(visitor)
            self.db.commit()
            self.db.refresh(visitor)
            return visitor
        except Exception:
            self.db.rollback()
            raise
