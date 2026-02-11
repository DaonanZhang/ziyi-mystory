from fastapi import APIRouter

from .routes import (
    albums,
    board_items,
    board_links,
    boards,
    notes,
    photos,
    posts,
    uploads,
)


api_router = APIRouter(prefix="/api")

api_router.include_router(notes.router)
api_router.include_router(albums.router)
api_router.include_router(photos.router)
api_router.include_router(boards.router)
api_router.include_router(board_items.router)
api_router.include_router(board_links.router)
api_router.include_router(posts.router)
api_router.include_router(uploads.router)
