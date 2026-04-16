from sqlalchemy import Column, String, Text, DateTime, Boolean, Integer, Float, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
from app.db.session import Base

class Agent(Base):
    __tablename__ = "agents"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    role = Column(String(255))
    system_prompt = Column(Text)
    model = Column(String(50), default="claude-sonnet-4-20250514")
    status = Column(String(20), default="idle")  # idle, running, paused, stopped
    execution_mode = Column(String(20), default="local")  # local, cloud, hybrid
    device_id = Column(UUID(as_uuid=True), ForeignKey("devices.id"))
    memory_id = Column(UUID(as_uuid=True), ForeignKey("memory.id"))
    cost_limit = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    team_id = Column(UUID(as_uuid=True), ForeignKey("teams.id"))
    team = relationship("Team", back_populates="agents")
    device = relationship("Device", back_populates="agents")
    memory = relationship("Memory", back_populates="agent")

class Team(Base):
    __tablename__ = "teams"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    goal = Column(Text)
    architecture = Column(JSON)  # Full team architecture
    status = Column(String(20), default="planning")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    agents = relationship("Agent", back_populates="team")

class Workflow(Base):
    __tablename__ = "workflows"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    definition = Column(JSON)  # DAG definition
    schedule = Column(String(100))  # Cron expression
    is_active = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Task(Base):
    __tablename__ = "tasks"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(255), nullable=False)
    description = Column(Text)
    status = Column(String(20), default="pending")  # pending, in_progress, done, failed
    agent_id = Column(UUID(as_uuid=True), ForeignKey("agents.id"))
    workflow_id = Column(UUID(as_uuid=True), ForeignKey("workflows.id"))
    priority = Column(Integer, default=0)
    cost = Column(Float, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Device(Base):
    __tablename__ = "devices"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    provider = Column(String(50))  # orgo, hostinger, aws, gcp, local
    status = Column(String(20), default="offline")
    ip_address = Column(String(50))
    port = Column(Integer)
    cpu_cores = Column(Integer)
    memory_gb = Column(Float)
    gpu_available = Column(Boolean, default=False)
    cost_per_hour = Column(Float)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Device(Base):
    __tablename__ = "devices"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    provider = Column(String(50))  # orgo, hostinger, aws, gcp, local
    status = Column(String(20), default="offline")
    ip_address = Column(String(50))
    port = Column(Integer)
    cpu_cores = Column(Integer)
    memory_gb = Column(Float)
    gpu_available = Column(Boolean, default=False)
    cost_per_hour = Column(Float)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    agents = relationship("Agent", back_populates="device")

class Memory(Base):
    __tablename__ = "memory"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    agent_id = Column(UUID(as_uuid=True), ForeignKey("agents.id"))
    type = Column(String(50))  # short_term, long_term, rag
    content = Column(Text)
    embeddings = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    agent = relationship("Agent", back_populates="memory")

class CostRecord(Base):
    __tablename__ = "costs"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    agent_id = Column(UUID(as_uuid=True), ForeignKey("agents.id"))
    task_id = Column(UUID(as_uuid=True), ForeignKey("tasks.id"))
    tokens_used = Column(Integer)
    input_tokens = Column(Integer)
    output_tokens = Column(Integer)
    cost_usd = Column(Float)
    model = Column(String(50))
    created_at = Column(DateTime, default=datetime.utcnow)
