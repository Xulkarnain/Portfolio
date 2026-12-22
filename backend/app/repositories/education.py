
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.education import Education
from app.models.user import User


class EducationRepository:
    def __init__(self, db: Session):
        self.db = db

    # Public query

    def get_all_public_education(self) -> list[Education]:
        statement = (
            select(Education)
            .order_by(
                Education.display_order,
                Education.id,
            )
        )

        return list(self.db.scalars(statement).all())

    # Admin queries

    def get_all_education(self) -> list[Education]:
        statement = (
            select(Education)
            .order_by(
                Education.display_order,
                Education.id,
            )
        )

        return list(self.db.scalars(statement).all())

    def get_by_id(self, education_id: int) -> Education | None:
        statement = select(Education).where(
            Education.id == education_id
        )

        return self.db.scalar(statement)

    def get_by_institution_and_degree(
        self,
        institution: str,
        degree: str,
    ) -> Education | None:
        statement = select(Education).where(
            Education.institution == institution,
            Education.degree == degree,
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
        education_data: dict,
        owner_id: int,
    ) -> Education:
        education = Education(
            **education_data,
            owner_id=owner_id,
        )

        self.db.add(education)
        self.db.flush()

        return education

    def update(
        self,
        education: Education,
        education_data: dict,
    ) -> Education:
        for key, value in education_data.items():
            setattr(education, key, value)

        self.db.flush()

        return education

    def delete(self, education: Education) -> None:
        self.db.delete(education)
        self.db.flush()
