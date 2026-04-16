import asyncio
import json
import logging
from typing import Dict, Any, List, Optional
from datetime import datetime

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class RuntimeNode:
    def __init__(self, node_id: str, api_url: str, auth_token: str):
        self.node_id = node_id
        self.api_url = api_url
        self.auth_token = auth_token
        self.agents: Dict[str, Any] = {}
        self.status = "idle"
        self.capabilities = {
            "max_agents": 10,
            "gpu_available": False,
            "models_supported": ["claude-sonnet", "claude-haiku"]
        }
    
    async def start(self):
        logger.info(f"Runtime node {self.node_id} starting...")
        self.status = "running"
        await self.register_with_backend()
    
    async def register_with_backend(self):
        import httpx
        headers = {"Authorization": f"Bearer {self.auth_token}"}
        async with httpx.AsyncClient() as client:
            try:
                await client.post(
                    f"{self.api_url}/api/devices/register",
                    json={
                        "node_id": self.node_id,
                        "capabilities": self.capabilities,
                        "status": "online"
                    },
                    headers=headers
                )
                logger.info(f"Registered with backend at {self.api_url}")
            except Exception as e:
                logger.warning(f"Could not register: {e}")
    
    async def execute_task(self, agent_id: str, task: Dict[str, Any]) -> Dict[str, Any]:
        logger.info(f"Executing task for agent {agent_id}: {task.get('goal', 'N/A')}")
        
        agent = self.agents.get(agent_id)
        if not agent:
            return {"status": "error", "message": "Agent not found"}
        
        await asyncio.sleep(1)
        
        return {
            "status": "completed",
            "agent_id": agent_id,
            "output": f"Task completed: {task.get('goal')}",
            "duration": 1.0
        }
    
    def add_agent(self, agent_config: Dict[str, Any]) -> str:
        agent_id = f"agent_{len(self.agents) + 1}"
        self.agents[agent_id] = {
            "id": agent_id,
            "name": agent_config.get("name", "Agent"),
            "role": agent_config.get("role", "General"),
            "system_prompt": agent_config.get("system_prompt", ""),
            "model": agent_config.get("model", "claude-sonnet"),
            "status": "idle"
        }
        logger.info(f"Added agent {agent_id}")
        return agent_id
    
    def remove_agent(self, agent_id: str) -> bool:
        if agent_id in self.agents:
            del self.agents[agent_id]
            logger.info(f"Removed agent {agent_id}")
            return True
        return False
    
    def get_status(self) -> Dict[str, Any]:
        return {
            "node_id": self.node_id,
            "status": self.status,
            "agents_count": len(self.agents),
            "agents": list(self.agents.values()),
            "capabilities": self.capabilities
        }

class AgentRuntime:
    def __init__(self, node: RuntimeNode):
        self.node = node
    
    async def run_agent(self, agent_id: str, goal: str) -> str:
        task = {"goal": goal, "type": "general"}
        result = await self.node.execute_task(agent_id, task)
        return result.get("output", "")
    
    async def run_team(self, team: List[Dict], goal: str) -> List[str]:
        results = []
        for agent_config in team:
            agent_id = self.node.add_agent(agent_config)
            result = await self.run_agent(agent_id, goal)
            results.append(result)
        return results

if __name__ == "__main__":
    import sys
    node = RuntimeNode(
        node_id="local-node-001",
        api_url="http://localhost:8000",
        auth_token="omniclaw-local-dev-token-2026"
    )
    asyncio.run(node.start())
    print("Omniclaw Runtime Node started")
    print(json.dumps(node.get_status(), indent=2))