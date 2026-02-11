from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from ...db import get_session
from ...models.content import BoardLink, BoardLinkCreate, BoardLinkRead, BoardLinkUpdate


router = APIRouter(prefix="/board-links", tags=["board-links"])


@router.get("/", response_model=list[BoardLinkRead])
def list_board_links(
    *,
    session: Session = Depends(get_session),
    skip: int = 0,
    limit: int = 100,
    board_id: int | None = None,
):
    statement = select(BoardLink)
    if board_id is not None:
        statement = statement.where(BoardLink.board_id == board_id)
    statement = statement.offset(skip).limit(limit)
    return session.exec(statement).all()


@router.post("/", response_model=BoardLinkRead, status_code=status.HTTP_201_CREATED)
def create_board_link(
    *, session: Session = Depends(get_session), board_link_in: BoardLinkCreate
):
    board_link = BoardLink.model_validate(board_link_in)
    session.add(board_link)
    session.commit()
    session.refresh(board_link)
    return board_link


@router.get("/{link_id}", response_model=BoardLinkRead)
def get_board_link(*, session: Session = Depends(get_session), link_id: int):
    board_link = session.get(BoardLink, link_id)
    if not board_link:
        raise HTTPException(status_code=404, detail="Board link not found")
    return board_link


@router.patch("/{link_id}", response_model=BoardLinkRead)
def update_board_link(
    *,
    session: Session = Depends(get_session),
    link_id: int,
    board_link_update: BoardLinkUpdate,
):
    board_link = session.get(BoardLink, link_id)
    if not board_link:
        raise HTTPException(status_code=404, detail="Board link not found")

    data = board_link_update.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(board_link, key, value)

    session.add(board_link)
    session.commit()
    session.refresh(board_link)
    return board_link


@router.delete("/{link_id}")
def delete_board_link(*, session: Session = Depends(get_session), link_id: int):
    board_link = session.get(BoardLink, link_id)
    if not board_link:
        raise HTTPException(status_code=404, detail="Board link not found")
    session.delete(board_link)
    session.commit()
    return {"ok": True}
