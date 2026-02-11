from __future__ import annotations

from sqlmodel import SQLModel, Session, create_engine

from .core.config import settings



def _is_sqlite(url: str) -> bool:
    return url.startswith("sqlite")


connect_args = {"check_same_thread": False} if _is_sqlite(settings.database_url) else {}
engine = create_engine(settings.database_url, echo=settings.sql_echo, connect_args=connect_args)


def init_db() -> None:
    # For early development; Alembic should handle migrations later.
    SQLModel.metadata.create_all(engine)



def get_session():
    with Session(engine) as session:
        yield session
