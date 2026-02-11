from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import Column, JSON
from sqlmodel import Field, SQLModel


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class NoteBase(SQLModel):
    title: str
    content: str = ""
    theme: Optional[str] = None


class Note(NoteBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=utc_now)
    updated_at: datetime = Field(default_factory=utc_now)


class NoteCreate(NoteBase):
    pass


class NoteRead(NoteBase):
    id: int
    created_at: datetime
    updated_at: datetime


class NoteUpdate(SQLModel):
    title: Optional[str] = None
    content: Optional[str] = None
    theme: Optional[str] = None


class PostBase(SQLModel):
    category: str
    title: str
    summary: str = ""
    content: str = ""
    is_published: bool = False
    published_at: Optional[datetime] = None


class Post(PostBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=utc_now)
    updated_at: datetime = Field(default_factory=utc_now)


class PostCreate(PostBase):
    pass


class PostRead(PostBase):
    id: int
    created_at: datetime
    updated_at: datetime


class PostUpdate(SQLModel):
    category: Optional[str] = None
    title: Optional[str] = None
    summary: Optional[str] = None
    content: Optional[str] = None
    is_published: Optional[bool] = None
    published_at: Optional[datetime] = None


class AlbumBase(SQLModel):
    name: str
    description: str = ""


class Album(AlbumBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=utc_now)


class AlbumCreate(AlbumBase):
    pass


class AlbumRead(AlbumBase):
    id: int
    created_at: datetime


class AlbumUpdate(SQLModel):
    name: Optional[str] = None
    description: Optional[str] = None


class PhotoBase(SQLModel):
    album_id: Optional[int] = Field(default=None, foreign_key="album.id")
    title: str = ""
    file_path: str


class Photo(PhotoBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=utc_now)


class PhotoCreate(PhotoBase):
    pass


class PhotoRead(PhotoBase):
    id: int
    created_at: datetime


class PhotoUpdate(SQLModel):
    album_id: Optional[int] = None
    title: Optional[str] = None
    file_path: Optional[str] = None


class BoardBase(SQLModel):
    name: str
    kind: str = "chalkboard"


class Board(BoardBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=utc_now)


class BoardCreate(BoardBase):
    pass


class BoardRead(BoardBase):
    id: int
    created_at: datetime


class BoardUpdate(SQLModel):
    name: Optional[str] = None
    kind: Optional[str] = None


class BoardItemBase(SQLModel):
    board_id: int = Field(foreign_key="board.id")
    item_type: str = "text"
    content: str = ""
    x: float = 0.0
    y: float = 0.0
    rotation: float = 0.0
    width: Optional[float] = None
    height: Optional[float] = None
    color: Optional[str] = None
    meta: Optional[dict] = Field(default=None, sa_column=Column(JSON))


class BoardItem(BoardItemBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=utc_now)


class BoardItemCreate(BoardItemBase):
    pass


class BoardItemRead(BoardItemBase):
    id: int
    created_at: datetime


class BoardItemUpdate(SQLModel):
    item_type: Optional[str] = None
    content: Optional[str] = None
    x: Optional[float] = None
    y: Optional[float] = None
    rotation: Optional[float] = None
    width: Optional[float] = None
    height: Optional[float] = None
    color: Optional[str] = None
    meta: Optional[dict] = None


class BoardLinkBase(SQLModel):
    board_id: int = Field(foreign_key="board.id")
    from_item_id: int = Field(foreign_key="boarditem.id")
    to_item_id: int = Field(foreign_key="boarditem.id")
    color: str = "#d72638"


class BoardLink(BoardLinkBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=utc_now)


class BoardLinkCreate(BoardLinkBase):
    pass


class BoardLinkRead(BoardLinkBase):
    id: int
    created_at: datetime


class BoardLinkUpdate(SQLModel):
    color: Optional[str] = None
