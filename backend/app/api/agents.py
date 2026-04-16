from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
import uuid
from app.db.session import get_db
from app.models import Agent

router = APIRouter()

class AgentCreate(BaseModel):
    name: str
    role: Optional[str] = None
    system_prompt: Optional[str] = None
    model: str = "claude-sonnet-4-20250514"
    execution_mode: str = "local"

class AgentUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    system_prompt: Optional[str] = None
    model: Optional[str] = None
    execution_mode: Optional[str] = None

class AgentResponse(BaseModel):
    id: str
    name: str
    role: Optional[str]
    system_prompt: Optional[str]
    model: str
    status: str
    execution_mode: str
    
    class Config:
        from_attributes = True

@router.post("/", response_model=AgentResponse)
async def create_agent(agent: AgentCreate, db: Session = Depends(get_db)):
    db_agent = Agent(
        id=uuid.uuid4(),
        name=agent.name,
        role=agent.role,
        system_prompt=agent.system_prompt,
        model=agent.model,
        execution_mode=agent.execution_mode,
        status="idle"
    )
    db.add(db_agent)
    db.commit()
    db.refresh(db_agent)
    return AgentResponse(
        id=str(db_agent.id),
        name=db_agent.name,
        role=db_agent.role,
        system_prompt=db_agent.system_prompt,
        model=db_agent.model,
        status=db_agent.status,
        execution_mode=db_agent.execution_mode
    )

@router.get("/", response_model=List[AgentResponse])
async def list_agents(status: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Agent)
    if status:
        query = query.filter(Agent.status == status)
    agents = query.all()
    return [
        AgentResponse(
            id=str(a.id),
            name=a.name,
            role=a.role,
            system_prompt=a.system_prompt,
            model=a.model,
            status=a.status,
            execution_mode=a.execution_mode
        ) for a in agents
    ]

@router.get("/{agent_id}", response_model=AgentResponse)
async def get_agent(agent_id: str, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == uuid.UUID(agent_id)).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return AgentResponse(
        id=str(agent.id),
        name=agent.name,
        role=agent.role,
        system_prompt=agent.system_prompt,
        model=agent.model,
        status=agent.status,
        execution_mode=agent.execution_mode
    )

@router.post("/{agent_id}/start")
async def start_agent(agent_id: str, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == uuid.UUID(agent_id)).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    agent.status = "running"
    db.commit()
    return {"status": "started", "agent_id": agent_id}

@router.post("/{agent_id}/stop")
async def stop_agent(agent_id: str, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == uuid.UUID(agent_id)).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    agent.status = "stopped"
    db.commit()
    return {"status": "stopped", "agent_id": agent_id}

@router.post("/{agent_id}/pause")
async def pause_agent(agent_id: str, db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == uuid.UUID(agent_id)).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    agent.status = "paused"
    db.commit()
    return {"status": "paused", "agent_id": agent_id}
