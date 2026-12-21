
from app.repositories.experience import ExperienceRepository

from app.core.exceptions import (
    ResourceNotFoundException,
    DuplicateResourceException,
    PortfolioOwnerNotFoundException,
    InvalidReferenceException,
    InvalidInputException,
)

from app.schemas.experience import (
    AdminExperienceCreate,
    AdminExperienceUpdate,
)


class ExperienceService:
    def __init__(self, repository: ExperienceRepository):
        self.repository = repository

    # Public operations

    def get_public_experiences(self):
        return self.repository.get_all_public_experiences()

    # Admin read operations

    def get_all_experiences(self):
        return self.repository.get_all_experiences()

    def get_experience(self, experience_id: int):
        experience = self.repository.get_by_id(experience_id)

        if experience is None:
            raise ResourceNotFoundException("Experience", experience_id)

        return experience

    # Validation helpers

    def _validate_dates(
        self,
        start_date,
        end_date,
        is_current: bool,
    ) -> None:
        if end_date is not None and end_date < start_date:
            raise InvalidInputException(
                "End date cannot be earlier than start date."
            )

        if is_current and end_date is not None:
            raise InvalidInputException(
                "A current experience cannot have an end date."
            )

    def _get_validated_skills(self, skill_ids: list[int]):
        if len(skill_ids) != len(set(skill_ids)):
            raise InvalidInputException(
                "Duplicate skill IDs are not allowed."
            )

        skills = self.repository.get_skills_by_ids(skill_ids)

        found_ids = {skill.id for skill in skills}
        invalid_ids = sorted(set(skill_ids) - found_ids)

        if invalid_ids:
            raise InvalidReferenceException("Skill", invalid_ids)

        return skills

    # Admin create

    def create_experience(
        self,
        experience_data: AdminExperienceCreate,
    ):
        try:
            # 1. Resolve portfolio owner.
            owner = self.repository.get_portfolio_owner()

            if owner is None:
                raise PortfolioOwnerNotFoundException()

            # 2. Check duplicate company and role.
            existing_experience = (
                self.repository.get_by_company_and_role_title(
                    experience_data.company,
                    experience_data.role_title,
                )
            )

            if existing_experience is not None:
                raise DuplicateResourceException(
                    "Experience",
                    "company and role_title",
                    f"{experience_data.company} - "
                    f"{experience_data.role_title}",
                )

            # 3. Validate dates.
            self._validate_dates(
                experience_data.start_date,
                experience_data.end_date,
                experience_data.is_current,
            )

            # 4. Resolve skills.
            skills = self._get_validated_skills(
                experience_data.skill_ids
            )

            # 5. Prepare database fields.
            experience_fields = experience_data.model_dump(
                mode="json",
                exclude={"skill_ids"},
            )

            # 6. Create experience.
            created_experience = self.repository.create(
                experience_fields,
                owner.id,
                skills,
            )
            
            experience_id = created_experience.id

            self.repository.db.commit()

            return self.repository.get_by_id(experience_id)


        except Exception:
            self.repository.db.rollback()
            raise

    # Admin update

    def update_experience(
        self,
        experience_id: int,
        experience_data: AdminExperienceUpdate,
    ):
        try:
            # 1. Retrieve existing experience.
            experience = self.repository.get_by_id(experience_id)

            if experience is None:
                raise ResourceNotFoundException(
                    "Experience",
                    experience_id,
                )

            # 2. Check duplicate company and role.
            existing_experience = (
                self.repository.get_by_company_and_role_title(
                    experience_data.company,
                    experience_data.role_title,
                )
            )

            if (
                existing_experience is not None
                and existing_experience.id != experience_id
            ):
                raise DuplicateResourceException(
                    "Experience",
                    "company and role_title",
                    f"{experience_data.company} - "
                    f"{experience_data.role_title}",
                )

            # 3. Validate dates.
            self._validate_dates(
                experience_data.start_date,
                experience_data.end_date,
                experience_data.is_current,
            )

            # 4. Resolve skills.
            skills = self._get_validated_skills(
                experience_data.skill_ids
            )

            # 5. Prepare database fields.
            experience_fields = experience_data.model_dump(
                mode="json",
                exclude={"skill_ids"},
            )

            # 6. Update experience.
            self.repository.update(
                experience,
                experience_fields,
                skills,
            )

            # 7. Commit and reload.
            self.repository.db.commit()

            return self.repository.get_by_id(experience_id)

        except Exception:
            self.repository.db.rollback()
            raise

    # Admin delete

    def delete_experience(self, experience_id: int):
        try:
            experience = self.repository.get_by_id(experience_id)

            if experience is None:
                raise ResourceNotFoundException(
                    "Experience",
                    experience_id,
                )

            self.repository.delete(experience)
            self.repository.db.commit()

        except Exception:
            self.repository.db.rollback()
            raise
