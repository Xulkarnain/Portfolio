
import logging

from app.repositories.contact import ContactRepository
from app.schemas.contact import ContactMessageCreate
from app.core.exceptions import ResourceNotFoundException
from app.services.email import send_contact_notification

logger = logging.getLogger(__name__)


class ContactService:
    def __init__(self, repository: ContactRepository):
        self.repository = repository

    # Public contact form
    def create_contact_message(self, message_data: ContactMessageCreate):
        contact_message = self.repository.create_message(message_data)

        try:
            email_sent = send_contact_notification(
                visitor_name=contact_message.visitor_name,
                visitor_email=contact_message.email,
                subject=contact_message.subject,
                message=contact_message.message,
            )

            if not email_sent:
                logger.warning(
                    "Contact message saved, but notification email was not sent."
                )

        except Exception:
            logger.exception(
                "Contact message saved, but email notification failed."
            )

        return contact_message

    # Admin: get all messages
    def get_all_messages(self, is_read: bool | None = None):
        return self.repository.get_all_messages(is_read)

    # Admin: get one message
    def get_contact_message(self, message_id: int):
        contact_message = self.repository.get_by_id(message_id)

        if contact_message is None:
            raise ResourceNotFoundException(
                "Contact message",
                message_id,
            )

        return contact_message

    # Admin: update read status
    def update_read_status(self, message_id: int, is_read: bool):
        try:
            contact_message = self.get_contact_message(message_id)

            self.repository.update_read_status(
                contact_message,
                is_read,
            )

            self.repository.db.commit()
            return self.repository.get_by_id(message_id)

        except Exception:
            self.repository.db.rollback()
            raise

    # Admin: delete message
    def delete_contact_message(self, message_id: int):
        try:
            contact_message = self.get_contact_message(message_id)

            self.repository.delete_message(contact_message)
            self.repository.db.commit()

        except Exception:
            self.repository.db.rollback()
            raise
