from fastapi import APIRouter
from app.memory.state import agent_state
from app.observer.metrics_collector import system_metrics
from app.agent.agent_loop import agent_step
from app.agent.learner import get_stats, reset_stats
from app.actions.executor import get_execution_log
from app.reasoner.reasoner import analyze_issuer
from app.state.runtime_state import issuer_stats
from app.simulator.live_stream import (
    simulate_issuer_degradation,
    simulate_payment_spike,
    get_stream_stats,
)
from app.reasoner.reasoner import reason_about_system

router = APIRouter()

# ----------------------------
# DASHBOARD METRICS
# ----------------------------
@router.get("/dashboard/metrics")
def dashboard_metrics():
    """Get system-wide payment metrics."""
    return system_metrics(agent_state)


# ----------------------------
# ISSUER VIEW
# ----------------------------
@router.get("/dashboard/issuers")
def dashboard_issuers():
    """Get per-issuer health and stats."""
    issuers_data = {}

    for issuer, data in issuer_stats.items():
        events = list(data["events"])

        # Analyze this issuer's events
        analysis = analyze_issuer(issuer, events)

        issuers_data[issuer] = {
            "events_count": len(events),
            "last_decision": data.get("last_decision"),
            "last_result": data.get("last_result"),
            "health": data.get("health", "UNKNOWN"),
            "analysis": analysis,
        }

    return issuers_data


# ----------------------------
# AGENT DECISIONS
# ----------------------------
@router.get("/decisions")
def decisions():
    """Get agent decision history."""
    return {
        "recent_decisions": agent_state.get("decision_history", [])[-20:],
        "total_decisions": len(agent_state.get("decision_history", [])),
        "last_action": agent_state.get("last_action"),
    }


# ----------------------------
# EXPLAINABILITY (WHY agent did what it did)
# ----------------------------
@router.get("/explainability")
def explainability():
    """Get explanation of agent's last reasoning and decision."""
    return {
        "last_reasoning": agent_state.get("last_reasoning"),
        "last_decision": agent_state.get("last_action"),
        "learning_stats": get_stats(),
    }


# ----------------------------
# AGENT CONTROL & EXECUTION
# ----------------------------
@router.post("/agent/step")
def agent_step_endpoint():
    """Manually trigger one agent reasoning cycle."""
    result = agent_step()
    return {"result": result}


@router.get("/agent/status")
def agent_status():
    """Get current agent status and statistics."""
    return {
        "state": agent_state,
        "learning_stats": get_stats(),
        "execution_log": get_execution_log(limit=10),
    }


# ----------------------------
# LEARNING & ROLLBACK
# ----------------------------
@router.get("/learning/stats")
def learning_stats():
    """Get detailed learning statistics for all actions."""
    return get_stats()


@router.post("/learning/reset")
def learning_reset(action: str = None):
    """Reset learning stats for an action or all actions."""
    reset_stats(action)
    return {"status": "reset", "action": action}


# ----------------------------
# EXECUTION LOG
# ----------------------------
@router.get("/execution/log")
def execution_log(limit: int = 20):
    """Get recent action execution logs."""
    return {"log": get_execution_log(limit=limit)}


# ----------------------------
# SIMULATION & TESTING
# ----------------------------
@router.post("/simulate/issuer-degradation")
def simulate_degradation(issuer: str = "HDFC", duration: int = 30):
    """
    Simulate issuer degradation for testing agent response.
    """
    return simulate_issuer_degradation(issuer, duration)


@router.post("/simulate/traffic-spike")
def simulate_spike(multiplier: float = 3.0, duration: int = 20):
    """
    Simulate traffic spike for testing agent behavior under load.
    """
    return simulate_payment_spike(multiplier, duration)


@router.get("/simulate/stream-stats")
def stream_stats():
    """Get live stream statistics."""
    return get_stream_stats()


# ----------------------------
# DEBUG & UTILITIES
# ----------------------------
@router.get("/debug/state")
def debug_state():
    """Get full internal state (for debugging)."""
    return {
        "agent_state": agent_state,
        "issuer_stats": {
            issuer: {
                "events_count": len(data["events"]),
                "health": data.get("health"),
                "last_decision": data.get("last_decision"),
            }
            for issuer, data in issuer_stats.items()
        },
        "learning_stats": get_stats(),
    }


@router.post("/debug/seed")
def debug_seed(issuer: str = "HDFC", n: int = 15):
    """
    Seed the system with n transactions from a specific issuer.
    Useful for quick testing without waiting for live stream.
    """
    from app.observer.metrics_collector import collect_event
    from app.simulator.payment_simulator import generate_transaction

    seeded = []
    for _ in range(n):
        event = generate_transaction()
        event["issuer"] = issuer
        collect_event(event=event)
        seeded.append(event)

    return {"seeded": len(seeded), "issuer": issuer}
