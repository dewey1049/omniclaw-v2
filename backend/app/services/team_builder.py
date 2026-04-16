from typing import List, Dict, Any
import json

class TeamBuilder:
    ROLE_TEMPLATES = {
        "coordinator": {
            "name": "Coordinator",
            "role": "Team Lead / Coordinator",
            "system_prompt": "You are a team coordinator. You delegate tasks, monitor progress, and ensure the team works efficiently towards the goal.",
            "model": "claude-opus-4-20250514",
            "execution_mode": "hybrid"
        },
        "builder": {
            "name": "Builder",
            "role": "Code Builder",
            "system_prompt": "You are a code builder. You write high-quality code following best practices. You create files, implement features, and ensure code is clean and functional.",
            "model": "claude-sonnet-4-20250514",
            "execution_mode": "local"
        },
        "reviewer": {
            "name": "Reviewer",
            "role": "Code Reviewer",
            "system_prompt": "You are a code reviewer. You analyze code for bugs, security issues, and best practices. You provide constructive feedback.",
            "model": "claude-sonnet-4-20250514",
            "execution_mode": "cloud"
        },
        "researcher": {
            "name": "Researcher",
            "role": "Research Analyst",
            "system_prompt": "You are a research analyst. You gather information, analyze data, and provide insights. You are thorough and accurate.",
            "model": "claude-haiku-3-20240307",
            "execution_mode": "local"
        },
        "tester": {
            "name": "Tester",
            "role": "QA Engineer",
            "system_prompt": "You are a QA engineer. You write tests, identify bugs, and ensure quality. You create comprehensive test cases.",
            "model": "claude-sonnet-4-20250514",
            "execution_mode": "local"
        },
        "documenter": {
            "name": "Documenter",
            "role": "Technical Writer",
            "system_prompt": "You are a technical writer. You create clear documentation, README files, and guides. Your writing is concise and helpful.",
            "model": "claude-haiku-3-20240307",
            "execution_mode": "cloud"
        },
        "deployer": {
            "name": "Deployer",
            "role": "DevOps Engineer",
            "system_prompt": "You are a DevOps engineer. You handle deployment, infrastructure, and automation. You ensure smooth releases.",
            "model": "claude-sonnet-4-20250514",
            "execution_mode": "hybrid"
        }
    }
    
    ARCHITECTURES = {
        "minimal": {
            "name": "Minimal Agent",
            "description": "Single agent for simple tasks",
            "agents": ["builder"]
        },
        "dev_team": {
            "name": "Development Team",
            "description": "Builder, reviewer, and tester",
            "agents": ["builder", "reviewer", "tester"]
        },
        "research_squad": {
            "name": "Research Squad",
            "description": "Research and analysis team",
            "agents": ["researcher", "coordinator"]
        },
        "full_stack": {
            "name": "Full Stack Team",
            "description": "Complete development team",
            "agents": ["coordinator", "builder", "reviewer", "tester", "documenter"]
        },
        "enterprise": {
            "name": "Enterprise Team",
            "description": "Large team with all roles",
            "agents": ["coordinator", "builder", "builder", "reviewer", "tester", "researcher", "documenter", "deployer"]
        }
    }
    
    GOAL_ANALYSIS = {
        "build": ["builder", "reviewer", "tester"],
        "create": ["builder", "documenter"],
        "develop": ["coordinator", "builder", "reviewer", "tester"],
        "research": ["researcher", "coordinator"],
        "analyze": ["researcher", "reviewer"],
        "test": ["tester", "reviewer"],
        "deploy": ["deployer", "coordinator"],
        "review": ["reviewer", "coordinator"],
        "document": ["documenter", "reviewer"],
        "migrate": ["builder", "deployer", "reviewer"]
    }
    
    @staticmethod
    def analyze_goal(goal: str) -> List[str]:
        goal_lower = goal.lower()
        roles = []
        for keyword, agent_list in TeamBuilder.GOAL_ANALYSIS.items():
            if keyword in goal_lower:
                for agent in agent_list:
                    if agent not in roles:
                        roles.append(agent)
        if not roles:
            roles = ["builder", "reviewer"]
        return roles
    
    @staticmethod
    def build_team(name: str, goal: str, architecture: str = None) -> Dict[str, Any]:
        if architecture and architecture in TeamBuilder.ARCHITECTURES:
            arch = TeamBuilder.ARCHITECTURES[architecture]
            agent_configs = arch["agents"]
        else:
            agent_configs = TeamBuilder.analyze_goal(goal)
            if "coordinator" not in agent_configs:
                agent_configs.insert(0, "coordinator")
        
        agents = []
        for i, role in enumerate(agent_configs):
            template = TeamBuilder.ROLE_TEMPLATES.get(role, TeamBuilder.ROLE_TEMPLATES["builder"])
            agent = {
                "id": f"agent_{i+1}",
                "name": f"{template['name']}_{i+1}",
                "role": template["role"],
                "system_prompt": template["system_prompt"],
                "model": template["model"],
                "execution_mode": template["execution_mode"]
            }
            agents.append(agent)
        
        return {
            "name": name,
            "goal": goal,
            "architecture": architecture or "custom",
            "agents": agents,
            "total_agents": len(agents)
        }
    
    @staticmethod
    def estimate_cost(architecture: Dict[str, Any], plan: str = "balanced") -> Dict[str, Any]:
        costs = {
            "cheapest": {"min": 5, "max": 20, "expected": 10},
            "balanced": {"min": 15, "max": 50, "expected": 30},
            "premium": {"min": 30, "max": 100, "expected": 60}
        }
        base = costs.get(plan, costs["balanced"])
        agent_count = architecture.get("total_agents", 1)
        multiplier = 1 + (agent_count - 1) * 0.3
        return {
            "min": round(base["min"] * multiplier, 2),
            "max": round(base["max"] * multiplier, 2),
            "expected": round(base["expected"] * multiplier, 2),
            "per_agent": round(base["expected"], 2),
            "plan": plan
        }
    
    @staticmethod
    def generate_architecture_prompt(goal: str) -> str:
        return f"""Generate a team architecture for: {goal}

Consider:
- Task complexity
- Required skills
- Collaboration needs
- Cost efficiency

Available roles: {', '.join(TeamBuilder.ROLE_TEMPLATES.keys())}"""