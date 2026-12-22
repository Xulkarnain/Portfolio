
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.certification import Certification
from app.models.user import User


class CertificationRepository:
    def __init__(self, db: Session):
        self.db = db

    # Public query

    def get_all_public_certifications(self) -> list[Certification]:
        statement = (
            select(Certification)
            .order_by(
                Certification.display_order,
                Certification.id,
            )
        )

        return list(self.db.scalars(statement).all())

    # Admin queries

    def get_all_certifications(self) -> list[Certification]:
        statement = (
            select(Certification)
            .order_by(
                Certification.display_order,
                Certification.id,
            )
        )

        return list(self.db.scalars(statement).all())

    def get_by_id(self, certification_id: int) -> Certification | None:
        statement = select(Certification).where(
            Certification.id == certification_id
        )

        return self.db.scalar(statement)

    def get_by_title_and_organization(
        self,
        title: str,
        issuing_organization: str,
    ) -> Certification | None:
        statement = select(Certification).where(
            Certification.title == title,
            Certification.issuing_organization == issuing_organization,
        )

        return self.db.scalar(statement)

    # Relationship helper

    def get_portfolio_owner(self) -> User | None:
        statement = select(User).order_by(User.id)
        users = list(self.db.scalars(statement).all())

        if len(users) != 1:
            return None

        return users[0]

    # CRUD operations

    def create(
        self,
        certification_data: dict,
        owner_id: int,
    ) -> Certification:
        certification = Certification(
            **certification_data,
            owner_id=owner_id,
        )

        self.db.add(certification)
        self.db.flush()

        return certification

    def update(
        self,
        certification: Certification,
        certification_data: dict,
    ) -> Certification:
        for key, value in certification_data.items():
            setattr(certification, key, value)

        self.db.flush()

        return certification

    def delete(self, certification: Certification) -> None:
        self.db.delete(certification)
        self.db.flush()
