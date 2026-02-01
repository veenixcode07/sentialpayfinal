def decide_action(hypothesis: dict) -> dict:
    """
    Decide how to respond to a payment degradation hypothesis.

    Input:
      hypothesis = {
        issuer,
        issues,
        severity,
        confidence
      }

    Output:
      decision = {
        mode,
        action,
        utility_score,
        confidence,
        explanation
      }
    """

    severity = hypothesis.get("severity", 0.0)
    confidence = hypothesis.get("confidence", 0.0)
    issues = hypothesis.get("issues", [])
    issuer = hypothesis.get("issuer")

    # Default: do nothing
    decision = {
        "mode": "NO_ACTION",
        "action": None,
        "utility_score": 0.0,
        "confidence": confidence,
        "explanation": "System operating within normal bounds",
    }

    # Moderate issues → recommend only
    if 0.3 <= severity < 0.6:
        decision.update({
            "mode": "RECOMMEND_ONLY",
            "action": f"INVESTIGATE_{issuer}",
            "utility_score": round(severity * 0.6, 2),
            "explanation": f"Moderate degradation detected: {issues}",
        })

    # Severe issues → auto execute with guardrails
    if severity >= 0.6 and confidence >= 0.7:
        decision.update({
            "mode": "AUTO_EXECUTE",
            "action": f"REROUTE_PAYMENTS_{issuer}",
            "utility_score": round(severity * 0.9, 2),
            "explanation": f"Severe degradation detected: {issues}",
        })

    return decision
