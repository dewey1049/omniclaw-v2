from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from app.db.session import get_db
from app.models import CostRecord, Agent
from app.services.cost_engine import CostEngine
from datetime import datetime, timedelta
import uuid

router = APIRouter()

class CostPlan(BaseModel):
    name: str
    total_cost_min: float
    total_cost_expected: float
    total_cost_max: float
    agents_count: int
    model_config: str
    estimated_time: str
    quality_score: float

class CostEstimate(BaseModel):
    goal: str
    plans: List[CostPlan]

@router.post("/estimate", response_model=CostEstimate)
async def estimate_cost(goal: str, max_budget: Optional[float] = None):
    complexity = _analyze_complexity(goal)
    
    plans = [
        CostPlan(
            name="Cheapest",
            total_cost_min=round(complexity * 0.5, 2),
            total_cost_expected=round(complexity * 1.0, 2),
            total_cost_max=round(complexity * 2.0, 2),
            agents_count=2,
            model_config="claude-haiku-3-20240307",
            estimated_time=f"{int(complexity * 2)}h",
            quality_score=0.6
        ),
        CostPlan(
            name="Balanced",
            total_cost_min=round(complexity * 1.5, 2),
            total_cost_expected=round(complexity * 3.0, 2),
            total_cost_max=round(complexity * 5.0, 2),
            agents_count=4,
            model_config="claude-sonnet-4-20250514",
            estimated_time=f"{int(complexity * 1.5)}h",
            quality_score=0.8
        ),
        CostPlan(
            name="Premium",
            total_cost_min=round(complexity * 3.0, 2),
            total_cost_expected=round(complexity * 6.0, 2),
            total_cost_max=round(complexity * 10.0, 2),
            agents_count=6,
            model_config="claude-opus-4-20250514",
            estimated_time=f"{int(complexity)}h",
            quality_score=0.95
        )
    ]
    
    return CostEstimate(goal=goal, plans=plans)

@router.get("/history")
async def cost_history(agent_id: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(CostRecord)
    if agent_id:
        query = query.filter(CostRecord.agent_id == uuid.UUID(agent_id))
    
    costs = query.order_by(CostRecord.created_at.desc()).limit(100).all()
    
    total = sum(c.cost_usd for c in costs)
    
    return {
        "costs": [{
            "id": str(c.id),
            "agent_id": str(c.agent_id) if c.agent_id else None,
            "tokens_used": c.tokens_used,
            "input_tokens": c.input_tokens,
            "output_tokens": c.output_tokens,
            "cost_usd": c.cost_usd,
            "model": c.model,
            "created_at": c.created_at.isoformat() if c.created_at else None
        } for c in costs],
        "total_spent": round(total, 2)
    }

@router.get("/summary")
async def cost_summary(db: Session = Depends(get_db)):
    now = datetime.utcnow()
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    week_start = now - timedelta(days=7)
    month_start = now - timedelta(days=30)
    
    today_costs = db.query(CostRecord).filter(CostRecord.created_at >= today_start).all()
    week_costs = db.query(CostRecord).filter(CostRecord.created_at >= week_start).all()
    month_costs = db.query(CostRecord).filter(CostRecord.created_at >= month_start).all()
    
    breakdown = {}
    for c in month_costs:
        cat = c.model or "other"
        breakdown[cat] = breakdown.get(cat, 0) + c.cost_usd
    
    return {
        "today": round(sum(c.cost_usd for c in today_costs), 2),
        "week": round(sum(c.cost_usd for c in week_costs), 2),
        "month": round(sum(c.cost_usd for c in month_costs), 2),
        "breakdown": breakdown,
        "plans": CostEngine.PLANS
    }

@router.get("/optimize")
async def optimize_costs():
    return {
        "suggestions": [
            {
                "type": "model_switch",
                "message": "Switch from GPT-4 to Claude for code reviews - save ~40%",
                "potential_savings": 40.0
            },
            {
                "type": "batch_processing",
                "message": "Batch API calls during off-peak hours - save ~15%",
                "potential_savings": 15.0
            },
            {
                "type": "execution_mode",
                "message": "Move idle agents to local mode - save ~50%",
                "potential_savings": 50.0
            }
        ]
    }

def _analyze_complexity(goal: str) -> float:
    base = 5.0
    word_count = len(goal.split())
    base += word_count * 0.1
    
    complex_keywords = ["research", "analyze", "build", "system", "complex", "architecture"]
    for kw in complex_keywords:
        if kw in goal.lower():
            base += 2.0
    
    task_keywords = ["multiple", "several", "many", "team", "agents"]
    for kw in task_keywords:
        if kw in goal.lower():
            base += 3.0
    
    return base