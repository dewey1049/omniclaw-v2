from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
import uuid
from app.db.session import get_db
from app.models import Workflow

router = APIRouter()

class WorkflowCreate(BaseModel):
    name: str
    definition: dict  # DAG definition
    schedule: Optional[str] = None  # Cron expression

class WorkflowResponse(BaseModel):
    id: str
    name: str
    definition: dict
    schedule: Optional[str]
    is_active: bool

@router.post("/", response_model=WorkflowResponse)
async def create_workflow(workflow: WorkflowCreate, db: Session = Depends(get_db)):
    db_workflow = Workflow(
        id=uuid.uuid4(),
        name=workflow.name,
        definition=workflow.definition,
        schedule=workflow.schedule,
        is_active=False
    )
    db.add(db_workflow)
    db.commit()
    return WorkflowResponse(
        id=str(db_workflow.id),
        name=db_workflow.name,
        definition=db_workflow.definition,
        schedule=db_workflow.schedule,
        is_active=db_workflow.is_active
    )

@router.get("/", response_model=List[WorkflowResponse])
async def list_workflows(db: Session = Depends(get_db)):
    workflows = db.query(Workflow).all()
    return [WorkflowResponse(
        id=str(w.id), name=w.name, definition=w.definition,
        schedule=w.schedule, is_active=w.is_active
    ) for w in workflows]

@router.post("/{workflow_id}/activate")
async def activate_workflow(workflow_id: str, db: Session = Depends(get_db)):
    workflow = db.query(Workflow).filter(Workflow.id == uuid.UUID(workflow_id)).first()
    if workflow:
        workflow.is_active = True
        db.commit()
    return {"status": "activated"}

@router.post("/{workflow_id}/deactivate")
async def deactivate_workflow(workflow_id: str, db: Session = Depends(get_db)):
    workflow = db.query(Workflow).filter(Workflow.id == uuid.UUID(workflow_id)).first()
    if workflow:
        workflow.is_active = False
        db.commit()
    return {"status": "deactivated"}

@router.post("/{workflow_id}/run")
async def run_workflow(workflow_id: str, db: Session = Depends(get_db)):
    workflow = db.query(Workflow).filter(Workflow.id == uuid.UUID(workflow_id)).first()
    if not workflow:
        return {"status": "error", "message": "Workflow not found"}
    
    return {
        "status": "started",
        "workflow_id": workflow_id,
        "definition": workflow.definition
    }
