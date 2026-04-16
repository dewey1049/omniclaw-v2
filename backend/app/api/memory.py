from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
import uuid
from app.db.session import get_db
from app.models import Memory

router = APIRouter()

class MemoryCreate(BaseModel):
    agent_id: Optional[str] = None
    type: str  # short_term, long_term, rag
    content: str

class MemoryResponse(BaseModel):
    id: str
    agent_id: Optional[str]
    type: str
    content: str

@router.post("/", response_model=MemoryResponse)
async def create_memory(memory: MemoryCreate, db: Session = Depends(get_db)):
    db_memory = Memory(
        id=uuid.uuid4(),
        agent_id=uuid.UUID(memory.agent_id) if memory.agent_id else None,
        type=memory.type,
        content=memory.content
    )
    db.add(db_memory)
    db.commit()
    return MemoryResponse(
        id=str(db_memory.id),
        agent_id=str(db_memory.agent_id) if db_memory.agent_id else None,
        type=db_memory.type,
        content=db_memory.content
    )

@router.get("/", response_model=List[MemoryResponse])
async def list_memories(agent_id: Optional[str] = None, memory_type: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Memory)
    if agent_id:
        query = query.filter(Memory.agent_id == uuid.UUID(agent_id))
    if memory_type:
        query = query.filter(Memory.type == memory_type)
    
    memories = query.order_by(Memory.created_at.desc()).limit(100).all()
    return [MemoryResponse(
        id=str(m.id),
        agent_id=str(m.agent_id) if m.agent_id else None,
        type=m.type,
        content=m.content
    ) for m in memories]

@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    return {"status": "indexed", "document_id": str(uuid.uuid4()), "chunks": 50}

@router.post("/search")
async def search_memory(query: str, agent_id: Optional[str] = None):
    return {"results": [], "total": 0, "query": query}

@router.get("/agent/{agent_id}")
async def get_agent_memory(agent_id: str, db: Session = Depends(get_db)):
    memories = db.query(Memory).filter(Memory.agent_id == uuid.UUID(agent_id)).all()
    return {
        "short_term": [m.content for m in memories if m.type == "short_term"],
        "long_term": [m.content for m in memories if m.type == "long_term"],
        "rag": [m.content for m in memories if m.type == "rag"],
        "total": len(memories)
    }

@router.get("/stats")
async def get_memory_stats(db: Session = Depends(get_db)):
    total = db.query(Memory).count()
    by_type = {}
    for mem_type in ["short_term", "long_term", "rag"]:
        by_type[mem_type] = db.query(Memory).filter(Memory.type == mem_type).count()
    return {"total": total, "by_type": by_type}