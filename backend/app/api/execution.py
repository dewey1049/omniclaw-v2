from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from app.db.session import get_db
from app.models import Agent, Task
from app.services.routing import RoutingEngine
import uuid
from datetime import datetime

router = APIRouter()

class ExecutionRequest(BaseModel):
    team_id: Optional[str] = None
    agent_ids: List[str] = []
    goal: str
    plan: str = "balanced"
    execution_mode: str = "auto"

class TaskExecution(BaseModel):
    task_id: str
    agent_id: str
    status: str
    progress: int
    output: Optional[str] = None

execution_store = {}

@router.post("/start")
async def start_execution(request: ExecutionRequest, db: Session = Depends(get_db)):
    execution_id = str(uuid.uuid4())
    
    agents = []
    if request.agent_ids:
        for agent_id in request.agent_ids:
            agent = db.query(Agent).filter(Agent.id == uuid.UUID(agent_id)).first()
            if agent:
                agent.status = "running"
                agents.append({
                    "id": str(agent.id),
                    "name": agent.name,
                    "role": agent.role
                })
    else:
        all_agents = db.query(Agent).all()
        for agent in all_agents:
            agent.status = "running"
            agents.append({
                "id": str(agent.id),
                "name": agent.name,
                "role": agent.role
            })
    
    db.commit()
    
    task = Task(
        id=uuid.uuid4(),
        title=request.goal,
        description=f"Execution with plan: {request.plan}",
        status="in_progress",
        agent_id=uuid.UUID(agents[0]["id"]) if agents else None
    )
    db.add(task)
    db.commit()
    
    execution_store[execution_id] = {
        "id": execution_id,
        "goal": request.goal,
        "plan": request.plan,
        "execution_mode": request.execution_mode,
        "agents": agents,
        "task_id": str(task.id),
        "status": "running",
        "progress": 0,
        "started_at": datetime.utcnow().isoformat()
    }
    
    return {
        "status": "started",
        "execution_id": execution_id,
        "plan": request.plan,
        "agents": agents,
        "task_id": str(task.id)
    }

@router.post("/stop")
async def stop_execution(execution_id: str, db: Session = Depends(get_db)):
    if execution_id in execution_store:
        execution_store[execution_id]["status"] = "stopped"
        
        for agent in execution_store[execution_id]["agents"]:
            agent_obj = db.query(Agent).filter(Agent.id == uuid.UUID(agent["id"])).first()
            if agent_obj:
                agent_obj.status = "stopped"
        
        task = db.query(Task).filter(Task.id == uuid.UUID(execution_store[execution_id]["task_id"])).first()
        if task:
            task.status = "failed"
        
        db.commit()
    
    return {"status": "stopped", "execution_id": execution_id}

@router.post("/pause")
async def pause_execution(execution_id: str, db: Session = Depends(get_db)):
    if execution_id in execution_store:
        execution_store[execution_id]["status"] = "paused"
        
        for agent in execution_store[execution_id]["agents"]:
            agent_obj = db.query(Agent).filter(Agent.id == uuid.UUID(agent["id"])).first()
            if agent_obj:
                agent_obj.status = "paused"
        
        db.commit()
    
    return {"status": "paused", "execution_id": execution_id}

@router.get("/status/{execution_id}")
async def get_execution_status(execution_id: str):
    if execution_id not in execution_store:
        return {"status": "not_found", "execution_id": execution_id}
    
    exec_data = execution_store[execution_id]
    return {
        "status": exec_data["status"],
        "progress": exec_data.get("progress", 0),
        "active_agents": len([a for a in exec_data["agents"]]),
        "goal": exec_data.get("goal", ""),
        "started_at": exec_data.get("started_at")
    }

@router.get("/active")
async def get_active_executions():
    active = [e for e in execution_store.values() if e["status"] == "running"]
    return {
        "executions": active,
        "total": len(active)
    }

@router.get("/logs/{execution_id}")
async def get_execution_logs(execution_id: str):
    return {
        "execution_id": execution_id,
        "logs": [],
        "stream": f"ws://localhost:8000/ws/execution/{execution_id}"
    }

@router.post("/route")
async def get_routing_recommendation(task: dict, db: Session = Depends(get_db)):
    devices = []
    return RoutingEngine.optimize_route(task, devices)