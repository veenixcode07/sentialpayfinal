def compute_health(events):
    if len(events) < 10:
        return "HEALTHY"

    failures = [e for e in events if e["status"] == "FAILED"]
    avg_latency = sum(e["latency"] for e in events) / len(events)

    if len(failures) / len(events) > 0.25 or avg_latency > 2500:
        return "DEGRADED"

    return "HEALTHY"
