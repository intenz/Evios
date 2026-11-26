from fastapi import APIRouter, Depends
from sqlmodel import func, select

from app.api.deps import SessionDep, require_manager_or_admin
from app.models import Item, MetricsPublic, User, UserRole

router = APIRouter(prefix="/metrics", tags=["metrics"])


@router.get(
    "/",
    dependencies=[Depends(require_manager_or_admin)],
    response_model=MetricsPublic,
)
def read_metrics(session: SessionDep) -> MetricsPublic:
    total_users = session.exec(select(func.count()).select_from(User)).one()
    active_users = session.exec(
        select(func.count()).select_from(User).where(User.is_active == True)  # noqa: E712
    ).one()
    total_items = session.exec(select(func.count()).select_from(Item)).one()

    users_by_role = {}
    for role in UserRole:
        role_count = session.exec(
            select(func.count()).select_from(User).where(User.role == role)
        ).one()
        users_by_role[role.value] = role_count

    return MetricsPublic(
        total_users=total_users,
        active_users=active_users,
        users_by_role=users_by_role,
        total_items=total_items,
    )
