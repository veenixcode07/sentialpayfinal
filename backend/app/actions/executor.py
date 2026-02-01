import random
import time
from app.agent.learner import record_outcome
from app.agent.guardrails import evaluate_risk
from app.simulator.payment_simulator import apply_agent_action

execution_log = []

# Tracks failures per action for rollback logic
recent_failures = {}


def act(decision):
    """
    Execute a decision with guardrails.

    1. Validate the decision
    2. Check guardrails
    3. Apply the action
    4. Track the result
    5. Return execution result
    """

    if not decision:
        return {"executed": False, "reason": "No decision provided"}

    # -------- GUARDRAILS CHECK --------
    risk_check = evaluate_risk(decision)

    if not risk_check.get("allowed", False):
        return {
            "executed": False,
            "reason": "Guardrail violation",
            "guardrail_reason": risk_check.get("reason"),
            "mode": risk_check.get("mode", "RECOMMEND_ONLY"),
        }

    # -------- EXECUTION MODE CHECK --------
    mode = decision.get("mode", "AUTO_EXECUTE")

    if mode == "REQUIRE_APPROVAL":
        return {
            "executed": False,
            "reason": "Requires manual approval",
            "mode": mode,
        }

    if mode == "RECOMMEND_ONLY":
        return {
            "executed": False,
            "reason": "Recommendation only, not auto-executed",
            "mode": mode,
            "recommendation": decision,
        }

    # -------- EXECUTE ACTION --------
    action_type = decision.get("action")

    if mode != "AUTO_EXECUTE":
        return {"executed": False, "reason": f"Unknown execution mode: {mode}"}

    try:
        result = execute_action(action_type, decision)

        # -------- OUTCOME TRACKING --------
        success = result.get("success", True)

        # Track for rollback detection
        if not success:
            recent_failures[action_type] = recent_failures.get(action_type, 0) + 1
        else:
            recent_failures[action_type] = 0

        # Record for learning
        record_outcome(action_type, success)

        # Prepare response
        response = {
            "executed": True,
            "action": action_type,
            "mode": mode,
            "success": success,
            "effect": result.get("effect"),
            "recent_failures": recent_failures.get(action_type, 0),
        }

        # Log execution
        execution_log.append({
            "timestamp": time.time(),
            "decision": decision,
            "result": response,
        })

        # Keep log reasonable size
        if len(execution_log) > 500:
            execution_log.pop(0)

        return response

    except Exception as e:
        return {
            "executed": False,
            "reason": f"Execution error: {str(e)}",
            "error": str(e),
        }


def execute_action(action_type: str, decision: dict) -> dict:
    """
    Execute the actual action. In a production system, this would
    call real payment platform APIs. For now, we simulate.
    """

    if action_type == "REROUTE_TRAFFIC":
        issuer = decision.get("issuer")
        target = decision.get("target")

        # Simulate successful rerouting
        success = random.random() < 0.85
        return {
            "success": success,
            "effect": f"Routed traffic from {issuer} to {target}",
        }

    elif action_type == "ADJUST_RETRY_STRATEGY":
        issuer = decision.get("issuer")
        new_strategy = decision.get("new_strategy")

        # Simulate strategy adjustment
        success = random.random() < 0.90
        return {
            "success": success,
            "effect": f"Updated {issuer} retry strategy to {new_strategy}",
        }

    elif action_type == "SUPPRESS_RETRIES":
        issuer = decision.get("issuer")
        max_retries = decision.get("max_retries")

        # Simulate suppression
        success = random.random() < 0.80
        return {
            "success": success,
            "effect": f"Limited retries for {issuer} to {max_retries}",
        }

    elif action_type == "REDUCE_METHOD_TRAFFIC":
        method = decision.get("method")
        factor = decision.get("reduction_factor", 0.5)

        # Simulate traffic reduction
        success = random.random() < 0.88
        return {
            "success": success,
            "effect": f"Reduced {method} traffic by {int(factor*100)}%",
        }

    elif action_type == "ENABLE_FALLBACK_GATEWAY":
        # Simulate fallback activation
        success = random.random() < 0.92
        return {
            "success": success,
            "effect": "Activated fallback payment gateway",
        }

    elif action_type == "ALERT_OPS_TEAM":
        # Alert is always successful
        severity = decision.get("severity", 0)
        reason = decision.get("reason", decision.get("issuer", "System"))

        return {
            "success": True,
            "effect": f"Alert sent: {reason} (severity: {severity})",
        }

    else:
        return {
            "success": False,
            "effect": f"Unknown action: {action_type}",
        }


def get_execution_log(limit: int = 20) -> list:
    """Return the most recent execution logs."""
    return execution_log[-limit:]
