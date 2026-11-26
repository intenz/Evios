import logging

from sqlmodel import Session

from app import crud
from app.core.config import settings
from app.core.db import engine
from app.models import UserCreate, UserRole

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def init_db(session: Session) -> None:
    seed_users = [
        (settings.FIRST_SUPERUSER, settings.FIRST_SUPERUSER_PASSWORD, UserRole.ADMIN, "Admin User"),
        (settings.DEMO_MANAGER_EMAIL, settings.DEMO_MANAGER_PASSWORD, UserRole.MANAGER, "Manager User"),
        (settings.DEMO_MEMBER_EMAIL, settings.DEMO_MEMBER_PASSWORD, UserRole.MEMBER, "Member User"),
    ]
    for email, password, role, full_name in seed_users:
        user = crud.get_user_by_email(session=session, email=email)
        if not user:
            crud.create_user(
                session=session,
                user_create=UserCreate(
                    email=email,
                    password=password,
                    role=role,
                    full_name=full_name,
                ),
            )
            logger.info("Seeded %s user: %s", role.value, email)


def main() -> None:
    logger.info("Creating initial data")
    with Session(engine) as session:
        init_db(session)
    logger.info("Initial data created")


if __name__ == "__main__":
    main()
