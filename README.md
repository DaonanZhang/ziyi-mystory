# MyStory

A personal website project with a FastAPI backend and React frontend.

## Backend (FastAPI + SQLModel + Alembic)

### Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Optional env overrides:

```bash
cd backend
cp .env.example .env
```

### Migrations

```bash
cd backend
alembic upgrade head
```

### Run

```bash
cd backend
uvicorn app.main:app --reload
```

API base path: `/api`

- Health check: `/health`
- Notes: `/api/notes`
- Albums: `/api/albums`
- Photos: `/api/photos`
- Boards: `/api/boards`
- Board items: `/api/board-items`
- Board links: `/api/board-links`

## Frontend (React + Vite)

### Setup

```bash
cd frontend
npm install
```

### Run

```bash
cd frontend
npm run dev
```

Optional API override for the frontend:

```bash
# in frontend/.env
VITE_API_URL=http://localhost:8000
```
