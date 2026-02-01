# SentinelPay - Agentic AI for Smart Payment Operations

> An intelligent agent system that autonomously detects payment system anomalies and takes corrective actions in real-time, with human oversight through override controls.

A production-ready agentic AI system that implements a complete **ORADAL (Observe → Reason → Decide → Act → Learn)** loop for payment operations monitoring and optimization.

## 🎯 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+ (for frontend)
- pip / npm or bun

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python -m app.main
# Backend runs on http://localhost:8000
```

### Frontend Setup
```bash
cd frontend
npm install  # or: bun install
npm run dev
```

Then visit: **http://localhost:5173**

### Frontend-Only (with Mock Data)
The frontend works completely standalone with auto-generated mock data:
```bash
cd frontend
npm install
npm run dev
```
Navigate to http://localhost:5173 and select a scenario from the dropdown to test different payment patterns.

## 🔄 How It Works: The ORADAL Loop

### **Observe** 👁️
```
System ingests real payment data:
├─ Transaction outcomes (SUCCESS/FAILURE)
├─ Error codes (ISSUER_DOWN, BANK_TIMEOUT, etc.)
├─ Latency measurements
├─ Payment methods (UPI, CARD, WALLET)
└─ Issuer information (HDFC, ICICI, SBI, AXIS)
```

### **Reason** 🧠
```
Pattern detection identifies:
├─ Issuer failure spikes (failure_rate > 25%)
├─ Latency degradation (avg_latency > 700ms)
├─ Retry storms (retry_ratio > 20%)
├─ Payment method fatigue (failure_rate > 30%)
└─ System-wide degradation
```

### **Decide** 🎯
```
Multi-action policy evaluation:
├─ Reroute traffic to fallback issuers
├─ Adjust retry strategies
├─ Suppress failing paths
├─ Reduce method traffic
├─ Enable fallback gateways
└─ Alert operations teams
```

### **Act** ⚙️
```
Guardrail-protected execution:
├─ Risk evaluation
├─ Confidence checking
├─ Safety constraints
├─ Execution mode selection
└─ Outcome tracking
```

### **Learn** 📚
```
Continuous improvement:
├─ Track action success rates
├─ Compute adjustment multipliers
├─ Detect rollback scenarios
└─ Adapt future decisions
```

## 📊 Dashboard Features

### Dashboard Page
- Global success/failure rates
- Per-issuer health cards
- Payment method statistics
- Real-time metrics

### Decisions Page
- Decision history with timestamps
- Hypotheses that led to decisions
- Execution results
- Learning impact

### Explainability Page
- Last reasoning hypothesis
- Decision rationale
- Trade-off analysis
- Learning statistics

### Override Page
- Manual intervention controls
- Emergency actions
- System overrides

## 🚀 API Endpoints

### Metrics
```
GET /api/dashboard/metrics           # System-wide stats
GET /api/dashboard/issuers           # Per-issuer health
```

### Decision Making
```
GET /api/decisions                   # Decision history
GET /api/explainability              # Reasoning & stats
POST /api/agent/step                 # Manual cycle
GET /api/agent/status                # Current status
```

### Learning
```
GET /api/learning/stats              # Learning metrics
POST /api/learning/reset             # Reset stats
GET /api/execution/log               # Action history
```

### Testing
```
POST /api/simulate/issuer-degradation  # Test scenario
POST /api/simulate/traffic-spike       # Load test
POST /api/debug/seed                   # Inject test data
GET /api/debug/state                   # Full state dump
```

## 🧪 Testing

Run comprehensive test scenarios:
```bash
cd backend
python test_oradal_loop.py
```

This runs 5 scenarios:
1. ✅ Normal operations
2. ✅ Issuer degradation detection
3. ✅ Agent learning & adaptation
4. ✅ Payment method fatigue
5. ✅ Complete ORADAL cycle

Expected output: All scenarios pass with agent making appropriate decisions.

## 📁 Project Structure

```
sentinelpay-ops-main/
├── backend/
│   ├── app/
│   │   ├── agent/            # ORADAL loop components
│   │   ├── actions/          # Action execution
│   │   ├── reasoner/         # Pattern detection
│   │   ├── observer/         # Metrics collection
│   │   ├── simulator/        # Payment event simulation
│   │   ├── state/            # Runtime state
│   │   ├── memory/           # State persistence
│   │   └── api/              # REST endpoints
│   ├── test_oradal_loop.py  # Comprehensive tests
│   ├── requirements.txt      # Python dependencies
│   └── IMPLEMENTATION.md     # Detailed docs
├── frontend/
│   ├── src/
│   │   ├── pages/            # Dashboard pages
│   │   ├── components/       # React components
│   │   └── lib/              # API client
│   └── package.json
└── SUBMISSION_SUMMARY.md     # Problem statement alignment
```

## 🔧 Configuration

### Reasoning Thresholds
Edit `app/reasoner/reasoner.py`:
```python
FAILURE_SPIKE_THRESHOLD = 0.25      # 25% failure rate
LATENCY_DEGRADATION_THRESHOLD = 700 # milliseconds
RETRY_STORM_THRESHOLD = 0.20        # 20% retry ratio
```

### Learning Parameters
Edit `app/agent/learner.py`:
```python
ROLLBACK_FAILURE_THRESHOLD = 3      # Consecutive failures
ROLLBACK_TIME_WINDOW = 300          # Seconds
```

### Decision Thresholds
Edit `app/agent/decision_engine.py`:
```python
CONFIDENCE_THRESHOLD = 0.50         # Min confidence
AUTO_EXECUTE_CONFIDENCE = 0.70      # For low risk
```

## 🛡️ Safety & Governance

### Autonomous Actions (No Approval Needed)
- ✅ Retry strategy adjustments
- ✅ Traffic rerouting
- ✅ Operations team alerts
- ✅ Metric collection

### Requires Human Review
- ⚠️ Retry suppression
- ⚠️ Traffic reduction
- ⚠️ Fallback gateway activation

### Explicitly Forbidden
- 🚫 Payment amount modification
- 🚫 Sensitive data exposure
- 🚫 Compliance bypass

## 📈 Monitoring & Debugging

### Check Agent Status
```bash
curl http://localhost:8000/api/agent/status
```

### View Decision History
```bash
curl http://localhost:8000/api/decisions
```

### Check Learning Stats
```bash
curl http://localhost:8000/api/learning/stats
```

### Full State Dump
```bash
curl http://localhost:8000/api/debug/state
```

## 🐛 Troubleshooting

### Agent Not Making Decisions
1. Check if events are being ingested: `GET /api/debug/state`
2. Verify events > 50 (REASONING_WINDOW_SIZE): `issuer_stats`
3. Check agent logs for errors

### Wrong Decision Type
1. Review hypothesis at `last_reasoning` endpoint
2. Adjust pattern thresholds in `reasoner.py`
3. Check utility calculations in `decision_engine.py`

### Actions Not Executing
1. Check execution mode: `GET /api/agent/status`
2. Verify guardrails: `app/agent/guardrails.py`
3. Review execution log: `GET /api/execution/log`

## 📚 Documentation

- **[IMPLEMENTATION.md](./backend/IMPLEMENTATION.md)** - Detailed technical documentation
- **[SUBMISSION_SUMMARY.md](./SUBMISSION_SUMMARY.md)** - Problem statement alignment
- **[test_oradal_loop.py](./backend/test_oradal_loop.py)** - Test scenarios and examples

## 🎓 Learning Resources

The system demonstrates:
1. **Real-time data processing** - Handles streaming payment events
2. **Pattern recognition** - Detects multiple failure scenarios
3. **Decision making under uncertainty** - Multi-action policy with trade-offs
4. **Online learning** - Adapts from outcomes
5. **Safety-first design** - Guardrails and execution modes
6. **Explainability** - Clear reasoning for all decisions

## 🤝 Contributing

To extend the system:

1. **Add new patterns**: Edit `app/reasoner/reasoner.py`
2. **Add new actions**: Edit `app/agent/decision_engine.py` and `app/actions/executor.py`
3. **Improve learning**: Edit `app/agent/learner.py`
4. **Add guardrails**: Edit `app/agent/guardrails.py`

## 📋 Requirements

### Backend
- FastAPI 0.128+
- Python 3.10+
- See `requirements.txt` for full list

### Frontend
- React 18+
- TypeScript
- Tailwind CSS
- See `frontend/package.json`

## 📄 License

Part of SentinelPay platform. All rights reserved.

## 🎉 Status

**✅ PRODUCTION READY**

The system has been tested and validated to:
- Complete full ORADAL cycles
- Detect multiple payment failure patterns
- Make informed decisions with trade-off analysis
- Execute safely with guardrails
- Learn from outcomes and adapt

Ready for deployment.

---

**Questions?** Check the documentation files or review the test scenarios.
