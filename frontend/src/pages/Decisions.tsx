import { useDashboardData } from '@/hooks/useDashboardData';
import { DecisionTimeline } from '@/components/decisions/DecisionTimeline';
import { Brain, Activity, TrendingUp, Shield, Clock } from 'lucide-react';
import { useScenario } from '@/contexts/ScenarioContext';

export default function Decisions() {
  const { decisions } = useDashboardData();
  const { scenarioLabel } = useScenario();

  const executedCount = decisions.filter(d => d.status === 'executed').length;
  const pendingCount = decisions.filter(d => d.status === 'pending').length;
  const avgConfidence = decisions.length > 0 
    ? Math.round((decisions.reduce((acc, d) => acc + (d.confidence || 0), 0) / decisions.length) * 100)
    : 0;

  // Find the most recent action
  const latestAction = decisions[0];
  const latestActionTime = latestAction 
    ? Math.floor((Date.now() - (typeof latestAction.timestamp === 'number' ? latestAction.timestamp * 1000 : new Date(latestAction.timestamp).getTime())) / 1000)
    : null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-semibold text-foreground">Agent Decisions</h1>
        <p className="text-sm text-muted-foreground mt-1">Timeline of autonomous AI interventions and recommendations</p>
      </div>

      {/* Latest Action Banner */}
      {latestAction && latestActionTime !== null && latestActionTime < 120 && (
        <div className="card-elevated rounded-lg p-4 border-l-4 border-l-primary animate-pulse-slow">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Brain className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium text-primary uppercase tracking-wider">Latest Action</span>
                <span className="text-xs text-muted-foreground font-mono">
                  {latestActionTime}s ago • {Math.round((latestAction.confidence || 0) * 100)}% confidence
                </span>
              </div>
              <p className="text-sm font-medium text-card-foreground">{latestAction.action}</p>
              {latestAction.impact && (
                <p className="text-xs text-status-healthy mt-1">{latestAction.impact}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card-elevated rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="h-4 w-4 text-primary" />
            <span className="metric-label">Total Actions</span>
          </div>
          <p className="metric-value text-foreground">{decisions.length}</p>
        </div>
        <div className="card-elevated rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="h-4 w-4 text-status-healthy" />
            <span className="metric-label">Executed</span>
          </div>
          <p className="metric-value text-status-healthy">{executedCount}</p>
        </div>
        <div className="card-elevated rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-4 w-4 text-status-degraded" />
            <span className="metric-label">Pending Review</span>
          </div>
          <p className="metric-value text-status-degraded">{pendingCount}</p>
        </div>
        <div className="card-elevated rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <span className="metric-label">Avg Confidence</span>
          </div>
          <p className="metric-value text-primary">{avgConfidence}%</p>
        </div>
      </div>

      {/* Decision Timeline */}
      <div>
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">
          Decision Timeline — {scenarioLabel}
        </h2>
        <DecisionTimeline decisions={decisions} />
      </div>
    </div>
  );
}
