import { TrendingUp, TrendingDown, Activity, Clock, AlertTriangle, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlobalMetrics } from '@/types/dashboard';

interface GlobalMetricsBarProps {
  metrics: GlobalMetrics | null;
}

export function GlobalMetricsBar({ metrics }: GlobalMetricsBarProps) {
  if (!metrics) return null;

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `₹${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`;
    return `₹${value}`;
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 data-refresh">
      <div className="card-elevated rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <Activity className="h-4 w-4 text-primary" />
          <span className="metric-label">Success Rate</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="metric-value text-status-healthy">{(metrics.successRate ?? 0).toFixed(2)}%</span>
          <span className={cn(
            "text-xs font-mono flex items-center gap-0.5",
            (metrics.successRateTrend ?? 0) >= 0 ? "text-status-healthy" : "text-status-critical"
          )}>
            {(metrics.successRateTrend ?? 0) >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {Math.abs(metrics.successRateTrend ?? 0).toFixed(2)}%
          </span>
        </div>
      </div>

      <div className="card-elevated rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          <span className="metric-label">Txns/Min</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="metric-value text-foreground">{(metrics.transactionsPerMinute ?? 0).toLocaleString()}</span>
          <span className={cn(
            "text-xs font-mono flex items-center gap-0.5",
            (metrics.tpmTrend ?? 0) >= 0 ? "text-status-healthy" : "text-status-critical"
          )}>
            {(metrics.tpmTrend ?? 0) >= 0 ? "+" : ""}{metrics.tpmTrend ?? 0}
          </span>
        </div>
      </div>

      <div className="card-elevated rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <Clock className="h-4 w-4 text-primary" />
          <span className="metric-label">Avg Latency</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className={cn(
            "metric-value",
            (metrics.avgLatency ?? 0) <= 150 ? "text-status-healthy" : 
            (metrics.avgLatency ?? 0) <= 200 ? "text-status-degraded" : "text-status-critical"
          )}>
            {metrics.avgLatency ?? 0}ms
          </span>
          <span className={cn(
            "text-xs font-mono flex items-center gap-0.5",
            (metrics.latencyTrend ?? 0) <= 0 ? "text-status-healthy" : "text-status-critical"
          )}>
            {(metrics.latencyTrend ?? 0) > 0 ? "+" : ""}{metrics.latencyTrend ?? 0}ms
          </span>
        </div>
      </div>

      <div className="card-elevated rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <DollarSign className="h-4 w-4 text-primary" />
          <span className="metric-label">Revenue Protected</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="metric-value text-status-healthy">{formatCurrency(metrics.revenueProtected ?? 0)}</span>
          <span className="text-[10px] text-muted-foreground">today</span>
        </div>
      </div>
    </div>
  );
}
