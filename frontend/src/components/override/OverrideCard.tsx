import { useState, useEffect } from 'react';
import { OverrideRequest } from '@/types/dashboard';
import { cn } from '@/lib/utils';
import { 
  Shield, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Percent,
  RotateCcw,
  Timer
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface OverrideCardProps {
  override: OverrideRequest & { affectedTrafficPercent?: number };
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

function formatTimeRemaining(expiresAt: Date): string {
  const seconds = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

function getExpiryProgress(expiresAt: Date, createdAt: Date): number {
  const total = expiresAt.getTime() - createdAt.getTime();
  const remaining = expiresAt.getTime() - Date.now();
  return Math.max(0, Math.min(100, (remaining / total) * 100));
}

export function OverrideCard({ override, onApprove, onReject }: OverrideCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState(formatTimeRemaining(override.expiresAt));
  const [expiryProgress, setExpiryProgress] = useState(100);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = override.expiresAt.getTime() - Date.now();
      if (remaining <= 0) {
        setIsExpired(true);
        clearInterval(interval);
      } else {
        setTimeRemaining(formatTimeRemaining(override.expiresAt));
        setExpiryProgress(getExpiryProgress(override.expiresAt, override.timestamp));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [override.expiresAt, override.timestamp]);

  const isPending = override.status === 'pending' && !isExpired;
  const decision = override.decision;
  const affectedPercent = override.affectedTrafficPercent ?? 0;

  return (
    <div className={cn(
      "card-elevated rounded-lg overflow-hidden animate-fade-in",
      isPending && "border-status-degraded/50 ring-1 ring-status-degraded/20"
    )}>
      <div className="p-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-10 h-10 rounded-lg flex items-center justify-center",
              isPending ? "bg-status-degraded/10" : "bg-muted"
            )}>
              <Shield className={cn(
                "h-5 w-5",
                isPending ? "text-status-degraded" : "text-muted-foreground"
              )} />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-card-foreground">Human Override Required</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-status-critical/10 text-status-critical border-0">
                  {decision.riskLevel.toUpperCase()} RISK
                </Badge>
                {isPending && (
                  <div className="flex items-center gap-1 text-xs text-status-degraded">
                    <Clock className="h-3 w-3" />
                    <span className="font-mono">{timeRemaining}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {!isPending && (
            <Badge variant="outline" className={cn(
              "text-xs",
              override.status === 'approved' ? "bg-status-healthy/10 text-status-healthy border-0" :
              override.status === 'rejected' ? "bg-status-critical/10 text-status-critical border-0" :
              "bg-muted text-muted-foreground"
            )}>
              {override.status === 'approved' ? <CheckCircle className="h-3 w-3 mr-1" /> : 
               override.status === 'rejected' ? <XCircle className="h-3 w-3 mr-1" /> : null}
              {override.status.charAt(0).toUpperCase() + override.status.slice(1)}
            </Badge>
          )}
        </div>

        {/* Auto-Expiry Progress Bar */}
        {isPending && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
              <div className="flex items-center gap-1">
                <Timer className="h-3 w-3" />
                <span>Auto-expires in {timeRemaining}</span>
              </div>
              <span className="font-mono">{Math.round(expiryProgress)}%</span>
            </div>
            <Progress 
              value={expiryProgress} 
              className="h-1.5"
            />
          </div>
        )}

        {/* Decision Details */}
        <div className="p-3 rounded-lg bg-muted/50 mb-4">
          <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Proposed Action</h4>
          <p className="text-sm font-medium text-card-foreground mb-1">{decision.action}</p>
          <p className="text-xs text-muted-foreground">{decision.reason}</p>
          <div className="mt-3 flex items-center gap-3 flex-wrap">
            <Badge variant="outline" className="text-[10px] border-border">
              {Math.round(decision.confidence)}% confidence
            </Badge>
            {affectedPercent > 0 && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Percent className="h-3 w-3" />
                <span><strong className="text-card-foreground">{affectedPercent}%</strong> traffic affected</span>
              </div>
            )}
            <span className="text-xs text-status-healthy">{decision.impact}</span>
          </div>
        </div>

        {/* Guardrails */}
        <div 
          className="cursor-pointer"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              Safety Guardrails ({override.guardrails.length})
            </h4>
            {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
          </div>
        </div>

        {isExpanded && (
          <div className="space-y-2 mb-4 p-3 rounded-lg bg-status-healthy/5 border border-status-healthy/10">
            {override.guardrails.map((guardrail, index) => (
              <div key={index} className="flex items-start gap-2 text-sm text-card-foreground">
                <CheckCircle className="h-4 w-4 text-status-healthy mt-0.5 flex-shrink-0" />
                <span>{guardrail}</span>
              </div>
            ))}
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-3 pt-3 border-t border-status-healthy/10">
              <RotateCcw className="h-4 w-4" />
              <span>One-click rollback available immediately after execution</span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {isPending && (
          <div className="flex gap-3 pt-4 border-t border-border">
            <Button 
              onClick={() => onApprove(override.id)}
              className="flex-1 bg-status-healthy hover:bg-status-healthy/90 text-white"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Approve Action
            </Button>
            <Button 
              onClick={() => onReject(override.id)}
              variant="outline"
              className="flex-1 border-status-critical/50 text-status-critical hover:bg-status-critical/10"
            >
              <XCircle className="h-4 w-4 mr-2" />
              Reject
            </Button>
          </div>
        )}

        {override.status === 'approved' && override.approvedBy && (
          <div className="pt-4 border-t border-border">
            <div className="flex items-center gap-2 text-sm text-status-healthy">
              <CheckCircle className="h-4 w-4" />
              <span>Action executed successfully</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Approved by {override.approvedBy} at {override.approvedAt?.toLocaleTimeString()}
            </p>
          </div>
        )}

        {override.status === 'rejected' && (
          <div className="pt-4 border-t border-border">
            <div className="flex items-center gap-2 text-sm text-status-critical">
              <XCircle className="h-4 w-4" />
              <span>Action rejected — no changes made</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Agent will continue monitoring and may propose alternative actions.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
