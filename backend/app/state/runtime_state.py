from collections import defaultdict, deque
import time

issuer_stats = defaultdict(lambda: {
    "events": deque(maxlen=200),
    "last_decision": None,
    "health": "HEALTHY"
})
