# app/agent/guardrails.py

HIGH_RISK_ACTIONS = {
    "TEMP_SUPPRESS_ISSUER",
    "DISABLE_METHOD",
}


def evaluate_risk(decision):
    if not decision:
        return {"allowed": False, "reason": "No decision"}

    action = decision.get("action")
    confidence = decision.get("confidence", 0)

    if action in HIGH_RISK_ACTIONS and confidence < 0.85:
        return {
            "allowed": False,
            "reason": "High-risk action requires higher confidence",
            "mode": "RECOMMEND_ONLY",
        }

    return {"allowed": True}
