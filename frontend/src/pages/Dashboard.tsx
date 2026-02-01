import { useDashboardData } from '@/hooks/useDashboardData';
import { IssuerHealthCard } from '@/components/dashboard/IssuerHealthCard';
import { GlobalMetricsBar } from '@/components/dashboard/GlobalMetricsBar';
import { PaymentMethodTable } from '@/components/dashboard/PaymentMethodTable';
import { Brain, AlertTriangle } from 'lucide-react';
import { useScenario } from '@/contexts/ScenarioContext';
import { cn } from '@/lib/utils';

export default function Dashboard() {
  const { issuers, paymentMethods, globalMetrics, decisions } = useDashboardData();
  const { scenario, scenarioLabel } = useScenario();

  // Safely handle decisions array
  const recentAction = Array.isArray(decisions) ? decisions.find(d => d.status === 'executed') : null;
  const criticalIssuers = issuers.filter(i => i.status === 'critical');
  const degradedIssuers = issuers.filter(i => i.status === 'degraded');

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Operations Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Real-time payment system health and AI agent activity</p>
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-xs text-muted-foreground">Scenario</p>
          <p className="text-sm font-medium text-primary">{scenarioLabel}</p>
        </div>
      </div>

      {/* Critical Alert Banner */}
      {criticalIssuers.length > 0 && (
        <div className="card-elevated rounded-lg p-4 border-l-4 border-l-status-critical bg-status-critical/5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-status-critical/10 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="h-4 w-4 text-status-critical" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-status-critical mb-1">
                {criticalIssuers.length} Critical Issuer{criticalIssuers.length > 1 ? 's' : ''} Detected
              </h3>
              <p className="text-xs text-muted-foreground">
                {criticalIssuers.map(i => i.name).join(', ')} {criticalIssuers.length > 1 ? 'are' : 'is'} experiencing critical degradation. 
                The agent is actively mitigating impact.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Global Metrics */}
      <GlobalMetricsBar metrics={globalMetrics} />

      {/* Recent Agent Action */}
      {recentAction && (
        <div className={cn(
          "card-elevated rounded-lg p-4 border-l-4 border-l-primary",
          scenario !== 'normal' && "animate-pulse-slow"
        )}>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Brain className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-xs font-medium text-primary uppercase tracking-wider">Latest Agent Action</span>
                <span className="text-xs text-muted-foreground font-mono">
                  {Math.round(recentAction.confidence)}% confidence
                </span>
                <span className={cn(
                  "text-[10px] px-1.5 py-0.5 rounded font-medium",
                  recentAction.riskLevel === 'critical' ? "bg-status-critical/10 text-status-critical" :
                  recentAction.riskLevel === 'high' ? "bg-status-critical/10 text-status-critical" :
                  recentAction.riskLevel === 'medium' ? "bg-status-degraded/10 text-status-degraded" :
                  "bg-status-healthy/10 text-status-healthy"
                )}>
                  {recentAction.riskLevel.toUpperCase()} RISK
                </span>
              </div>
              <p className="text-sm font-medium text-card-foreground">{recentAction.action}</p>
              <p className="text-xs text-status-healthy mt-1">{recentAction.impact}</p>
            </div>
          </div>
        </div>
      )}

      {/* Issuer Health Cards */}
      <div>
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">
          Issuer Health
          {degradedIssuers.length > 0 && (
            <span className="ml-2 text-status-degraded">
              ({degradedIssuers.length} degraded)
            </span>
          )}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {issuers.map((issuer) => (
            <IssuerHealthCard key={issuer.code} issuer={issuer} />
          ))}
        </div>
      </div>

      {/* Payment Methods Table */}
      <PaymentMethodTable methods={paymentMethods} />
    </div>
  );
}
