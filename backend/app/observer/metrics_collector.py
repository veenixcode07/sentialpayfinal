from datetime import datetime
from collections import defaultdict
from app.state.runtime_state import issuer_stats

_system_metrics = {
    "started_at": datetime.utcnow().isoformat(),
    "events_processed": 0,
    "last_event_at": None,
}

def collect_event(*, event=None, issuer=None, decision=None, result=None):
    _system_metrics["events_processed"] += 1
    _system_metrics["last_event_at"] = datetime.utcnow().isoformat()

    if event:
        issuer_stats[event["issuer"]]["events"].append(event)

    if issuer and decision:
        issuer_stats[issuer]["last_decision"] = decision

    if issuer and result:
        issuer_stats[issuer]["last_result"] = result


def system_metrics_snapshot():
    total = failures = latency = 0

    for s in issuer_stats.values():
        ev = list(s["events"])
        total += len(ev)
        failures += sum(1 for e in ev if e["outcome"] == "FAILURE")
        latency += sum(e["latency_ms"] for e in ev)

    return {
        **_system_metrics,
        "total_events": total,
        "failure_rate": failures / total if total else 0,
        "avg_latency": latency / total if total else 0,
    }

def system_metrics(state: dict) -> dict:
    """
    Collect system-wide metrics for API exposure.
    Read from issuer_stats (actual event data) not from agent_state.
    """

    total_latency = 0
    total_failures = 0
    total_transactions = 0
    issuer_metrics = []

    for issuer, issuer_data in issuer_stats.items():
        events = list(issuer_data.get("events", []))
        
        if not events:
            continue

        # Calculate per-issuer metrics from events
        failures = sum(1 for e in events if e.get("outcome") == "FAILURE")
        latencies = [e.get("latency_ms", 0) for e in events]
        
        event_count = len(events)
        avg_latency = sum(latencies) / event_count if event_count else 0
        failure_rate = failures / event_count if event_count else 0
        
        total_latency += avg_latency
        total_failures += failure_rate
        total_transactions += event_count
        
        issuer_metrics.append({
            "issuer": issuer,
            "latency_ms": round(avg_latency, 2),
            "failure_rate": round(failure_rate, 4),
            "event_count": event_count,
            "failures": failures,
            "throttled": issuer_data.get("throttled", False),
            "route": issuer_data.get("route", "default")
        })

    issuer_count = len(issuer_metrics)
    
    return {
        "summary": {
            "avg_latency_ms": round(total_latency / max(issuer_count, 1), 2),
            "avg_failure_rate": round(total_failures / max(issuer_count, 1), 4),
            "issuer_count": issuer_count,
            "total_transactions": total_transactions,
            "successRate": round((1 - (total_failures / max(issuer_count, 1))) * 100, 2) if issuer_count > 0 else 0,
            "transactionsPerMinute": round((total_transactions / 60) if total_transactions > 0 else 0, 2)
        },
        "issuers": issuer_metrics
    }
