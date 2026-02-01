import time

# Central agent state that tracks system-wide decisions and outcomes
agent_state = {
    # System metadata
    "initialized_at": time.time(),
    "last_updated": time.time(),

    # Per-issuer health and decisions
    "issuers": {},

    # Reasoning and decision history
    "last_reasoning": None,
    "last_action": None,
    "decision_history": [],

    # Action execution tracking
    "execution_history": [],

    # Learning metrics
    "learning_stats": {},

    # System health indicators
    "system_health": "HEALTHY",
    "metrics_summary": {
        "total_transactions": 0,
        "failure_rate": 0.0,
        "avg_latency_ms": 0.0,
    },
}


def update_issuer_state(issuer: str, health: str, analysis: dict = None):
    """Update health status and analysis for a specific issuer."""
    if issuer not in agent_state["issuers"]:
        agent_state["issuers"][issuer] = {}

    agent_state["issuers"][issuer].update({
        "health": health,
        "analysis": analysis,
        "last_updated": time.time(),
    })


def add_decision(decision: dict, hypothesis: dict = None, result: dict = None):
    """Log a decision for explainability and auditing."""
    decision_record = {
        "timestamp": time.time(),
        "hypothesis": hypothesis,
        "decision": decision,
        "result": result,
    }

    agent_state["decision_history"].append(decision_record)
    agent_state["last_action"] = decision

    # Keep history size bounded
    if len(agent_state["decision_history"]) > 200:
        agent_state["decision_history"] = agent_state["decision_history"][-200:]

    agent_state["last_updated"] = time.time()


def set_system_health(health_status: str):
    """Update system health status."""
    agent_state["system_health"] = health_status
    agent_state["last_updated"] = time.time()


def update_metrics_summary(total_txns: int, failure_rate: float, avg_latency: float):
    """Update system-wide metrics."""
    agent_state["metrics_summary"] = {
        "total_transactions": total_txns,
        "failure_rate": round(failure_rate, 4),
        "avg_latency_ms": round(avg_latency, 2),
    }
    agent_state["last_updated"] = time.time()


def get_decision_history(limit: int = 20) -> list:
    """Get recent decisions."""
    return agent_state["decision_history"][-limit:]


def reset_state():
    """Reset agent state (useful for testing)."""
    global agent_state
    agent_state = {
        "initialized_at": time.time(),
        "last_updated": time.time(),
        "issuers": {},
        "last_reasoning": None,
        "last_action": None,
        "decision_history": [],
        "execution_history": [],
        "learning_stats": {},
        "system_health": "HEALTHY",
        "metrics_summary": {
            "total_transactions": 0,
            "failure_rate": 0.0,
            "avg_latency_ms": 0.0,
        },
    }
