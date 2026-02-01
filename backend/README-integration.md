Backend integration notes

- Run the backend (Windows PowerShell):

```powershell
# from the repository root
Set-Location -Path 'd:\sentinelpay\backend'
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- The FastAPI app is mounted under `/api` (see `backend/app/main.py`).
- The frontend Vite dev server is configured to proxy `/api` to `http://localhost:8000` (see `sentinelpay-ops/vite.config.ts`).
- Frontend dev start (from `sentinelpay-ops`):

```powershell
Set-Location -Path 'd:\sentinelpay\sentinelpay-ops'
npm install
npm run dev
```

- Optional: set `VITE_API_URL` in `.env` if you want the frontend to call a different host (not necessary when using the Vite proxy).
