from app.core.exceptions import (
    ResourceNotFoundException,
    DuplicateResourceException,
)
from app.repositories.skill import SkillRepository
from app.schemas.skill import (
    AdminSkillCreate,
    AdminSkillUpdate,
)


class SkillService:
    def __init__(self, repository: SkillRepository):
        self.repository = repository

    # Existing public API
    def get_public_skills(self):
        return self.repository.get_all_categories_with_skills()

    def get_all_categories(self):
        return self.repository.get_all_categories_with_skills()
    # Admin operations

    def get_all_skills(self):
        return self.repository.get_all_skills()

    def get_skill(self, skill_id: int):
        skill = self.repository.get_by_id(skill_id)

        if skill is None:
            raise ResourceNotFoundException("Skill", skill_id)

        return skill

    def create_skill(self, skill_data: AdminSkillCreate):
        try:
            # 1. Validate category.
            category = self.repository.get_category_by_id(
                skill_data.skill_category_id
            )

            if category is None:
                raise ResourceNotFoundException(
                    "Skill category",
                    skill_data.skill_category_id,
                )

            # 2. Check duplicate name within the category.
            existing_skill = self.repository.get_by_name_and_category(
                skill_data.name,
                skill_data.skill_category_id,
            )

            if existing_skill is not None:
                raise DuplicateResourceException(
                    "Skill",
                    "name",
                    skill_data.name,
                )

            # 3. Prepare skill columns.
            skill_fields = skill_data.model_dump()

            # 4. Create skill.
            skill = self.repository.create(skill_fields)

            # 5. Commit.
            self.repository.db.commit()

            return self.repository.get_by_id(skill.id)

        except Exception:
            self.repository.db.rollback()
            raise

    def update_skill(
        self,
        skill_id: int,
        skill_data: AdminSkillUpdate,
    ):
        try:
            # 1. Retrieve existing skill.
            skill = self.repository.get_by_id(skill_id)

            if skill is None:
                raise ResourceNotFoundException("Skill", skill_id)

            # 2. Validate requested category.
            category = self.repository.get_category_by_id(
                skill_data.skill_category_id
            )

            if category is None:
                raise ResourceNotFoundException(
                    "Skill category",
                    skill_data.skill_category_id,
                )

            # 3. Check duplicate name within the target category.
            existing_skill = self.repository.get_by_name_and_category(
                skill_data.name,
                skill_data.skill_category_id,
            )

            if (
                existing_skill is not None
                and existing_skill.id != skill_id
            ):
                raise DuplicateResourceException(
                    "Skill",
                    "name",
                    skill_data.name,
                )

            # 4. Update skill.
            skill_fields = skill_data.model_dump()

            updated_skill = self.repository.update(
                skill=skill,
                skill_data=skill_fields,
            )

            # 5. Commit.
            self.repository.db.commit()

            return self.repository.get_by_id(updated_skill.id)

        except Exception:
            self.repository.db.rollback()
            raise

    def delete_skill(self, skill_id: int) -> None:
        try:
            skill = self.repository.get_by_id(skill_id)

            if skill is None:
                raise ResourceNotFoundException("Skill", skill_id)

            self.repository.delete(skill)

            self.repository.db.commit()

        except Exception:
            self.repository.db.rollback()
            raise