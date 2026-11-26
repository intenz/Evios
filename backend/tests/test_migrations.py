import uuid
from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, text


def test_alembic_migration_preserves_existing_users(tmp_path: Path) -> None:
    db_file = tmp_path / "migration_test.db"
    db_url = f"sqlite:///{db_file}"

    backend_dir = Path(__file__).resolve().parents[1]
    alembic_cfg = Config(str(backend_dir / "alembic.ini"))
    alembic_cfg.set_main_option("script_location", str(backend_dir / "app" / "alembic"))
    alembic_cfg.set_main_option("sqlalchemy.url", db_url)

    # 1. Migrate to legacy schema (0001_initial)
    command.upgrade(alembic_cfg, "0001_initial")

    # 2. Populate database with legacy is_superuser=True and is_superuser=False users
    engine = create_engine(db_url)
    admin_id = uuid.uuid4().hex
    member_id = uuid.uuid4().hex
    with engine.begin() as conn:
        conn.execute(
            text(
                'INSERT INTO "user" (id, email, is_active, is_superuser, full_name, hashed_password) '
                "VALUES (:id, :email, :active, :superuser, :name, :pwd)"
            ),
            [
                {
                    "id": admin_id,
                    "email": "legacy_admin@example.com",
                    "active": True,
                    "superuser": True,
                    "name": "Legacy Admin",
                    "pwd": "hash",
                },
                {
                    "id": member_id,
                    "email": "legacy_user@example.com",
                    "active": True,
                    "superuser": False,
                    "name": "Legacy User",
                    "pwd": "hash",
                },
            ],
        )

    # 3. Run migration to head (0002_add_role) on populated DB
    command.upgrade(alembic_cfg, "head")

    # 4. Verify all users survived and received exact expected roles without privilege escalation
    with engine.connect() as conn:
        rows = conn.execute(
            text('SELECT email, is_superuser, role, token_version FROM "user" ORDER BY email')
        ).fetchall()

    assert len(rows) == 2
    by_email = {row[0]: row for row in rows}
    assert by_email["legacy_admin@example.com"][1] == 1  # is_superuser True
    assert by_email["legacy_admin@example.com"][2] == "admin"
    assert by_email["legacy_admin@example.com"][3] == 1

    assert by_email["legacy_user@example.com"][1] == 0  # is_superuser False
    assert by_email["legacy_user@example.com"][2] == "member"
    assert by_email["legacy_user@example.com"][3] == 1
