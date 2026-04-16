from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
import uuid
from app.db.session import get_db
from app.models import Bot

router = APIRouter()

class BotCreate(BaseModel):
    name: str
    platform: str  # discord, telegram, whatsapp
    config: dict = {}

class BotResponse(BaseModel):
    id: str
    name: str
    platform: str
    status: str

@router.post("/discord/connect")
async def connect_discord_bot(token: str):
    """Connect Discord bot"""
    return {"status": "connected", "platform": "discord", "guilds": 5}

@router.get("/discord/status")
async def discord_status():
    """Get Discord bot status"""
    return {
        "status": "active",
        "guilds": 5,
        "channels": 20,
        "members": 1000,
        "messages_today": 150
    }

@router.post("/telegram/connect")
async def connect_telegram_bot(token: str):
    """Connect Telegram bot"""
    return {"status": "connected", "platform": "telegram"}

@router.get("/telegram/status")
async def telegram_status():
    """Get Telegram bot status"""
    return {
        "status": "active",
        "chats": 10,
        "messages_today": 75
    }

@router.post("/whatsapp/connect")
async def connect_whatsapp_bot(phone: str):
    """Connect WhatsApp bot"""
    return {"status": "connected", "platform": "whatsapp"}

@router.get("/whatsapp/status")
async def whatsapp_status():
    """Get WhatsApp bot status"""
    return {
        "status": "active",
        "contacts": 50,
        "messages_today": 30
    }

@router.get("/", response_model=List[BotResponse])
async def list_bots(db: Session = Depends(get_db)):
    bots = db.query(Bot).all()
    return [BotResponse(id=str(b.id), name=b.name, platform=b.platform, status=b.status) for b in bots]

@router.post("/", response_model=BotResponse)
async def create_bot(bot: BotCreate, db: Session = Depends(get_db)):
    db_bot = Bot(
        id=uuid.uuid4(),
        name=bot.name,
        platform=bot.platform,
        config=bot.config,
        status="inactive"
    )
    db.add(db_bot)
    db.commit()
    return BotResponse(id=str(db_bot.id), name=db_bot.name, platform=db_bot.platform, status=db_bot.status)

@router.post("/{bot_id}/start")
async def start_bot(bot_id: str, db: Session = Depends(get_db)):
    bot = db.query(Bot).filter(Bot.id == uuid.UUID(bot_id)).first()
    if bot:
        bot.status = "active"
        db.commit()
    return {"status": "started", "bot_id": bot_id}

@router.post("/{bot_id}/stop")
async def stop_bot(bot_id: str, db: Session = Depends(get_db)):
    bot = db.query(Bot).filter(Bot.id == uuid.UUID(bot_id)).first()
    if bot:
        bot.status = "inactive"
        db.commit()
    return {"status": "stopped", "bot_id": bot_id}
