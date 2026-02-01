from collections import defaultdict
from statistics import mean, stdev


def reason_about_system(events: list) -> dict | None:
    """
    Analyze a WINDOW of observed payment events and form hypotheses.

    Input:
      events = [
        {
          issuer,
          method,
          latency_ms,
          outcome,
          error_code,
          attempt,
          timestamp
        },
        ...
      ]

    Output:
      hypothesis dict used by the decider, or None if system looks healthy
    """

    if not events:
        return None

    issuer_stats = defaultdict(list)
    method_stats = defaultdict(list)

    # ---------- Aggregate signals by issuer and method ----------
    for e in events:
        issuer = e.get("issuer")
        method = e.get("method")
        if issuer:
            issuer_stats[issuer].append(e)
        if method:
            method_stats[method].append(e)

    hypotheses = []

    # ---------- ISSUER-LEVEL PATTERN DETECTION ----------
    for issuer, issuer_events in issuer_stats.items():
        total = len(issuer_events)
        if total < 5:
            continue

        failures = [e for e in issuer_events if e["outcome"] == "FAILURE"]
        retries = [e for e in issuer_events if e.get("attempt", 1) > 1]
        latencies = [e.get("latency_ms", 0) for e in issuer_events]

        failure_rate = len(failures) / total
        avg_latency = mean(latencies) if latencies else 0
        latency_variance = stdev(latencies) if len(latencies) > 1 else 0

        issues = []
        severity = 0.0
        evidence = {}

        # Pattern 1: Issuer Failure Spike
        if failure_rate > 0.25:
            issues.append("ISSUER_FAILURE_SPIKE")
            severity += 0.5
            evidence["failure_rate"] = round(failure_rate, 2)

        # Pattern 2: Latency Degradation
        if avg_latency > 700:
            issues.append("LATENCY_DEGRADATION")
            severity += 0.3
            evidence["avg_latency_ms"] = int(avg_latency)

        # Pattern 3: Retry Storm
        if len(retries) / total > 0.2:
            issues.append("RETRY_STORM")
            severity += 0.2
            evidence["retry_ratio"] = round(len(retries) / total, 2)

        # Pattern 4: High Latency Variance (potential throttling)
        if latency_variance > 800:
            issues.append("LATENCY_VARIANCE_HIGH")
            severity += 0.15
            evidence["latency_variance"] = int(latency_variance)

        # Pattern 5: Timeout errors
        timeout_errors = [e for e in issuer_events if e.get("error_code") == "BANK_TIMEOUT"]
        if len(timeout_errors) / total > 0.15:
            issues.append("TIMEOUT_ERRORS")
            severity += 0.25
            evidence["timeout_count"] = len(timeout_errors)

        if not issues:
            continue

        severity = min(severity, 1.0)

        hypotheses.append({
            "type": "ISSUER_DEGRADATION",
            "issuer": issuer,
            "issues": issues,
            "severity": round(severity, 2),
            "confidence": round(0.5 + 0.5 * severity, 2),
            "evidence": evidence,
        })

    # ---------- METHOD-LEVEL PATTERN DETECTION ----------
    for method, method_events in method_stats.items():
        total = len(method_events)
        if total < 5:
            continue

        failures = [e for e in method_events if e["outcome"] == "FAILURE"]
        failure_rate = len(failures) / total

        if failure_rate > 0.30:
            severity = min(failure_rate * 0.7, 1.0)
            hypotheses.append({
                "type": "METHOD_FATIGUE",
                "method": method,
                "issues": ["METHOD_FAILURE_SPIKE"],
                "severity": round(severity, 2),
                "confidence": round(0.5 + 0.5 * severity, 2),
                "evidence": {"failure_rate": round(failure_rate, 2)},
            })

    # ---------- SYSTEM-LEVEL PATTERN DETECTION ----------
    all_failures = [e for e in events if e["outcome"] == "FAILURE"]
    all_latencies = [e.get("latency_ms", 0) for e in events]
    system_failure_rate = len(all_failures) / len(events) if events else 0
    system_avg_latency = mean(all_latencies) if all_latencies else 0

    if system_failure_rate > 0.30:
        hypotheses.append({
            "type": "SYSTEM_DEGRADATION",
            "issues": ["WIDESPREAD_FAILURES"],
            "severity": round(min(system_failure_rate, 1.0), 2),
            "confidence": 0.75,
            "evidence": {
                "system_failure_rate": round(system_failure_rate, 2),
                "affected_issuers": len(issuer_stats),
            },
        })

    # ---------- Pick strongest hypothesis ----------
    if not hypotheses:
        return None

    best = max(hypotheses, key=lambda h: h.get("confidence", 0))
    return best


def analyze_issuer(issuer: str, events: list) -> dict | None:
    """
    Lightweight wrapper for dashboard & explainability views.
    Reuses the same reasoning logic as the agent.
    """

    if not events:
        return None

    # Filter only this issuer's events
    issuer_events = [e for e in events if e.get("issuer") == issuer]
    if not issuer_events:
        return None

    return reason_about_system(issuer_events)

