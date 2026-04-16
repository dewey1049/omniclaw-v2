from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
import uuid
from app.db.session import get_db
from app.models import Device

router = APIRouter()

class DeviceCreate(BaseModel):
    name: str
    provider: str  # orgo, hostinger, aws, gcp, local
    ip_address: str
    port: Optional[int] = None
    cpu_cores: Optional[int] = None
    memory_gb: Optional[float] = None

class DeviceResponse(BaseModel):
    id: str
    name: str
    provider: str
    status: str
    ip_address: str
    cpu_cores: int
    memory_gb: float
    gpu_available: bool
    cost_per_hour: float

@router.post("/connect", response_model=DeviceResponse)
async def connect_device(device: DeviceCreate, db: Session = Depends(get_db)):
    db_device = Device(
        id=uuid.uuid4(),
        name=device.name,
        provider=device.provider,
        ip_address=device.ip_address,
        port=device.port or 22,
        cpu_cores=device.cpu_cores or 4,
        memory_gb=device.memory_gb or 8.0,
        status="online",
        is_active=True
    )
    db.add(db_device)
    db.commit()
    return DeviceResponse(
        id=str(db_device.id),
        name=db_device.name,
        provider=db_device.provider,
        status=db_device.status,
        ip_address=db_device.ip_address,
        cpu_cores=db_device.cpu_cores,
        memory_gb=db_device.memory_gb,
        gpu_available=db_device.gpu_available,
        cost_per_hour=db_device.cost_per_hour
    )

@router.get("/", response_model=List[DeviceResponse])
async def list_devices(db: Session = Depends(get_db)):
    devices = db.query(Device).filter(Device.is_active == True).all()
    return [DeviceResponse(
        id=str(d.id), name=d.name, provider=d.provider, status=d.status,
        ip_address=d.ip_address, cpu_cores=d.cpu_cores, memory_gb=d.memory_gb,
        gpu_available=d.gpu_available, cost_per_hour=d.cost_per_hour
    ) for d in devices]

@router.get("/{device_id}/stats")
async def device_stats(device_id: str):
    """Get device resource stats"""
    return {"cpu": 45, "memory": 62, "disk": 38, "agents_running": 3}
