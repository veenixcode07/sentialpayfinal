from app.agent.learner import get_adjustment


def decide(hypothesis):
    """
    Given a hypothesis about payment system degradation, decide on an action
    considering trade-offs between success rate, latency, cost, and risk.

    The function:
    1. Generates candidate actions based on hypothesis type
    2. Evaluates each action's utility considering trade-offs
    3. Applies learned adjustments from past outcomes
    4. Returns the best decision or None if no action is warranted
    """

    if not hypothesis or hypothesis.get("confidence", 0) < 0.5:
        return None

    hypothesis_type = hypothesis.get("type")
    severity = hypothesis.get("severity", 0)
    confidence = hypothesis.get("confidence", 0)

    # Generate candidate actions based on hypothesis type
    candidates = []

    if hypothesis_type == "ISSUER_DEGRADATION":
        issuer = hypothesis.get("issuer")
        issues = hypothesis.get("issues", [])

        # Action 1: Reroute traffic away from failing issuer
        if "ISSUER_FAILURE_SPIKE" in issues or "TIMEOUT_ERRORS" in issues:
            candidates.append({
                "action": "REROUTE_TRAFFIC",
                "issuer": issuer,
                "target": get_fallback_issuer(issuer),
                "success_gain": 0.25,
                "latency_penalty": 0.05,
                "cost": 0.03,
                "risk": "LOW",
            })

        # Action 2: Adjust retry strategy for latency issues
        if "LATENCY_DEGRADATION" in issues or "LATENCY_VARIANCE_HIGH" in issues:
            candidates.append({
                "action": "ADJUST_RETRY_STRATEGY",
                "issuer": issuer,
                "new_strategy": "exponential_backoff",
                "success_gain": 0.15,
                "latency_penalty": -0.10,  # Improves latency
                "cost": 0.01,
                "risk": "LOW",
            })

        # Action 3: Suppress temporarily if retry storm
        if "RETRY_STORM" in issues:
            candidates.append({
                "action": "SUPPRESS_RETRIES",
                "issuer": issuer,
                "max_retries": 1,
                "success_gain": -0.10,  # May reduce success
                "latency_penalty": -0.20,  # But improves latency
                "cost": 0.02,
                "risk": "MEDIUM",
            })

        # Action 4: Alert operations team
        candidates.append({
            "action": "ALERT_OPS_TEAM",
            "issuer": issuer,
            "severity": severity,
            "success_gain": 0.0,
            "latency_penalty": 0.0,
            "cost": 0.0,
            "risk": "NONE",
        })

    elif hypothesis_type == "METHOD_FATIGUE":
        method = hypothesis.get("method")

        # Action: Reduce traffic on failing payment method
        candidates.append({
            "action": "REDUCE_METHOD_TRAFFIC",
            "method": method,
            "reduction_factor": 0.5,
            "success_gain": 0.20,
            "latency_penalty": 0.05,
            "cost": 0.02,
            "risk": "LOW",
        })

        candidates.append({
            "action": "ALERT_OPS_TEAM",
            "severity": severity,
            "reason": f"Method {method} experiencing high failure rate",
            "success_gain": 0.0,
            "latency_penalty": 0.0,
            "cost": 0.0,
            "risk": "NONE",
        })

    elif hypothesis_type == "SYSTEM_DEGRADATION":
        # System-wide issues require careful actions
        candidates.append({
            "action": "ENABLE_FALLBACK_GATEWAY",
            "success_gain": 0.30,
            "latency_penalty": 0.15,
            "cost": 0.10,
            "risk": "MEDIUM",
        })

        candidates.append({
            "action": "ALERT_OPS_TEAM",
            "severity": severity,
            "reason": "System-wide degradation detected",
            "success_gain": 0.0,
            "latency_penalty": 0.0,
            "cost": 0.0,
            "risk": "NONE",
        })

    if not candidates:
        return None

    # Evaluate and select best action
    best_action = None
    best_utility = float('-inf')

    for candidate in candidates:
        # Compute base utility
        utility = (
            candidate["success_gain"]
            - candidate["latency_penalty"]
            - candidate["cost"]
        )

        # Apply learning adjustment
        learned_adjustment = get_adjustment(candidate["action"])
        adjusted_utility = utility * learned_adjustment

        if adjusted_utility > best_utility:
            best_utility = adjusted_utility
            best_action = candidate

    if best_action is None:
        return None

    # Determine execution mode based on risk and confidence
    mode = determine_execution_mode(best_action, confidence)

    return {
        "action": best_action["action"],
        "issuer": best_action.get("issuer"),
        "method": best_action.get("method"),
        "target": best_action.get("target"),
        "new_strategy": best_action.get("new_strategy"),
        "reduction_factor": best_action.get("reduction_factor"),
        "max_retries": best_action.get("max_retries"),
        "reason": hypothesis.get("issues"),
        "mode": mode,
        "utility_score": round(best_utility, 2),
        "confidence": confidence,
        "risk_level": best_action.get("risk", "UNKNOWN"),
    }


def get_fallback_issuer(primary_issuer: str) -> str:
    """
    Return a fallback issuer for rerouting traffic.
    In production, this would query an issuer availability service.
    """
    fallback_map = {
        "HDFC": "ICICI",
        "ICICI": "AXIS",
        "AXIS": "SBI",
        "SBI": "HDFC",
    }
    return fallback_map.get(primary_issuer, "ICICI")


def determine_execution_mode(action: dict, confidence: float) -> str:
    """
    Determine if an action should be AUTO_EXECUTE, RECOMMEND_ONLY, or REQUIRE_APPROVAL.
    Based on risk level and confidence.
    """
    risk = action.get("risk", "LOW")

    if risk == "NONE":
        return "AUTO_EXECUTE"

    if risk == "LOW" and confidence > 0.70:
        return "AUTO_EXECUTE"

    if risk == "MEDIUM" and confidence > 0.85:
        return "AUTO_EXECUTE"

    if risk == "HIGH":
        return "REQUIRE_APPROVAL"

    return "RECOMMEND_ONLY"
