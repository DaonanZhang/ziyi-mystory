from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from ...db import get_session
from ...models.content import BoardItem, BoardItemCreate, BoardItemRead, BoardItemUpdate


router = APIRouter(prefix="/board-items", tags=["board-items"])


@router.get("/", response_model=list[BoardItemRead])
def list_board_items(
    *,
    session: Session = Depends(get_session),
    skip: int = 0,
    limit: int = 100,
    board_id: int | None = None,
):
    statement = select(BoardItem)
    if board_id is not None:
        statement = statement.where(BoardItem.board_id == board_id)
    statement = statement.offset(skip).limit(limit)
    return session.exec(statement).all()


@router.post("/", response_model=BoardItemRead, status_code=status.HTTP_201_CREATED)
def create_board_item(
    *, session: Session = Depends(get_session), board_item_in: BoardItemCreate
):
    board_item = BoardItem.model_validate(board_item_in)
    session.add(board_item)
    session.commit()
    session.refresh(board_item)
    return board_item


@router.get("/{item_id}", response_model=BoardItemRead)
def get_board_item(*, session: Session = Depends(get_session), item_id: int):
    board_item = session.get(BoardItem, item_id)
    if not board_item:
        raise HTTPException(status_code=404, detail="Board item not found")
    return board_item


@router.patch("/{item_id}", response_model=BoardItemRead)
def update_board_item(
    *,
    session: Session = Depends(get_session),
    item_id: int,
    board_item_update: BoardItemUpdate,
):
    board_item = session.get(BoardItem, item_id)
    if not board_item:
        raise HTTPException(status_code=404, detail="Board item not found")

    data = board_item_update.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(board_item, key, value)

    session.add(board_item)
    session.commit()
    session.refresh(board_item)
    return board_item


@router.delete("/{item_id}")
def delete_board_item(*, session: Session = Depends(get_session), item_id: int):
    board_item = session.get(BoardItem, item_id)
    if not board_item:
        raise HTTPException(status_code=404, detail="Board item not found")
    session.delete(board_item)
    session.commit()
    return {"ok": True}
