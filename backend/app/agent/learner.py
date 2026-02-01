from collections import defaultdict
import time

# Very small online learner to track action outcomes and provide
# multiplicative adjustments to expected utility. This is intentionally
# simple for the hackathon prototype but can be extended to Bayesian
# updates or bandit algorithms.

_stats = defaultdict(lambda: {
    "trials": 0,
    "success": 0,
    "failures": 0,
    "last_executed": None,
    "history": [],  # Recent outcomes for rollback detection
})

# Rollback thresholds
ROLLBACK_FAILURE_THRESHOLD = 3  # Rollback after 3 consecutive failures
ROLLBACK_TIME_WINDOW = 300  # Within 5 minutes


def record_outcome(action: str, success: bool):
    """
    Record the outcome of an action execution.
    Tracks success/failure ratio for learning.
    """
    s = _stats[action]
    s["trials"] += 1

    if success:
        s["success"] += 1
        s["failures"] = 0  # Reset failure count on success
    else:
        s["failures"] += 1

    s["last_executed"] = time.time()

    # Keep a rolling window of recent outcomes
    s["history"].append({
        "timestamp": time.time(),
        "success": success,
    })

    # Trim history to recent window
    cutoff = time.time() - ROLLBACK_TIME_WINDOW
    s["history"] = [h for h in s["history"] if h["timestamp"] > cutoff]


def get_adjustment(action: str) -> float:
    """
    Return a multiplicative adjustment for the base utility of an action.
    If we have few trials, return 1.0 (no change). Otherwise, favor
    actions with higher empirical success rate.

    This implements a simple exploration-exploitation trade-off:
    - Few trials: explore (adjustment = 1.0)
    - Many trials: exploit (adjustment based on success_rate)
    """
    s = _stats[action]
    trials = s["trials"]

    if trials < 5:
        return 1.0

    if trials == 0:
        return 1.0

    success_rate = s["success"] / trials

    # Map success_rate [0,1] to multiplier in [0.5, 1.3]
    # Higher success = higher multiplier
    return 0.5 + 0.8 * success_rate


def should_rollback(action: str, recent_failures: int) -> bool:
    """
    Determine if we should rollback a recently executed action
    based on failure patterns.

    Rollback if:
    1. Action has >= ROLLBACK_FAILURE_THRESHOLD consecutive failures
    2. Overall success rate drops below 30%
    """
    if recent_failures >= ROLLBACK_FAILURE_THRESHOLD:
        return True

    s = _stats[action]

    if s["trials"] < 3:
        return False

    success_rate = s["success"] / s["trials"]

    if success_rate < 0.3:
        return True

    return False


def get_stats() -> dict:
    """
    Return learning statistics for all actions.
    Useful for explainability and debugging.
    """
    stats = {}

    for action, data in _stats.items():
        trials = data["trials"]
        success_rate = (data["success"] / trials) if trials > 0 else 0
        adjustment = get_adjustment(action)

        stats[action] = {
            "trials": trials,
            "success": data["success"],
            "failures": data["failures"],
            "success_rate": round(success_rate, 2),
            "adjustment_multiplier": round(adjustment, 2),
            "last_executed": data["last_executed"],
            "should_rollback": should_rollback(action, data["failures"]),
        }

    return stats


def reset_stats(action: str = None):
    """
    Reset learning statistics for one action or all actions.
    Useful for testing or manual resets.
    """
    if action:
        if action in _stats:
            _stats[action] = {
                "trials": 0,
                "success": 0,
                "failures": 0,
                "last_executed": None,
                "history": [],
            }
    else:
        _stats.clear()

