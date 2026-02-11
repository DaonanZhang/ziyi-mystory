from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from ...db import get_session
from ...models.content import Board, BoardCreate, BoardRead, BoardUpdate


router = APIRouter(prefix="/boards", tags=["boards"])


@router.get("/", response_model=list[BoardRead])
def list_boards(
    *,
    session: Session = Depends(get_session),
    skip: int = 0,
    limit: int = 50,
    kind: str | None = None,
):
    statement = select(Board)
    if kind is not None:
        statement = statement.where(Board.kind == kind)
    statement = statement.offset(skip).limit(limit)
    return session.exec(statement).all()


@router.post("/", response_model=BoardRead, status_code=status.HTTP_201_CREATED)
def create_board(*, session: Session = Depends(get_session), board_in: BoardCreate):
    board = Board.model_validate(board_in)
    session.add(board)
    session.commit()
    session.refresh(board)
    return board


@router.get("/{board_id}", response_model=BoardRead)
def get_board(*, session: Session = Depends(get_session), board_id: int):
    board = session.get(Board, board_id)
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    return board


@router.patch("/{board_id}", response_model=BoardRead)
def update_board(
    *,
    session: Session = Depends(get_session),
    board_id: int,
    board_update: BoardUpdate,
):
    board = session.get(Board, board_id)
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")

    data = board_update.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(board, key, value)

    session.add(board)
    session.commit()
    session.refresh(board)
    return board


@router.delete("/{board_id}")
def delete_board(*, session: Session = Depends(get_session), board_id: int):
    board = session.get(Board, board_id)
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    session.delete(board)
    session.commit()
    return {"ok": True}
