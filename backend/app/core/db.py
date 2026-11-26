from typing import Generator
from sqlmodel import Session, create_engine

from app.core.config import settings

engine = create_engine(settings.sqlalchemy_database_uri)


def get_db() -> Generator[Session, None, None]:
    with Session(engine) as session:
        yield session
