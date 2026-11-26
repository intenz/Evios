from fastapi.testclient import TestClient
from sqlmodel import Session

from app import crud
from app.models import UserRole
from tests.conftest import get_auth_headers


def test_users_access_matrix(client: TestClient, seeded_users: dict) -> None:
    pwd = seeded_users["password"]
    admin_headers = get_auth_headers(client, seeded_users["admin"], pwd)
    manager_headers = get_auth_headers(client, seeded_users["manager"], pwd)
    member_headers = get_auth_headers(client, seeded_users["member"], pwd)

    # Admin and Manager can list users; Member gets 403
    assert client.get("/api/v1/users/", headers=admin_headers).status_code == 200
    assert client.get("/api/v1/users/", headers=manager_headers).status_code == 200
    assert client.get("/api/v1/users/", headers=member_headers).status_code == 403

    # Only Admin can create users
    new_user_payload = {
        "email": "newuser@test.com",
        "password": "password123",
        "full_name": "New User",
        "role": "member",
    }
    assert (
        client.post("/api/v1/users/", json=new_user_payload, headers=manager_headers).status_code
        == 403
    )
    assert (
        client.post("/api/v1/users/", json=new_user_payload, headers=member_headers).status_code
        == 403
    )
    create_resp = client.post(
        "/api/v1/users/", json=new_user_payload, headers=admin_headers
    )
    assert create_resp.status_code == 201
    created_id = create_resp.json()["id"]

    # Manager can view user by ID, but cannot update or delete
    assert client.get(f"/api/v1/users/{created_id}", headers=manager_headers).status_code == 200
    assert (
        client.patch(
            f"/api/v1/users/{created_id}",
            json={"role": "admin"},
            headers=manager_headers,
        ).status_code
        == 403
    )
    assert (
        client.delete(f"/api/v1/users/{created_id}", headers=manager_headers).status_code
        == 403
    )

    # Member cannot view user by ID
    assert client.get(f"/api/v1/users/{created_id}", headers=member_headers).status_code == 403

    # Admin can update role and delete
    patch_resp = client.patch(
        f"/api/v1/users/{created_id}",
        json={"role": "manager"},
        headers=admin_headers,
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["role"] == "manager"
    assert patch_resp.json()["is_superuser"] is False

    del_resp = client.delete(f"/api/v1/users/{created_id}", headers=admin_headers)
    assert del_resp.status_code == 200


def test_metrics_access_control(client: TestClient, seeded_users: dict) -> None:
    pwd = seeded_users["password"]
    admin_headers = get_auth_headers(client, seeded_users["admin"], pwd)
    manager_headers = get_auth_headers(client, seeded_users["manager"], pwd)
    member_headers = get_auth_headers(client, seeded_users["member"], pwd)

    admin_resp = client.get("/api/v1/metrics/", headers=admin_headers)
    assert admin_resp.status_code == 200
    assert admin_resp.json()["total_users"] == 3

    manager_resp = client.get("/api/v1/metrics/", headers=manager_headers)
    assert manager_resp.status_code == 200

    member_resp = client.get("/api/v1/metrics/", headers=member_headers)
    assert member_resp.status_code == 403


def test_member_profile_and_no_self_escalation(
    client: TestClient, seeded_users: dict
) -> None:
    pwd = seeded_users["password"]
    member_headers = get_auth_headers(client, seeded_users["member"], pwd)

    me_resp = client.get("/api/v1/users/me", headers=member_headers)
    assert me_resp.status_code == 200
    assert me_resp.json()["role"] == "member"

    # Attempt to pass role/is_superuser in /users/me must not escalate privileges
    update_resp = client.patch(
        "/api/v1/users/me",
        json={"full_name": "Updated Member", "role": "admin", "is_superuser": True},
        headers=member_headers,
    )
    assert update_resp.status_code == 200
    data = update_resp.json()
    assert data["full_name"] == "Updated Member"
    assert data["role"] == "member"
    assert data["is_superuser"] is False


def test_session_invalidated_on_role_or_status_change(
    client: TestClient, session: Session, seeded_users: dict
) -> None:
    pwd = seeded_users["password"]
    admin_headers = get_auth_headers(client, seeded_users["admin"], pwd)
    manager_headers = get_auth_headers(client, seeded_users["manager"], pwd)

    # Manager session works initially
    assert client.get("/api/v1/metrics/", headers=manager_headers).status_code == 200

    manager = crud.get_user_by_email(session=session, email=seeded_users["manager"])
    assert manager is not None

    # Admin downgrades manager -> member
    resp = client.patch(
        f"/api/v1/users/{manager.id}",
        json={"role": UserRole.MEMBER.value},
        headers=admin_headers,
    )
    assert resp.status_code == 200

    # Existing manager JWT must immediately be rejected (401)
    assert client.get("/api/v1/metrics/", headers=manager_headers).status_code == 401
    assert client.get("/api/v1/users/me", headers=manager_headers).status_code == 401

    # Re-logging in works, but now enforces member restrictions (403 on metrics)
    new_headers = get_auth_headers(client, seeded_users["manager"], pwd)
    assert client.get("/api/v1/users/me", headers=new_headers).status_code == 200
    assert client.get("/api/v1/metrics/", headers=new_headers).status_code == 403

    # Admin deactivates user -> existing session immediately rejected
    resp = client.patch(
        f"/api/v1/users/{manager.id}",
        json={"is_active": False},
        headers=admin_headers,
    )
    assert resp.status_code == 200
    assert client.get("/api/v1/users/me", headers=new_headers).status_code == 401


def test_admin_cannot_demote_or_delete_self(
    client: TestClient, session: Session, seeded_users: dict
) -> None:
    pwd = seeded_users["password"]
    admin_headers = get_auth_headers(client, seeded_users["admin"], pwd)
    admin = crud.get_user_by_email(session=session, email=seeded_users["admin"])
    assert admin is not None

    assert (
        client.patch(
            f"/api/v1/users/{admin.id}",
            json={"role": "member"},
            headers=admin_headers,
        ).status_code
        == 400
    )
    assert (
        client.patch(
            f"/api/v1/users/{admin.id}",
            json={"is_active": False},
            headers=admin_headers,
        ).status_code
        == 400
    )
    assert client.delete(f"/api/v1/users/{admin.id}", headers=admin_headers).status_code == 403
