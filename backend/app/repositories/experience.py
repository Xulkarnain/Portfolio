from app.models.skill import Skill
from app.models.user import User
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.experience import Experience


class ExperienceRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all_public_experiences(self) -> list[Experience]:
        statement = (
            select(Experience)
            .options(selectinload(Experience.skills))
            .order_by(Experience.display_order)
        )

        return list(self.db.scalars(statement).all())

    
    def get_portfolio_owner(self) -> User | None:
        statement = select(User).order_by(User.id)
        users = list(self.db.scalars(statement).all())

        if len(users) != 1:
            return None

        return users[0]

    def get_skills_by_ids(self, skill_ids: list[int]) -> list[Skill]:
        if not skill_ids:
            return []

        statement = select(Skill).where(Skill.id.in_(skill_ids))

        return list(self.db.scalars(statement).all())

    # Admin queries

    def get_all_experiences(self) -> list[Experience]:
        statement = (
            select(Experience)
            .options(selectinload(Experience.skills))
            .order_by(
                Experience.display_order,
                Experience.id,
            )
        )

        return list(self.db.scalars(statement).all())

    def get_by_id(self, experience_id: int) -> Experience | None:
        statement = (
            select(Experience)
            .options(selectinload(Experience.skills))
            .where(Experience.id == experience_id)
        )
        return self.db.scalar(statement)

    def get_by_company_and_role_title(
        self,
        company: str,
        role_title: str,
    ) -> Experience | None:
        statement = select(Experience).where(
            Experience.company == company,
            Experience.role_title == role_title,
        )

        return self.db.scalar(statement)
    def create(
        self,
        experience_data: dict,
        owner_id: int,
        skills: list[Skill],
    ) -> Experience:
        experience = Experience(
            **experience_data,
            owner_id=owner_id,
            skills=skills,
        )

        self.db.add(experience)
        self.db.flush()

        return experience

    def update(
        self,
        experience: Experience,
        experience_data: dict,
        skills: list[Skill],
    ) -> Experience:
        for key, value in experience_data.items():
            setattr(experience, key, value)

        experience.skills = skills

        self.db.flush()

        return experience

    def delete(self, experience: Experience) -> None:
        self.db.delete(experience)
        self.db.flush()

    def get_latest_experience_id(self) -> int | None:
        statement = select(Experience.id).order_by(Experience.id.desc()).limit(1)
        return self.db.scalar(statement)