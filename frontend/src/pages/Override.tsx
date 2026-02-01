import { useDashboardData } from '@/hooks/useDashboardData';
import { OverrideCard } from '@/components/override/OverrideCard';
import { Shield, CheckCircle, XCircle, Clock, AlertTriangle, History } from 'lucide-react';
import { useScenario } from '@/contexts/ScenarioContext';

export default function Override() {
  const { overrides, approveOverride, rejectOverride } = useDashboardData();
  const { scenario } = useScenario();

  // Filter by status
  const pendingOverrides = Array.isArray(overrides) ? overrides.filter(o => o.status === 'pending') : [];
  const resolvedOverrides = Array.isArray(overrides) ? overrides.filter(o => o.status !== 'pending') : [];
  const approvedCount = Array.isArray(overrides) ? overrides.filter(o => o.status === 'approved').length : 0;
  const rejectedCount = Array.isArray(overrides) ? overrides.filter(o => o.status === 'rejected').length : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-semibold text-foreground">Human Override</h1>
        <p className="text-sm text-muted-foreground mt-1">Review and approve high-risk agent actions before execution</p>
      </div>

      {/* Safety Notice */}
      <div className="card-elevated rounded-lg p-4 border-l-4 border-l-status-degraded">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-status-degraded/10 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="h-4 w-4 text-status-degraded" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-card-foreground mb-1">Human-in-the-Loop Governance</h3>
            <p className="text-xs text-muted-foreground">
              High-risk actions identified by the AI agent require human approval before execution. 
              Each request includes safety guardrails and auto-expires after 5 minutes to prevent stale decisions.
              The agent cannot bypass this control for actions above its confidence threshold.
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card-elevated rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-4 w-4 text-status-degraded" />
            <span className="metric-label">Pending</span>
          </div>
          <p className="metric-value text-status-degraded">{pendingOverrides.length}</p>
        </div>
        <div className="card-elevated rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="h-4 w-4 text-status-healthy" />
            <span className="metric-label">Approved</span>
          </div>
          <p className="metric-value text-status-healthy">{approvedCount}</p>
        </div>
        <div className="card-elevated rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="h-4 w-4 text-status-critical" />
            <span className="metric-label">Rejected</span>
          </div>
          <p className="metric-value text-status-critical">{rejectedCount}</p>
        </div>
        <div className="card-elevated rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="h-4 w-4 text-primary" />
            <span className="metric-label">Guardrails Active</span>
          </div>
          <p className="metric-value text-primary">5</p>
        </div>
      </div>

      {/* Pending Approvals */}
      {pendingOverrides.length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
            <Clock className="h-4 w-4 text-status-degraded" />
            Pending Approvals ({pendingOverrides.length})
          </h2>
          <div className="space-y-4">
            {pendingOverrides.map((override) => (
              <OverrideCard
                key={override.id}
                override={override}
                onApprove={approveOverride}
                onReject={rejectOverride}
              />
            ))}
          </div>
        </div>
      )}

      {/* Resolved / No Pending */}
      <div>
        {resolvedOverrides.length > 0 ? (
          <>
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
              <History className="h-4 w-4" />
              Recent Decisions
            </h2>
            <div className="space-y-4">
              {resolvedOverrides.map((override) => (
                <OverrideCard
                  key={override.id}
                  override={override}
                  onApprove={approveOverride}
                  onReject={rejectOverride}
                />
              ))}
            </div>
          </>
        ) : pendingOverrides.length === 0 ? (
          <div className="card-elevated rounded-lg p-8 text-center">
            <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-sm font-medium text-card-foreground mb-1">No Override Requests</h3>
            <p className="text-xs text-muted-foreground">
              All current agent actions are within autonomous operation thresholds.
              {scenario !== 'high_risk_pending' && (
                <span className="block mt-2 text-primary">
                  Tip: Switch to "High-Risk Pending" scenario to see override requests.
                </span>
              )}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
