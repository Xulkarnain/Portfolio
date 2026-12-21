from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.skill import Skill
from app.models.skill_category import SkillCategory


class SkillRepository:
    def __init__(self, db: Session):
        self.db = db

    # Existing public API query
    def get_all_categories_with_skills(self) -> list[SkillCategory]:
        statement = (
            select(SkillCategory)
            .options(selectinload(SkillCategory.skills))
            .order_by(SkillCategory.display_order)
        )

        return list(self.db.scalars(statement).all())

    # Admin queries

    def get_all_skills(self) -> list[Skill]:
        statement = (
            select(Skill)
            .order_by(
                Skill.display_order,
                Skill.id,
            )
        )

        return list(self.db.scalars(statement).all())

    def get_by_id(self, skill_id: int) -> Skill | None:
        statement = select(Skill).where(Skill.id == skill_id)
        return self.db.scalar(statement)

    def get_by_name_and_category(
        self,
        name: str,
        category_id: int,
    ) -> Skill | None:
        statement = select(Skill).where(
            Skill.name == name,
            Skill.skill_category_id == category_id,
        )

        return self.db.scalar(statement)

    def get_category_by_id(
        self,
        category_id: int,
    ) -> SkillCategory | None:
        statement = select(SkillCategory).where(
            SkillCategory.id == category_id
        )

        return self.db.scalar(statement)

    def create(self, skill_data: dict) -> Skill:
        skill = Skill(**skill_data)

        self.db.add(skill)
        self.db.flush()

        return skill

    def update(
        self,
        skill: Skill,
        skill_data: dict,
    ) -> Skill:
        for field, value in skill_data.items():
            setattr(skill, field, value)

        self.db.flush()

        return skill

    def delete(self, skill: Skill) -> None:
        self.db.delete(skill)
        self.db.flush()