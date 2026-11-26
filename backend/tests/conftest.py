from typing import Dict, Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.pool import StaticPool
from sqlmodel import Session, SQLModel, create_engine

from app import crud
from app.core.db import get_db
from app.main import app
from app.models import UserCreate, UserRole


@pytest.fixture(name="session")
def session_fixture() -> Generator[Session, None, None]:
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        yield session


@pytest.fixture(name="client")
def client_fixture(session: Session) -> Generator[TestClient, None, None]:
    def get_session_override() -> Generator[Session, None, None]:
        yield session

    app.dependency_overrides[get_db] = get_session_override
    with TestClient(app) as client:
        yield client
    app.dependency_overrides.clear()


def get_auth_headers(client: TestClient, email: str, password: str) -> Dict[str, str]:
    resp = client.post(
        "/api/v1/login/access-token",
        data={"username": email, "password": password},
    )
    assert resp.status_code == 200, resp.text
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture(name="seeded_users")
def seeded_users_fixture(session: Session) -> Dict[str, str]:
    crud.create_user(
        session=session,
        user_create=UserCreate(
            email="admin@test.com",
            password="password123",
            role=UserRole.ADMIN,
            full_name="Admin Test",
        ),
    )
    crud.create_user(
        session=session,
        user_create=UserCreate(
            email="manager@test.com",
            password="password123",
            role=UserRole.MANAGER,
            full_name="Manager Test",
        ),
    )
    crud.create_user(
        session=session,
        user_create=UserCreate(
            email="member@test.com",
            password="password123",
            role=UserRole.MEMBER,
            full_name="Member Test",
        ),
    )
    return {
        "admin": "admin@test.com",
        "manager": "manager@test.com",
        "member": "member@test.com",
        "password": "password123",
    }
