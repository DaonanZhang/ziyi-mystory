from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from ...db import get_session
from ...models.content import Photo, PhotoCreate, PhotoRead, PhotoUpdate


router = APIRouter(prefix="/photos", tags=["photos"])


@router.get("/", response_model=list[PhotoRead])
def list_photos(
    *,
    session: Session = Depends(get_session),
    skip: int = 0,
    limit: int = 50,
    album_id: int | None = None,
):
    statement = select(Photo)
    if album_id is not None:
        statement = statement.where(Photo.album_id == album_id)
    statement = statement.offset(skip).limit(limit)
    return session.exec(statement).all()


@router.post("/", response_model=PhotoRead, status_code=status.HTTP_201_CREATED)
def create_photo(*, session: Session = Depends(get_session), photo_in: PhotoCreate):
    photo = Photo.model_validate(photo_in)
    session.add(photo)
    session.commit()
    session.refresh(photo)
    return photo


@router.get("/{photo_id}", response_model=PhotoRead)
def get_photo(*, session: Session = Depends(get_session), photo_id: int):
    photo = session.get(Photo, photo_id)
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    return photo


@router.patch("/{photo_id}", response_model=PhotoRead)
def update_photo(
    *,
    session: Session = Depends(get_session),
    photo_id: int,
    photo_update: PhotoUpdate,
):
    photo = session.get(Photo, photo_id)
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")

    data = photo_update.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(photo, key, value)

    session.add(photo)
    session.commit()
    session.refresh(photo)
    return photo


@router.delete("/{photo_id}")
def delete_photo(*, session: Session = Depends(get_session), photo_id: int):
    photo = session.get(Photo, photo_id)
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    session.delete(photo)
    session.commit()
    return {"ok": True}
