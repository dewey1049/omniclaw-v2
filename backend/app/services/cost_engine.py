from typing import Dict, Any, List
from datetime import datetime, timedelta

class CostEngine:
    MODEL_PRICING = {
        "claude-opus-4-20250514": {"input": 0.015, "output": 0.075, "context": 200000},
        "claude-sonnet-4-20250514": {"input": 0.003, "output": 0.015, "context": 200000},
        "claude-haiku-3-20240307": {"input": 0.00025, "output": 0.0012, "context": 200000},
        "gpt-4-turbo": {"input": 0.01, "output": 0.03, "context": 128000},
        "gpt-4": {"input": 0.03, "output": 0.06, "context": 8192},
        "gpt-3.5-turbo": {"input": 0.0005, "output": 0.0015, "context": 16385},
        "gemini-pro": {"input": 0.001, "output": 0.002, "context": 32768},
    }
    
    EXECUTION_MODE_COSTS = {
        "local": 0.0,
        "cloud": 0.02,
        "hybrid": 0.01
    }
    
    DEVICE_COSTS = {
        "local": 0.0,
        "orgo": 0.05,
        "hostinger": 0.03,
        "aws": 0.10,
        "gcp": 0.09,
        "azure": 0.08
    }
    
    PLANS = {
        "starter": {
            "name": "Starter",
            "price_per_agent": 0.50,
            "features": ["1 model", "100 ops/day", "basic support"],
            "limits": {"models": 1, "ops_per_day": 100, "agents": 3}
        },
        "pro": {
            "name": "Pro",
            "price_per_agent": 2.00,
            "features": ["3 models", "1K ops/day", "priority support"],
            "limits": {"models": 3, "ops_per_day": 1000, "agents": 10}
        },
        "enterprise": {
            "name": "Enterprise",
            "price_per_agent": 5.00,
            "features": ["All models", "Unlimited ops", "24/7 support"],
            "limits": {"models": 999, "ops_per_day": 999999, "agents": 100}
        }
    }
    
    @staticmethod
    def calculate_task_cost(input_tokens: int, output_tokens: int, model: str, execution_mode: str = "cloud") -> Dict[str, Any]:
        pricing = CostEngine.MODEL_PRICING.get(model, CostEngine.MODEL_PRICING["claude-sonnet-4-20250514"])
        execution_cost = CostEngine.EXECUTION_MODE_COSTS.get(execution_mode, 0)
        
        input_cost = (input_tokens / 1000000) * pricing["input"]
        output_cost = (output_tokens / 1000000) * pricing["output"]
        
        return {
            "input_cost": round(input_cost, 6),
            "output_cost": round(output_cost, 6),
            "execution_cost": round(execution_cost, 4),
            "total_cost": round(input_cost + output_cost + execution_cost, 6),
            "model": model,
            "execution_mode": execution_mode
        }
    
    @staticmethod
    def estimate_team_cost(agents: List[Dict], tasks_per_day: int = 10) -> Dict[str, Any]:
        total = 0
        breakdown = []
        for agent in agents:
            model = agent.get("model", "claude-sonnet-4-20250514")
            mode = agent.get("execution_mode", "cloud")
            task_cost = CostEngine.calculate_task_cost(1000, 2000, model, mode)
            daily_cost = task_cost["total_cost"] * tasks_per_day
            total += daily_cost
            breakdown.append({
                "agent": agent.get("name", "agent"),
                "daily_cost": round(daily_cost, 2)
            })
        
        return {
            "daily_cost": round(total, 2),
            "monthly_cost": round(total * 30, 2),
            "breakdown": breakdown,
            "per_agent_avg": round(total / len(agents), 2) if agents else 0
        }
    
    @staticmethod
    def get_plan_limits(plan: str) -> Dict[str, Any]:
        return CostEngine.PLANS.get(plan, CostEngine.PLANS["starter"])["limits"]
    
    @staticmethod
    def check_budget(budget: float, estimated_cost: float, threshold: float = 0.8) -> Dict[str, Any]:
        percentage = estimated_cost / budget if budget > 0 else 1
        return {
            "within_budget": percentage <= threshold,
            "percentage": round(percentage * 100, 1),
            "remaining": round(budget - estimated_cost, 2),
            "alert": percentage > threshold
        }
    
    @staticmethod
    def get_optimization_suggestions(current_cost: float, agents: List[Dict]) -> List[Dict[str, Any]]:
        suggestions = []
        
        expensive_models = [a for a in agents if "opus" in a.get("model", "")]
        if expensive_models:
            suggestions.append({
                "type": "model_switch",
                "message": f"Switch {len(expensive_models)} agents from Opus to Sonnet - save ~40%",
                "potential_savings": round(current_cost * 0.4, 2)
            })
        
        cloud_only = [a for a in agents if a.get("execution_mode") == "cloud"]
        if cloud_only:
            suggestions.append({
                "type": "execution_mode",
                "message": f"Move {len(cloud_only)} agents to hybrid mode - save ~50%",
                "potential_savings": round(current_cost * 0.15, 2)
            })
        
        if len(agents) > 5:
            suggestions.append({
                "type": "batch_processing",
                "message": "Batch API calls during off-peak hours - save ~15%",
                "potential_savings": round(current_cost * 0.15, 2)
            })
        
        return suggestions