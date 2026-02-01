import { useDashboardData } from '@/hooks/useDashboardData';
import { ExplainabilityCard } from '@/components/explainability/ExplainabilityCard';
import { FileText, Eye, Zap, Brain, Activity } from 'lucide-react';
import { useScenario } from '@/contexts/ScenarioContext';

export default function Explainability() {
  const { explainability, globalMetrics, issuers } = useDashboardData();
  const { scenario, scenarioLabel } = useScenario();

  const highConfidenceCount = explainability.filter(e => e.confidence >= 85).length;
  const degradedIssuers = issuers.filter(i => i.status !== 'healthy').length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-semibold text-foreground">Explainability</h1>
        <p className="text-sm text-muted-foreground mt-1">Understand how the AI agent detects patterns and makes decisions</p>
      </div>

      {/* Introduction Card */}
      <div className="card-elevated rounded-lg p-4 border-l-4 border-l-primary">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Brain className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-card-foreground mb-1">How SentinelPay Detects Patterns</h3>
            <p className="text-xs text-muted-foreground">
              The AI agent continuously monitors payment flows across {issuers.length} issuers, analyzing success rates, 
              latency distributions, retry volumes, and error patterns. Currently tracking a global success rate of{' '}
              <span className="font-mono font-medium text-card-foreground">{(globalMetrics?.successRate ?? 0).toFixed(2)}%</span>{' '}
              with <span className="font-mono font-medium text-card-foreground">{(globalMetrics?.transactionsPerMinute ?? 0).toLocaleString()}</span> transactions per minute.
              {degradedIssuers > 0 && (
                <span className="text-status-degraded"> {degradedIssuers} issuer{degradedIssuers > 1 ? 's' : ''} currently showing degraded health.</span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card-elevated rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="h-4 w-4 text-primary" />
            <span className="metric-label">Patterns Detected</span>
          </div>
          <p className="metric-value text-foreground">{explainability.length}</p>
        </div>
        <div className="card-elevated rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="h-4 w-4 text-status-healthy" />
            <span className="metric-label">High Confidence</span>
          </div>
          <p className="metric-value text-status-healthy">{highConfidenceCount}</p>
        </div>
        <div className="card-elevated rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="h-4 w-4 text-primary" />
            <span className="metric-label">Issuers Monitored</span>
          </div>
          <p className="metric-value text-foreground">{issuers.length}</p>
        </div>
        <div className="card-elevated rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="h-4 w-4 text-primary" />
            <span className="metric-label">Active Scenario</span>
          </div>
          <p className="text-sm font-medium text-card-foreground truncate">{scenarioLabel}</p>
        </div>
      </div>

      {/* Pattern Cards */}
      <div>
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">Detected Patterns</h2>
        <div className="space-y-4">
          {explainability.length > 0 ? (
            explainability.map((item, index) => (
              <ExplainabilityCard key={item.id || `explainability-${index}`} item={item} />
            ))
          ) : (
            <div className="card-elevated rounded-lg p-8 text-center">
              <Eye className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-sm font-medium text-card-foreground mb-1">No Patterns Detected</h3>
              <p className="text-xs text-muted-foreground">
                System is operating normally. The agent will report patterns when anomalies are detected.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
