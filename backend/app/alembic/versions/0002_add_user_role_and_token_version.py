"""Add role and token_version to user with safe backfill from is_superuser

Revision ID: 0002_add_role
Revises: 0001_initial
Create Date: 2026-11-26 10:21:00.000000
"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0002_add_role"
down_revision: Union[str, None] = "0001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add columns safely for populated databases: role starts nullable, token_version defaults to 1
    op.add_column("user", sa.Column("role", sa.String(length=32), nullable=True))
    op.add_column(
        "user",
        sa.Column("token_version", sa.Integer(), server_default="1", nullable=False),
    )

    # Backfill existing users without changing privileges:
    # is_superuser=True -> 'admin', is_superuser=False -> 'member'
    op.execute(
        sa.text(
            "UPDATE \"user\" SET role = CASE WHEN is_superuser IS TRUE THEN 'admin' ELSE 'member' END"
        )
    )

    with op.batch_alter_table("user") as batch_op:
        batch_op.alter_column(
            "role",
            existing_type=sa.String(length=32),
            nullable=False,
            server_default="member",
        )


def downgrade() -> None:
    with op.batch_alter_table("user") as batch_op:
        batch_op.drop_column("token_version")
        batch_op.drop_column("role")
