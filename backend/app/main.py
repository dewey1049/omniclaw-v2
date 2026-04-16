from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import asyncio
from app.api import agents, teams, workflows, execution, costs, devices, bots, memory, openclaw
from app.core.config import settings
from app.db.session import init_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield

app = FastAPI(
    title="Omniclaw API",
    description="AI Agent Mission Control Dashboard",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(agents.router, prefix="/api/agents", tags=["Agents"])
app.include_router(teams.router, prefix="/api/teams", tags=["Teams"])
app.include_router(workflows.router, prefix="/api/workflows", tags=["Workflows"])
app.include_router(execution.router, prefix="/api/execution", tags=["Execution"])
app.include_router(costs.router, prefix="/api/costs", tags=["Costs"])
app.include_router(devices.router, prefix="/api/devices", tags=["Devices"])
app.include_router(bots.router, prefix="/api/bots", tags=["Bots"])
app.include_router(memory.router, prefix="/api/memory", tags=["Memory"])
app.include_router(openclaw.router, prefix="/api/openclaw", tags=["OpenClaw"])

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "omniclaw"}

@app.websocket("/ws/{session_id}")
async def websocket_endpoint(websocket: WebSocket, session_id: str):
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            await websocket.send_text(f"Echo: {data}")
    except WebSocketDisconnect:
        pass
