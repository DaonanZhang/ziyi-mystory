from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from ...db import get_session
from ...models.content import Note, NoteCreate, NoteRead, NoteUpdate


router = APIRouter(prefix="/notes", tags=["notes"])


@router.get("/", response_model=list[NoteRead])
def list_notes(
    *,
    session: Session = Depends(get_session),
    skip: int = 0,
    limit: int = 50,
):
    statement = select(Note).offset(skip).limit(limit)
    return session.exec(statement).all()


@router.post("/", response_model=NoteRead, status_code=status.HTTP_201_CREATED)
def create_note(*, session: Session = Depends(get_session), note_in: NoteCreate):
    note = Note.model_validate(note_in)
    session.add(note)
    session.commit()
    session.refresh(note)
    return note


@router.get("/{note_id}", response_model=NoteRead)
def get_note(*, session: Session = Depends(get_session), note_id: int):
    note = session.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note


@router.patch("/{note_id}", response_model=NoteRead)
def update_note(
    *,
    session: Session = Depends(get_session),
    note_id: int,
    note_update: NoteUpdate,
):
    note = session.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")

    data = note_update.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(note, key, value)
    note.updated_at = datetime.now(timezone.utc)

    session.add(note)
    session.commit()
    session.refresh(note)
    return note


@router.delete("/{note_id}")
def delete_note(*, session: Session = Depends(get_session), note_id: int):
    note = session.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    session.delete(note)
    session.commit()
    return {"ok": True}
