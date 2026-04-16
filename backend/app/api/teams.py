from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
import uuid
from app.db.session import get_db
from app.models import Team, Agent
from app.services.team_builder import TeamBuilder

router = APIRouter()

class TeamMember(BaseModel):
    name: str
    role: str
    system_prompt: str
    model: str
    responsibilities: List[str]

class TeamArchitecture(BaseModel):
    goal: str
    members: List[TeamMember]
    mece_tree: dict  # MECE task decomposition
    workflow_dag: dict  # Directed acyclic graph
    communication_plan: List[dict]

class TeamCreate(BaseModel):
    name: str
    goal: str

class TeamResponse(BaseModel):
    id: str
    name: str
    goal: str
    architecture: dict
    status: str

@router.post("/generate", response_model=TeamResponse)
async def generate_team(name: str, goal: str, architecture: Optional[str] = None, db: Session = Depends(get_db)):
    """
    One-Click Team Builder: Generate full agent team from natural language goal
    """
    team_architecture = TeamBuilder.build_team(name, goal, architecture)
    
    db_team = Team(
        id=uuid.uuid4(),
        name=team_architecture["name"],
        goal=team_architecture["goal"],
        architecture=team_architecture,
        status="planning"
    )
    db.add(db_team)
    db.commit()
    db.refresh(db_team)
    
    return TeamResponse(
        id=str(db_team.id),
        name=db_team.name,
        goal=db_team.goal,
        architecture=db_team.architecture,
        status=db_team.status
    )

@router.post("/{team_id}/deploy")
async def deploy_team(team_id: str, db: Session = Depends(get_db)):
    """Deploy a team by creating all its agents"""
    team = db.query(Team).filter(Team.id == uuid.UUID(team_id)).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    
    agents_created = []
    for agent_config in team.architecture.get("agents", []):
        agent = Agent(
            id=uuid.uuid4(),
            name=agent_config.get("name", "Agent"),
            role=agent_config.get("role"),
            system_prompt=agent_config.get("system_prompt"),
            model=agent_config.get("model", "claude-sonnet-4-20250514"),
            execution_mode=agent_config.get("execution_mode", "local"),
            status="idle",
            team_id=team.id
        )
        db.add(agent)
        agents_created.append(str(agent.id))
    
    team.status = "deployed"
    db.commit()
    
    return {"team_id": team_id, "agents_created": len(agents_created), "agent_ids": agents_created}

@router.get("/cost-estimate")
async def estimate_team_cost(architecture: str = None, plan: str = "balanced"):
    """Get cost estimate for a team architecture"""
    if architecture and architecture in TeamBuilder.ARCHITECTURES:
        arch = TeamBuilder.ARCHITECTURES[architecture]
    else:
        arch = {"name": "Custom", "agents": ["builder", "reviewer"]}
    
    estimate = TeamBuilder.estimate_cost({"total_agents": len(arch.get("agents", 2))}, plan)
    return estimate

@router.get("/", response_model=List[TeamResponse])
async def list_teams(db: Session = Depends(get_db)):
    teams = db.query(Team).all()
    return [
        TeamResponse(
            id=str(t.id),
            name=t.name,
            goal=t.goal,
            architecture=t.architecture,
            status=t.status
        ) for t in teams
    ]

def _analyze_goal_and_create_team(goal: str) -> List[TeamMember]:
    """Analyze goal and create appropriate team members"""
    members = []
    
    # Default team structure based on goal analysis
    members.append(TeamMember(
        name="Coordinator",
        role="Lead Coordinator",
        system_prompt="You are the lead coordinator. Orchestrate all agents, manage handoffs, and ensure quality.",
        model="claude-sonnet-4-20250514",
        responsibilities=["task_distribution", "quality_control", "coordination"]
    ))
    
    # Add specialized agents based on goal type
    if any(kw in goal.lower() for kw in ["code", "develop", "build", "create"]):
        members.append(TeamMember(
            name="Builder",
            role="Code Builder",
            system_prompt="You write high-quality code. Implement features following best practices.",
            model="claude-sonnet-4-20250514",
            responsibilities=["code_generation", "implementation", "testing"]
        ))
        members.append(TeamMember(
            name="Reviewer",
            role="Code Reviewer",
            system_prompt="You review code for quality, security, and best practices.",
            model="claude-sonnet-4-20250514",
            responsibilities=["code_review", "security_check", "quality_assurance"]
        ))
    
    if any(kw in goal.lower() for kw in ["research", "analyze", "investigate"]):
        members.append(TeamMember(
            name="Researcher",
            role="Research Analyst",
            system_prompt="You research and analyze information thoroughly.",
            model="claude-sonnet-4-20250514",
            responsibilities=["research", "analysis", "summarization"]
        ))
    
    # Always add a learner/improver agent
    members.append(TeamMember(
        name="Learner",
        role="Continuous Improver",
        system_prompt="You analyze past performance and suggest improvements.",
        model="claude-haiku-4-20250514",
        responsibilities=["reflection", "improvement", "learning"]
    ))
    
    return members

def _build_mece_tree(goal: str) -> dict:
    """Build MECE (Mutually Exclusive, Collectively Exhaustive) task tree"""
    return {
        "root": goal,
        "branches": [
            {"name": "Planning", "tasks": ["analyze", "design", "plan"]},
            {"name": "Execution", "tasks": ["implement", "test", "validate"]},
            {"name": "Review", "tasks": ["review", "refine", "approve"]},
            {"name": "Delivery", "tasks": ["document", "deploy", "handoff"]}
        ]
    }

def _build_workflow_dag(members: List[TeamMember]) -> dict:
    """Build workflow DAG"""
    nodes = [{"id": m.name, "label": m.role} for m in members]
    edges = []
    
    for i in range(len(members) - 1):
        edges.append({"from": members[i].name, "to": members[i + 1].name})
    
    return {"nodes": nodes, "edges": edges}

def _build_communication_plan(members: List[TeamMember]) -> List[dict]:
    """Build communication plan between agents"""
    return [
        {"from": "Coordinator", "to": m.name, "channel": "direct"}
        for m in members if m.name != "Coordinator"
    ]
