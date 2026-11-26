from typing import Optional, Tuple

from sqlmodel import Session, select

from app.core.security import get_password_hash, verify_password
from app.models import User, UserCreate, UserRole, UserUpdate


def resolve_role_and_superuser(
    role: Optional[UserRole],
    is_superuser: Optional[bool],
    default_role: UserRole = UserRole.MEMBER,
) -> Tuple[UserRole, bool]:
    """Keep `role` and `is_superuser` consistent for backward compatibility."""
    if role is not None:
        return role, role == UserRole.ADMIN
    if is_superuser is not None:
        resolved = UserRole.ADMIN if is_superuser else UserRole.MEMBER
        return resolved, is_superuser
    return default_role, default_role == UserRole.ADMIN


def get_user_by_email(*, session: Session, email: str) -> Optional[User]:
    statement = select(User).where(User.email == email)
    return session.exec(statement).first()


def create_user(*, session: Session, user_create: UserCreate) -> User:
    role, is_superuser = resolve_role_and_superuser(
        user_create.role, user_create.is_superuser
    )
    db_obj = User(
        email=user_create.email,
        full_name=user_create.full_name,
        is_active=user_create.is_active,
        role=role,
        is_superuser=is_superuser,
        hashed_password=get_password_hash(user_create.password),
    )
    session.add(db_obj)
    session.commit()
    session.refresh(db_obj)
    return db_obj


def update_user(*, session: Session, db_user: User, user_in: UserUpdate) -> User:
    user_data = user_in.model_dump(exclude_unset=True)
    access_changed = False

    if "password" in user_data:
        password = user_data.pop("password")
        if password is not None:
            db_user.hashed_password = get_password_hash(password)

    if "role" in user_data or "is_superuser" in user_data:
        new_role, new_is_superuser = resolve_role_and_superuser(
            user_data.pop("role", None),
            user_data.pop("is_superuser", None),
            default_role=db_user.role,
        )
        if new_role != db_user.role or new_is_superuser != db_user.is_superuser:
            access_changed = True
        db_user.role = new_role
        db_user.is_superuser = new_is_superuser

    if "is_active" in user_data and user_data["is_active"] != db_user.is_active:
        access_changed = True

    for key, value in user_data.items():
        setattr(db_user, key, value)

    if access_changed:
        db_user.token_version += 1

    session.add(db_user)
    session.commit()
    session.refresh(db_user)
    return db_user


def authenticate(*, session: Session, email: str, password: str) -> Optional[User]:
    db_user = get_user_by_email(session=session, email=email)
    if not db_user:
        return None
    if not verify_password(password, db_user.hashed_password):
        return None
    return db_user
