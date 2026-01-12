# Aria Frontend (React + Vite)

Here’s the easiest way to run Aria locally.

## Start the frontend (Terminal 1)

Open **Windows PowerShell** in the project root and run:

```powershell
cd frontend
npm ci
npm run dev
```

That starts the UI (Vite dev server). The terminal will show the local URL.

## Notes

- The frontend is configured to call the backend on the **same origin** through `/api/*`.
- In local dev, Vite proxies `/api/*` to `http://localhost:8000`.
- Changes auto-reload.
