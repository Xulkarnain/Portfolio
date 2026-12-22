
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.contact_message import ContactMessage
from app.schemas.contact import ContactMessageCreate


class ContactRepository:
    def __init__(self, db: Session):
        self.db = db

    # Public contact form
    def create_message(
        self,
        message_data: ContactMessageCreate,
    ) -> ContactMessage:
        contact_message = ContactMessage(
            visitor_name=message_data.visitor_name,
            email=str(message_data.email),
            subject=message_data.subject,
            message=message_data.message,
        )

        try:
            self.db.add(contact_message)
            self.db.commit()
            self.db.refresh(contact_message)
            return contact_message
        except Exception:
            self.db.rollback()
            raise

    # Admin: get all messages, optionally filtered
    def get_all_messages(
        self,
        is_read: bool | None = None,
    ) -> list[ContactMessage]:
        statement = select(ContactMessage)

        if is_read is not None:
            statement = statement.where(
                ContactMessage.is_read == is_read
            )

        statement = statement.order_by(
            ContactMessage.created_at.desc(),
            ContactMessage.id.desc(),
        )

        return list(self.db.scalars(statement).all())

    # Admin: get one message
    def get_by_id(self, message_id: int) -> ContactMessage | None:
        statement = select(ContactMessage).where(
            ContactMessage.id == message_id
        )
        return self.db.scalar(statement)

    # Admin: update read status
    def update_read_status(
        self,
        contact_message: ContactMessage,
        is_read: bool,
    ) -> ContactMessage:
        contact_message.is_read = is_read
        self.db.flush()
        return contact_message

    # Admin: delete message
    def delete_message(self, contact_message: ContactMessage) -> None:
        self.db.delete(contact_message)
        self.db.flush()
