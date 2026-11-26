import uuid
from typing import Any

from fastapi import APIRouter, HTTPException, status
from sqlalchemy.orm import selectinload
from sqlmodel import func, select

from app.api.deps import CurrentUser, SessionDep
from app.models import Item, ItemCreate, ItemPublic, ItemsPublic, ItemUpdate, Message, UserRole

router = APIRouter(prefix="/items", tags=["items"])


def _to_item_public(item: Item) -> ItemPublic:
    return ItemPublic(
        id=item.id,
        title=item.title,
        description=item.description,
        owner_id=item.owner_id,
        owner_email=item.owner.email if item.owner else None,
        owner_full_name=item.owner.full_name if item.owner else None,
    )


@router.get("/", response_model=ItemsPublic)
def read_items(
    session: SessionDep, current_user: CurrentUser, skip: int = 0, limit: int = 100
) -> Any:
    if current_user.role == UserRole.ADMIN:
        count = session.exec(select(func.count()).select_from(Item)).one()
        items = session.exec(
            select(Item).options(selectinload(Item.owner)).offset(skip).limit(limit)
        ).all()
    else:
        count = session.exec(
            select(func.count())
            .select_from(Item)
            .where(Item.owner_id == current_user.id)
        ).one()
        items = session.exec(
            select(Item)
            .options(selectinload(Item.owner))
            .where(Item.owner_id == current_user.id)
            .offset(skip)
            .limit(limit)
        ).all()
    return ItemsPublic(data=[_to_item_public(item) for item in items], count=count)


@router.get("/{id}", response_model=ItemPublic)
def read_item(session: SessionDep, current_user: CurrentUser, id: uuid.UUID) -> Any:
    item = session.get(Item, id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Item not found"
        )
    if current_user.role != UserRole.ADMIN and item.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Not enough permissions"
        )
    return _to_item_public(item)


@router.post("/", response_model=ItemPublic, status_code=status.HTTP_201_CREATED)
def create_item(
    *, session: SessionDep, current_user: CurrentUser, item_in: ItemCreate
) -> Any:
    item = Item.model_validate(item_in, update={"owner_id": current_user.id})
    session.add(item)
    session.commit()
    session.refresh(item)
    return _to_item_public(item)


@router.put("/{id}", response_model=ItemPublic)
def update_item(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    id: uuid.UUID,
    item_in: ItemUpdate,
) -> Any:
    item = session.get(Item, id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Item not found"
        )
    if current_user.role != UserRole.ADMIN and item.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Not enough permissions"
        )
    update_data = item_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(item, key, value)
    session.add(item)
    session.commit()
    session.refresh(item)
    return _to_item_public(item)


@router.delete("/{id}", response_model=Message)
def delete_item(
    session: SessionDep, current_user: CurrentUser, id: uuid.UUID
) -> Any:
    item = session.get(Item, id)
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Item not found"
        )
    if current_user.role != UserRole.ADMIN and item.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Not enough permissions"
        )
    session.delete(item)
    session.commit()
    return Message(message="Item deleted successfully")
