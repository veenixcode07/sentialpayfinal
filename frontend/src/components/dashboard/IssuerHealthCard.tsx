import { TrendingUp, TrendingDown, Minus, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IssuerHealth, StatusLevel } from '@/types/dashboard';

interface IssuerHealthCardProps {
  issuer: IssuerHealth;
}

const statusConfig: Record<StatusLevel, { color: string; bg: string; label: string }> = {
  healthy: { color: 'text-status-healthy', bg: 'bg-status-healthy/10', label: 'Healthy' },
  degraded: { color: 'text-status-degraded', bg: 'bg-status-degraded/10', label: 'Degraded' },
  critical: { color: 'text-status-critical', bg: 'bg-status-critical/10', label: 'Critical' },
};

const trendIcons = {
  up: TrendingUp,
  down: TrendingDown,
  stable: Minus,
};

export function IssuerHealthCard({ issuer }: IssuerHealthCardProps) {
  const status = statusConfig[issuer.status];
  const TrendIcon = trendIcons[issuer.trend];

  return (
    <div className={cn(
      "card-elevated rounded-lg p-4 transition-all hover:shadow-md data-refresh",
      issuer.status === 'critical' && "border-status-critical/30"
    )}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-sm text-card-foreground">{issuer.name}</h3>
          <span className="text-xs text-muted-foreground font-mono">{issuer.code}</span>
        </div>
        <div className={cn("px-2 py-0.5 rounded-full text-[10px] font-medium", status.bg, status.color)}>
          {status.label}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="metric-label mb-1">Success Rate</p>
          <div className="flex items-baseline gap-2">
            <span className={cn(
              "metric-value",
              issuer.successRate >= 95 ? "text-status-healthy" : 
              issuer.successRate >= 92 ? "text-status-degraded" : "text-status-critical"
            )}>
              {issuer.successRate.toFixed(1)}%
            </span>
            <TrendIcon className={cn(
              "h-3 w-3",
              issuer.trend === 'up' ? "text-status-healthy" : 
              issuer.trend === 'down' ? "text-status-critical" : "text-muted-foreground"
            )} />
          </div>
        </div>
        <div>
          <p className="metric-label mb-1">Latency</p>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-muted-foreground" />
            <span className={cn(
              "font-mono text-lg font-medium",
              issuer.latency <= 150 ? "text-status-healthy" : 
              issuer.latency <= 200 ? "text-status-degraded" : "text-status-critical"
            )}>
              {issuer.latency}ms
            </span>
          </div>
        </div>
      </div>

      {/* Health bar */}
      <div className="mt-3 h-1 rounded-full bg-muted overflow-hidden">
        <div 
          className={cn(
            "h-full rounded-full transition-all duration-500",
            issuer.status === 'healthy' ? "bg-status-healthy" :
            issuer.status === 'degraded' ? "bg-status-degraded" : "bg-status-critical"
          )}
          style={{ width: `${issuer.successRate}%` }}
        />
      </div>
    </div>
  );
}
