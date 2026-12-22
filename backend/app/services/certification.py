
from app.repositories.certification import CertificationRepository

from app.core.exceptions import (
    ResourceNotFoundException,
    DuplicateResourceException,
    PortfolioOwnerNotFoundException,
    InvalidInputException,
)

from app.schemas.certification import (
    AdminCertificationCreate,
    AdminCertificationUpdate,
)


class CertificationService:
    def __init__(self, repository: CertificationRepository):
        self.repository = repository

    # Public operations

    def get_public_certifications(self):
        return self.repository.get_all_public_certifications()

    # Admin read operations

    def get_all_certifications(self):
        return self.repository.get_all_certifications()

    def get_certification(self, certification_id: int):
        certification = self.repository.get_by_id(certification_id)

        if certification is None:
            raise ResourceNotFoundException(
                "Certification",
                certification_id,
            )

        return certification

    # Validation

    def _validate_dates(self, issue_date, expiry_date):
        if expiry_date is not None and expiry_date < issue_date:
            raise InvalidInputException(
                "Expiry date cannot be earlier than issue date."
            )

    # Admin create

    def create_certification(
        self,
        certification_data: AdminCertificationCreate,
    ):
        try:
            # 1. Resolve portfolio owner.
            owner = self.repository.get_portfolio_owner()

            if owner is None:
                raise PortfolioOwnerNotFoundException()

            # 2. Check duplicate certification.
            existing = self.repository.get_by_title_and_organization(
                certification_data.title,
                certification_data.issuing_organization,
            )

            if existing is not None:
                raise DuplicateResourceException(
                    "Certification",
                    "title and issuing_organization",
                    f"{certification_data.title} - "
                    f"{certification_data.issuing_organization}",
                )

            # 3. Validate dates.
            self._validate_dates(
                certification_data.issue_date,
                certification_data.expiry_date,
            )

            # 4. Prepare data.
            certification_fields = certification_data.model_dump(
                mode="json"
            )

            # 5. Create certification.
            created_certification = self.repository.create(
                certification_fields,
                owner.id,
            )

            certification_id = created_certification.id

            self.repository.db.commit()

            return self.repository.get_by_id(certification_id)

        except Exception:
            self.repository.db.rollback()
            raise

    # Admin update

    def update_certification(
        self,
        certification_id: int,
        certification_data: AdminCertificationUpdate,
    ):
        try:
            # 1. Retrieve certification.
            certification = self.repository.get_by_id(certification_id)

            if certification is None:
                raise ResourceNotFoundException(
                    "Certification",
                    certification_id,
                )

            # 2. Check duplicate certification.
            existing = self.repository.get_by_title_and_organization(
                certification_data.title,
                certification_data.issuing_organization,
            )

            if (
                existing is not None
                and existing.id != certification_id
            ):
                raise DuplicateResourceException(
                    "Certification",
                    "title and issuing_organization",
                    f"{certification_data.title} - "
                    f"{certification_data.issuing_organization}",
                )

            # 3. Validate dates.
            self._validate_dates(
                certification_data.issue_date,
                certification_data.expiry_date,
            )

            # 4. Prepare data.
            certification_fields = certification_data.model_dump(
                mode="json"
            )

            # 5. Update.
            self.repository.update(
                certification,
                certification_fields,
            )

            self.repository.db.commit()

            return self.repository.get_by_id(certification_id)

        except Exception:
            self.repository.db.rollback()
            raise

    # Admin delete

    def delete_certification(self, certification_id: int):
        try:
            certification = self.repository.get_by_id(certification_id)

            if certification is None:
                raise ResourceNotFoundException(
                    "Certification",
                    certification_id,
                )

            self.repository.delete(certification)
            self.repository.db.commit()

        except Exception:
            self.repository.db.rollback()
            raise
