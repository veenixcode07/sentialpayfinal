import { useState } from 'react';
import { 
  ArrowRightLeft, 
  RotateCcw, 
  Shield, 
  LifeBuoy, 
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Check,
  Clock,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AgentDecision, ActionType, RiskLevel } from '@/types/dashboard';
import { Badge } from '@/components/ui/badge';

interface DecisionTimelineProps {
  decisions: AgentDecision[];
}

const actionIcons: Record<ActionType, typeof ArrowRightLeft> = {
  route_switch: ArrowRightLeft,
  retry_limit: RotateCcw,
  circuit_breaker: Shield,
  fallback: LifeBuoy,
  alert: AlertTriangle,
};

const riskConfig: Record<RiskLevel, { color: string; bg: string }> = {
  low: { color: 'text-status-healthy', bg: 'bg-status-healthy/10' },
  medium: { color: 'text-status-degraded', bg: 'bg-status-degraded/10' },
  high: { color: 'text-status-critical', bg: 'bg-status-critical/10' },
  critical: { color: 'text-status-critical', bg: 'bg-status-critical/20' },
};

const statusIcons = {
  executed: Check,
  pending: Clock,
  rejected: X,
  expired: Clock,
};

function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  return `${Math.floor(seconds / 3600)}h ago`;
}

function DecisionCard({ decision, index }: { decision: any; index: number }) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Map API data to component expectations
  const riskLevel = decision.risk_level || decision.riskLevel || 'low';
  const risk = riskConfig[riskLevel as RiskLevel] || riskConfig.low;
  const timestamp = typeof decision.timestamp === 'number' ? new Date(decision.timestamp * 1000) : new Date(decision.timestamp);
  const action = decision.action || 'Unknown Action';
  const reason = Array.isArray(decision.reason) ? decision.reason.join(', ') : (decision.reason || 'No reason provided');
  const confidence = Math.round((decision.confidence || 0) * 100);
  
  // Use a safe icon lookup
  const Icon = actionIcons[action as ActionType] || AlertTriangle;
  const StatusIcon = statusIcons.executed;

  return (
    <div className="card-elevated rounded-lg overflow-hidden animate-fade-in">
      <div 
        className="p-4 cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start gap-3">
          <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0", risk.bg)}>
            <Icon className={cn("h-4 w-4", risk.color)} />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-xs font-mono text-muted-foreground">{formatTimeAgo(timestamp)}</span>
              <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0", risk.bg, risk.color, "border-0")}>
                {riskLevel.toUpperCase()}
              </Badge>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-border">
                {Math.round(confidence)}% confidence
              </Badge>
            </div>
            
            <h3 className="font-medium text-sm text-card-foreground mb-1">{action}</h3>
            <p className="text-xs text-muted-foreground line-clamp-2">{reason}</p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <div className={cn(
              "flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium",
              decision.status === 'executed' ? "bg-status-healthy/10 text-status-healthy" :
              decision.status === 'pending' ? "bg-status-degraded/10 text-status-degraded" :
              "bg-muted text-muted-foreground"
            )}>
              <StatusIcon className="h-3 w-3" />
              {decision.status}
            </div>
            {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
          </div>
        </div>

        {decision.impact && (
          <div className="mt-3 pl-12">
            <span className="text-xs font-medium text-status-healthy">{decision.impact}</span>
          </div>
        )}
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 border-t border-border bg-muted/20">
          <div className="pt-4 pl-12">
            <h4 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Details</h4>
            <p className="text-sm text-card-foreground mb-2">Action: <span className="font-mono">{action}</span></p>
            <p className="text-sm text-card-foreground">Mode: <span className="font-mono">{decision.mode || 'AUTO_EXECUTE'}</span></p>
            <p className="text-sm text-card-foreground">Utility Score: <span className="font-mono">{decision.utility_score || 'N/A'}</span></p>
          </div>
        </div>
      )}
    </div>
  );
}

export function DecisionTimeline({ decisions }: DecisionTimelineProps) {
  return (
    <div className="space-y-3">
      {decisions.map((decision, index) => (
        <DecisionCard key={`decision-${index}`} decision={decision} index={index} />
      ))}
    </div>
  );
}
