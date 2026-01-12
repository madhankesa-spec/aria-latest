# Aria Backend (FastAPI + Prisma)

## Run locally (simple)

Open a **new terminal** (keep the frontend terminal running) and run:

```powershell
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

> Tip: If `pip`/`uvicorn` are not found, you’re probably not in the repo virtualenv.
> In that case, activate your `.venv` first (or run the explicit `.venv\\Scripts\\uvicorn.exe` as shown below).

## Setup

1. Install dependencies into the repo virtualenv:

```powershell
cd backend
& "C:\Users\ANJANI KUMAR\CodeSpace\aria\.venv\Scripts\python.exe" -m pip install -r requirements.txt
```

1. Set `DATABASE_URL` (Postgres).

1. Generate Prisma client (Python) and create tables:

```powershell
cd backend
$env:Path = "C:\Users\ANJANI KUMAR\CodeSpace\aria\.venv\Scripts;" + $env:Path
& "C:\Users\ANJANI KUMAR\CodeSpace\aria\.venv\Scripts\prisma.exe" generate --schema prisma/schema.prisma
& "C:\Users\ANJANI KUMAR\CodeSpace\aria\.venv\Scripts\prisma.exe" db push --schema prisma/schema.prisma
```

1. Run API:

```powershell
cd backend
& "C:\Users\ANJANI KUMAR\CodeSpace\aria\.venv\Scripts\uvicorn.exe" app.main:app --reload --port 8000
```

1. Seed sample data:

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:8000/seed?clients=12"
```

## Endpoints

- `GET /clients?limit=50`
- `GET /client/name/{name}`
- `GET /client/{id}/address`
- `GET /client/address/name/{name}`
- `POST /chat/query`

