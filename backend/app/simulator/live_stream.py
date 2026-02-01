import time
import random
import threading
from app.simulator.payment_simulator import generate_transaction
from app.observer.metrics_collector import collect_event

_streaming = False
_stream_thread = None
_event_count = 0


def run_live_stream():
    """
    Continuously generate and stream payment events into the system.
    This simulates real payment transactions happening.
    """
    global _event_count

    while True:
        try:
            event = generate_transaction()
            collect_event(event=event)
            _event_count += 1

            # Vary the timing to simulate real-world traffic patterns
            # Most transactions come quickly, occasional batch
            if random.random() < 0.1:
                # Occasional burst (10% of the time, faster)
                time.sleep(0.2)
            else:
                # Normal cadence
                time.sleep(0.6)

        except Exception as e:
            print(f"[Live Stream Error] {e}")
            time.sleep(1)


def start_live_stream():
    """Start the payment event stream in a background thread."""
    global _streaming, _stream_thread

    if _streaming:
        return {"status": "already_running"}

    _streaming = True
    _stream_thread = threading.Thread(target=run_live_stream, daemon=True)
    _stream_thread.start()

    return {"status": "started"}


def stop_live_stream():
    """Stop the payment event stream."""
    global _streaming
    _streaming = False
    return {"status": "stopped"}


def get_stream_stats() -> dict:
    """Get statistics about the streaming payment data."""
    return {
        "running": _streaming,
        "events_generated": _event_count,
    }


def simulate_issuer_degradation(issuer: str, duration_seconds: int = 30):
    """
    Inject a simulated failure scenario into the live stream.
    This is useful for testing the agent's response to known issues.
    """
    from app.simulator.payment_simulator import ISSUERS, METHODS, ERRORS

    def degradation_generator():
        end_time = time.time() + duration_seconds

        while time.time() < end_time:
            # Generate a transaction with high failure rate for this issuer
            failed = random.random() < 0.60  # 60% failure rate

            event = {
                "txn_id": f"sim-{int(time.time()*1000)}",
                "issuer": issuer,
                "method": random.choice(METHODS),
                "latency_ms": random.randint(800, 3500),  # High latency
                "attempt": random.choice([1, 2, 3]),  # More retries
                "outcome": "FAILURE" if failed else "SUCCESS",
                "error_code": random.choice(["ISSUER_DOWN", "BANK_TIMEOUT", None]),
                "timestamp": time.time(),
            }

            collect_event(event=event)
            time.sleep(0.5)

    # Run in background thread
    threading.Thread(target=degradation_generator, daemon=True).start()
    return {"status": "degradation_simulation_started", "issuer": issuer}


def simulate_payment_spike(volume_multiplier: float = 3.0, duration_seconds: int = 20):
    """
    Simulate a traffic spike to test agent behavior under load.
    """

    def spike_generator():
        end_time = time.time() + duration_seconds

        while time.time() < end_time:
            # Generate multiple transactions in rapid succession
            for _ in range(int(volume_multiplier)):
                event = generate_transaction()
                collect_event(event=event)

            time.sleep(0.3)  # Shorter interval

    threading.Thread(target=spike_generator, daemon=True).start()
    return {"status": "spike_simulation_started", "multiplier": volume_multiplier}
