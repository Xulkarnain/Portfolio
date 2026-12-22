
from app.repositories.education import EducationRepository

from app.core.exceptions import (
    ResourceNotFoundException,
    DuplicateResourceException,
    PortfolioOwnerNotFoundException,
    InvalidInputException,
)

from app.schemas.education import (
    AdminEducationCreate,
    AdminEducationUpdate,
)


class EducationService:
    def __init__(self, repository: EducationRepository):
        self.repository = repository

    # Public operations

    def get_public_education(self):
        return self.repository.get_all_public_education()

    # Admin read operations

    def get_all_education(self):
        return self.repository.get_all_education()

    def get_education(self, education_id: int):
        education = self.repository.get_by_id(education_id)

        if education is None:
            raise ResourceNotFoundException(
                "Education",
                education_id,
            )

        return education

    # Validation

    def _validate_dates(self, start_date, end_date):
        if end_date is not None and end_date < start_date:
            raise InvalidInputException(
                "End date cannot be earlier than start date."
            )

    # Admin create

    def create_education(
        self,
        education_data: AdminEducationCreate,
    ):
        try:
            # 1. Resolve portfolio owner.
            owner = self.repository.get_portfolio_owner()

            if owner is None:
                raise PortfolioOwnerNotFoundException()

            # 2. Check duplicate institution and degree.
            existing = self.repository.get_by_institution_and_degree(
                education_data.institution,
                education_data.degree,
            )

            if existing is not None:
                raise DuplicateResourceException(
                    "Education",
                    "institution and degree",
                    f"{education_data.institution} - "
                    f"{education_data.degree}",
                )

            # 3. Validate dates.
            self._validate_dates(
                education_data.start_date,
                education_data.end_date,
            )

            # 4. Prepare data.
            education_fields = education_data.model_dump(
                mode="json"
            )

            # 5. Create.
            created_education = self.repository.create(
                education_fields,
                owner.id,
            )

            education_id = created_education.id

            self.repository.db.commit()

            return self.repository.get_by_id(education_id)

        except Exception:
            self.repository.db.rollback()
            raise

    # Admin update

    def update_education(
        self,
        education_id: int,
        education_data: AdminEducationUpdate,
    ):
        try:
            # 1. Retrieve education.
            education = self.repository.get_by_id(education_id)

            if education is None:
                raise ResourceNotFoundException(
                    "Education",
                    education_id,
                )

            # 2. Check duplicates.
            existing = self.repository.get_by_institution_and_degree(
                education_data.institution,
                education_data.degree,
            )

            if existing is not None and existing.id != education_id:
                raise DuplicateResourceException(
                    "Education",
                    "institution and degree",
                    f"{education_data.institution} - "
                    f"{education_data.degree}",
                )

            # 3. Validate dates.
            self._validate_dates(
                education_data.start_date,
                education_data.end_date,
            )

            # 4. Prepare data.
            education_fields = education_data.model_dump(
                mode="json"
            )

            # 5. Update.
            self.repository.update(
                education,
                education_fields,
            )

            self.repository.db.commit()

            return self.repository.get_by_id(education_id)

        except Exception:
            self.repository.db.rollback()
            raise

    # Admin delete

    def delete_education(self, education_id: int):
        try:
            education = self.repository.get_by_id(education_id)

            if education is None:
                raise ResourceNotFoundException(
                    "Education",
                    education_id,
                )

            self.repository.delete(education)
            self.repository.db.commit()

        except Exception:
            self.repository.db.rollback()
            raise
