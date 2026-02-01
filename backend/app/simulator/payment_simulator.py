import random
import time
import uuid
from typing import Dict

ISSUERS = ["HDFC", "ICICI", "SBI", "AXIS"]
METHODS = ["UPI", "CARD", "WALLET"]
ERRORS = [None, "ISSUER_DOWN", "BANK_TIMEOUT", "NETWORK_ERROR"]

def generate_transaction() -> Dict:
    failed = random.random() < 0.18

    return {
        "txn_id": str(uuid.uuid4()),
        "issuer": random.choice(ISSUERS),
        "method": random.choice(METHODS),
        "latency_ms": random.randint(300, 4000),
        "attempt": random.choice([1, 1, 1, 2]),
        "outcome": "FAILURE" if failed else "SUCCESS",
        "error_code": random.choice(ERRORS) if failed else None,
        "timestamp": time.time(),
    }

def apply_agent_action(action: dict, state: dict) -> dict:
    """
    Apply an agent action to the simulated payment system.

    action example:
    {
        "type": "THROTTLE_ISSUER",
        "issuer": "HDFC",
        "value": 0.7
    }
    """

    action_type = action.get("type")

    if action_type == "THROTTLE_ISSUER":
        issuer = action["issuer"]
        factor = action["value"]

        state["issuers"][issuer]["latency_ms"] *= (1 / factor)
        state["issuers"][issuer]["throttled"] = True

        return {
            "status": "APPLIED",
            "effect": f"Issuer {issuer} throttled by factor {factor}"
        }

    if action_type == "REROUTE_TRAFFIC":
        issuer = action["issuer"]
        target = action["target"]

        state["issuers"][issuer]["route"] = target

        return {
            "status": "APPLIED",
            "effect": f"Traffic rerouted from {issuer} to {target}"
        }

    return {
        "status": "IGNORED",
        "reason": f"Unknown action type: {action_type}"
    }
