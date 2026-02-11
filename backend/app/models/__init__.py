"""Model package for SQLModel models.

Import model modules here so Alembic can discover metadata.
"""

from .content import (  # noqa: F401
    Album,
    Board,
    BoardItem,
    BoardLink,
    Note,
    Photo,
    Post,
)
