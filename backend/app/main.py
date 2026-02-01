from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router
import threading
from app.simulator.live_stream import run_live_stream
from app.agent.agent_loop import agent_step
import time
app = FastAPI(title="SentinelPay – Agentic Payment Ops")

# Allow the frontend dev server (Vite) to access the API during development.
origins = [
    "http://localhost:8080",
    "http://127.0.0.1:8080",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API routes under /api so the frontend can proxy requests to that prefix.
app.include_router(router, prefix="/api")


@app.get("/")
def health_check():
    return {"status": "SentinelPay running"}

from app.agent.agent_loop import start_agent

@app.on_event("startup")
def startup_tasks():
    threading.Thread(target=run_live_stream, daemon=True).start()

    def agent_loop():
        while True:
            agent_step()
            time.sleep(2)

    threading.Thread(target=agent_loop, daemon=True).start()
