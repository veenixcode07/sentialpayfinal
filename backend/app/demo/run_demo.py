"""
Simple demo script to simulate repeated failing transactions for an issuer,
invoke the agent step, and print the decision/execution results and learner stats.

Run locally from the project root (inside the same virtualenv):

python -m app.demo.run_demo

This does not start the FastAPI server; it invokes the agent logic directly
using in-process imports so you can verify the reason->decide->act->learn loop.
"""
import time
import uuid
from app.state.runtime_state import issuer_stats
from app.agent.agent_loop import agent_step
from app.agent.learner import stats as learner_stats


def make_event(issuer, status="FAILED", latency=3000):
    return {
        "txn_id": str(uuid.uuid4()),
        "issuer": issuer,
        "method": "UPI",
        "latency": latency,
        "status": status,
        "error": "ISSUER_DOWN" if status == "FAILED" else None,
        "timestamp": time.time(),
    }


def seed_failures(issuer, n=15):
    for _ in range(n):
        evt = make_event(issuer, status="FAILED", latency=3000)
        issuer_stats[issuer]["events"].append(evt)


def show_state(issuer):
    s = issuer_stats[issuer]
    print(f"== Issuer: {issuer} ==")
    print(f"Events stored: {len(s['events'])}")
    if s.get("last_decision"):
        print("Last decision:", s["last_decision"])
    if s.get("last_result"):
        print("Last execution result:", s["last_result"])


def run_demo():
    issuer = "HDFC"
    print("Seeding failing events...")
    seed_failures(issuer, n=15)
    print("Running agent step...")
    out = agent_step()
    print("Agent step output:")
    print(out)
    print()
    show_state(issuer)
    print()
    print("Learner stats:")
    print(learner_stats())


if __name__ == "__main__":
    run_demo()
