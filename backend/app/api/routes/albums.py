from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from ...db import get_session
from ...models.content import Album, AlbumCreate, AlbumRead, AlbumUpdate


router = APIRouter(prefix="/albums", tags=["albums"])


@router.get("/", response_model=list[AlbumRead])
def list_albums(
    *,
    session: Session = Depends(get_session),
    skip: int = 0,
    limit: int = 50,
):
    statement = select(Album).offset(skip).limit(limit)
    return session.exec(statement).all()


@router.post("/", response_model=AlbumRead, status_code=status.HTTP_201_CREATED)
def create_album(*, session: Session = Depends(get_session), album_in: AlbumCreate):
    album = Album.model_validate(album_in)
    session.add(album)
    session.commit()
    session.refresh(album)
    return album


@router.get("/{album_id}", response_model=AlbumRead)
def get_album(*, session: Session = Depends(get_session), album_id: int):
    album = session.get(Album, album_id)
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")
    return album


@router.patch("/{album_id}", response_model=AlbumRead)
def update_album(
    *,
    session: Session = Depends(get_session),
    album_id: int,
    album_update: AlbumUpdate,
):
    album = session.get(Album, album_id)
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")

    data = album_update.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(album, key, value)

    session.add(album)
    session.commit()
    session.refresh(album)
    return album


@router.delete("/{album_id}")
def delete_album(*, session: Session = Depends(get_session), album_id: int):
    album = session.get(Album, album_id)
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")
    session.delete(album)
    session.commit()
    return {"ok": True}
