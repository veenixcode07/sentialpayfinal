import threading
import time

from app.state.runtime_state import issuer_stats
from app.reasoner.reasoner import reason_about_system
from app.agent.decision_engine import decide
from app.agent.guardrails import evaluate_risk
from app.actions.executor import act
from app.agent.learner import record_outcome, should_rollback
from app.observer.metrics_collector import collect_event
from app.memory.state import agent_state

_AGENT_RUNNING = False
_AGENT_THREAD = None

REASONING_WINDOW_SIZE = 50


def agent_step():
    """
    Executes ONE complete observe → reason → decide → act → learn cycle
    """

    # -------- OBSERVE --------
    all_events = []
    for data in issuer_stats.values():
        all_events.extend(list(data["events"]))

    if len(all_events) < REASONING_WINDOW_SIZE:
        return None

    window = all_events[-REASONING_WINDOW_SIZE:]

    # -------- REASON --------
    hypothesis = reason_about_system(window)
    if not hypothesis:
        return None

    # Store reasoning for explainability
    agent_state["last_reasoning"] = hypothesis

    # -------- DECIDE --------
    decision = decide(hypothesis)
    if not decision:
        return None

    # -------- GUARDRAILS CHECK --------
    guardrail_check = evaluate_risk(decision)
    if not guardrail_check.get("allowed", False):
        decision["mode"] = guardrail_check.get("mode", "RECOMMEND_ONLY")

    # -------- ACT --------
    result = act(decision)

    # -------- LEARN --------
    if result.get("executed"):
        success = result.get("success", False)
        record_outcome(decision["action"], success)

        # Check if rollback is needed
        if should_rollback(decision["action"], result.get("recent_failures", 0)):
            result["rollback_triggered"] = True

    # -------- METRICS & HISTORY --------
    collect_event(
        issuer=hypothesis.get("issuer"),
        decision=decision,
        result=result,
    )

    # Update agent state for API exposure
    agent_state["last_action"] = decision
    agent_state["decision_history"].append({
        "timestamp": time.time(),
        "hypothesis": hypothesis,
        "decision": decision,
        "result": result,
    })

    # Keep history reasonable size
    if len(agent_state["decision_history"]) > 100:
        agent_state["decision_history"] = agent_state["decision_history"][-100:]

    return {
        "hypothesis": hypothesis,
        "decision": decision,
        "result": result,
        "guardrail_check": guardrail_check,
    }


def _agent_loop():
    global _AGENT_RUNNING
    while _AGENT_RUNNING:
        try:
            agent_step()
        except Exception as e:
            print("[Agent Loop Error]", e)
        time.sleep(3)


def start_agent():
    global _AGENT_RUNNING, _AGENT_THREAD
    if _AGENT_RUNNING:
        return

    _AGENT_RUNNING = True
    _AGENT_THREAD = threading.Thread(target=_agent_loop, daemon=True)
    _AGENT_THREAD.start()

    print("✅ Agent loop started")


def stop_agent():
    global _AGENT_RUNNING
    _AGENT_RUNNING = False
