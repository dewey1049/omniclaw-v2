from typing import Dict, Any, List, Optional
from enum import Enum

class ExecutionMode(str, Enum):
    LOCAL = "local"
    CLOUD = "cloud"
    HYBRID = "hybrid"

class RoutingEngine:
    MODE_CAPABILITIES = {
        "local": {
            "max_tokens": 4096,
            "supports_function_calling": True,
            "supports_vision": False,
            "latency": "low",
            "cost": "free"
        },
        "cloud": {
            "max_tokens": 200000,
            "supports_function_calling": True,
            "supports_vision": True,
            "latency": "medium",
            "cost": "variable"
        },
        "hybrid": {
            "max_tokens": 200000,
            "supports_function_calling": True,
            "supports_vision": True,
            "latency": "optimized",
            "cost": "optimized"
        }
    }
    
    TASK_ROUTING = {
        "code_generation": {"mode": "local", "reason": "Low cost, high quality"},
        "code_review": {"mode": "cloud", "reason": "Fresh model knowledge"},
        "research": {"mode": "hybrid", "reason": "Balance cost and capability"},
        "analysis": {"mode": "cloud", "reason": "Large context needed"},
        "documentation": {"mode": "local", "reason": "Simple task"},
        "deployment": {"mode": "hybrid", "reason": "Requires both local and cloud"},
        "testing": {"mode": "local", "reason": "Fast iteration"}
    }
    
    @staticmethod
    def determine_mode(task_type: str, complexity: int = 5) -> str:
        routing = RoutingEngine.TASK_ROUTING.get(task_type, {})
        if complexity > 8:
            return "cloud"
        return routing.get("mode", "hybrid")
    
    @staticmethod
    def select_model(task: str, mode: str, available_models: List[str] = None) -> str:
        if available_models is None:
            available_models = [
                "claude-opus-4-20250514",
                "claude-sonnet-4-20250514",
                "claude-haiku-3-20240307"
            ]
        
        if mode == "local":
            return "claude-haiku-3-20240307"
        elif mode == "cloud":
            return "claude-opus-4-20250514"
        else:
            return "claude-sonnet-4-20250514"
    
    @staticmethod
    def optimize_route(task: Dict[str, Any], devices: List[Dict] = None) -> Dict[str, Any]:
        task_type = task.get("type", "general")
        complexity = task.get("complexity", 5)
        
        mode = RoutingEngine.determine_mode(task_type, complexity)
        model = RoutingEngine.select_model(task_type, mode)
        
        device = None
        if devices and mode == "local":
            for d in devices:
                if d.get("status") == "online" and d.get("is_active"):
                    device = d
                    break
        
        return {
            "mode": mode,
            "model": model,
            "device": device,
            "estimated_latency": RoutingEngine.MODE_CAPABILITIES[mode]["latency"],
            "reason": RoutingEngine.TASK_ROUTING.get(task_type, {}).get("reason", "Default routing")
        }
    
    @staticmethod
    def get_capabilities(mode: str) -> Dict[str, Any]:
        return RoutingEngine.MODE_CAPABILITIES.get(mode, RoutingEngine.MODE_CAPABILITIES["hybrid"])
    
    @staticmethod
    def calculate_route_cost(mode: str, task_size: int) -> float:
        base_costs = {"local": 0.0, "cloud": 0.05, "hybrid": 0.02}
        return base_costs.get(mode, 0.02) * (task_size / 1000)