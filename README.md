# Real-time Collaborative Notes App

Full-stack prototype matching the provided requirements and UI mock. The project is split into two folders:

- `backend/` Express + Socket.io + Drizzle ORM + Sequelize migrations
- `frontend/` React + React Query + React Router + Tailwind (ShadCn-style components)

## Features

- JWT auth (register/login)
- Notes CRUD with sharing
- Real-time collaboration via Socket.io
- Presence (online users) per note
- Comments panel
- Version history (last 5)

## Getting started

Choose one of the following options:

1. Local development (no Docker)
2. Docker Compose (full stack in containers)

### 1) Backend

```bash
cd backend
cp .env.example .env
npm install
npm run migrate
npm run dev
```

### 2) Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173` and backend at `http://localhost:4000`.

## Notes

- Requires a running PostgreSQL database. Update `DATABASE_URL` in `backend/.env`.
- Socket.io uses `CLIENT_ORIGIN` from the backend `.env` for CORS.

## Docker

```bash
docker compose up --build
```

Services:
- Postgres on `5432`
- Backend on `4000`
- Frontend on `5173`

No local `.env` files are required for Docker because `docker-compose.yml` provides all needed environment variables.

If you need a clean DB reset:

```bash
docker compose down -v
```
