from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlmodel import Session, SQLModel, select

from ...db import get_session
from ...models.content import Post, PostCreate, PostRead, PostUpdate


class PostList(SQLModel):
    items: list[PostRead]
    total: int
    page: int
    size: int


router = APIRouter(prefix="/posts", tags=["posts"])


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


@router.get("/", response_model=PostList)
def list_posts(
    *,
    session: Session = Depends(get_session),
    category: str | None = None,
    page: int = 1,
    size: int = 10,
    published_only: bool = True,
):
    page = max(page, 1)
    size = min(max(size, 1), 50)
    offset = (page - 1) * size

    base_statement = select(Post)
    count_statement = select(func.count()).select_from(Post)

    if category is not None:
        base_statement = base_statement.where(Post.category == category)
        count_statement = count_statement.where(Post.category == category)

    if published_only:
        base_statement = base_statement.where(Post.is_published.is_(True))
        count_statement = count_statement.where(Post.is_published.is_(True))

    items = session.exec(
        base_statement.order_by(Post.published_at.desc().nullslast(), Post.created_at.desc())
        .offset(offset)
        .limit(size)
    ).all()
    total = session.exec(count_statement).one()

    return PostList(items=items, total=total, page=page, size=size)


@router.post("/", response_model=PostRead, status_code=status.HTTP_201_CREATED)
def create_post(*, session: Session = Depends(get_session), post_in: PostCreate):
    post = Post.model_validate(post_in)
    post.updated_at = _utc_now()
    if post.is_published and post.published_at is None:
        post.published_at = _utc_now()

    session.add(post)
    session.commit()
    session.refresh(post)
    return post


@router.get("/{post_id}", response_model=PostRead)
def get_post(*, session: Session = Depends(get_session), post_id: int):
    post = session.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post


@router.patch("/{post_id}", response_model=PostRead)
def update_post(
    *,
    session: Session = Depends(get_session),
    post_id: int,
    post_update: PostUpdate,
):
    post = session.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    data = post_update.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(post, key, value)

    post.updated_at = _utc_now()
    if post.is_published and post.published_at is None:
        post.published_at = _utc_now()

    session.add(post)
    session.commit()
    session.refresh(post)
    return post
