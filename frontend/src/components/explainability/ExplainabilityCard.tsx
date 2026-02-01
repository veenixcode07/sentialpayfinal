import { useState } from 'react';
import { ExplainabilityItem } from '@/types/dashboard';
import { cn } from '@/lib/utils';
import { 
  ChevronDown, 
  ChevronUp, 
  AlertCircle,
  Lightbulb,
  TrendingUp,
  TrendingDown,
  Link2,
  Activity,
  Gauge
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface ExplainabilityCardProps {
  item: ExplainabilityItem;
}

function formatTimeAgo(date?: Date): string {
  if (!date) return 'just now';
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  return `${Math.floor(seconds / 3600)}h ago`;
}

function getConfidenceLabel(confidence: number): string {
  if (confidence >= 90) return 'Very High';
  if (confidence >= 80) return 'High';
  if (confidence >= 70) return 'Moderate';
  return 'Low';
}

export function ExplainabilityCard({ item }: ExplainabilityCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const confidenceColor = item.confidence >= 85 ? 'text-status-healthy' : 
                          item.confidence >= 70 ? 'text-status-degraded' : 'text-muted-foreground';
  
  const confidenceBg = item.confidence >= 85 ? 'bg-status-healthy' : 
                       item.confidence >= 70 ? 'bg-status-degraded' : 'bg-muted-foreground';

  return (
    <div className="card-elevated rounded-lg overflow-hidden animate-fade-in">
      <div 
        className="p-4 cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Activity className="h-4 w-4 text-primary" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-xs font-mono text-muted-foreground">{formatTimeAgo(item.timestamp)}</span>
              <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 border-0 bg-current/10", confidenceColor)}>
                {getConfidenceLabel(item.confidence)} ({Math.round(item.confidence)}%)
              </Badge>
            </div>

            <h3 className="font-semibold text-sm text-card-foreground mb-1">{item.pattern}</h3>
            <p className="text-sm text-muted-foreground">{item.description}</p>
          </div>

          <div className="flex-shrink-0">
            {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
          </div>
        </div>

        {/* Confidence Indicator Bar */}
        <div className="mt-3 pl-12">
          <div className="flex items-center gap-2">
            <Gauge className="h-3 w-3 text-muted-foreground" />
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Signal Strength</span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-muted overflow-hidden">
            <div 
              className={cn("h-full rounded-full transition-all duration-500", confidenceBg)}
              style={{ width: `${item.confidence}%` }}
            />
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 border-t border-border bg-muted/20">
          <div className="pt-4">
            {/* Evidence Section */}
            <div className="mb-4">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Supporting Evidence</h4>
              <div className="grid gap-2">
                {item.evidence.map((evidence, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-card border border-border">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-card-foreground">{evidence.metric}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="font-mono text-sm font-medium text-card-foreground">{evidence.value}</span>
                        <span className="text-xs text-muted-foreground ml-2">/ {evidence.threshold}</span>
                      </div>
                      <div className={cn(
                        "flex items-center gap-1 text-xs font-mono px-2 py-0.5 rounded",
                        evidence.deviation.startsWith('+') ? "text-status-critical bg-status-critical/10" : "text-status-healthy bg-status-healthy/10"
                      )}>
                        {evidence.deviation.startsWith('+') ? 
                          <TrendingUp className="h-3 w-3" /> : 
                          <TrendingDown className="h-3 w-3" />
                        }
                        {evidence.deviation}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Natural Language Summary */}
            <div className="p-4 rounded-lg bg-card border border-border mb-4">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">What This Means</h4>
              <p className="text-sm text-card-foreground leading-relaxed">
                {item.confidence >= 85 
                  ? "The evidence strongly supports this pattern. The agent has high confidence in this detection and has likely already taken or recommended corrective action."
                  : item.confidence >= 70
                  ? "The pattern shows moderate evidence. The agent is monitoring closely and may recommend intervention if conditions worsen."
                  : "Early signals detected but not yet conclusive. The agent will continue gathering data before recommending action."
                }
              </p>
            </div>

            {/* Recommendation */}
            <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
              <div className="flex items-start gap-2">
                <Lightbulb className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-medium text-primary uppercase tracking-wider mb-1">Agent Recommendation</h4>
                  <p className="text-sm text-card-foreground">{item.recommendation}</p>
                </div>
              </div>
            </div>

            {/* Related Decisions */}
            {item.relatedDecisions.length > 0 && (
              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <Link2 className="h-3 w-3" />
                <span>This pattern informed {item.relatedDecisions.length} agent decision{item.relatedDecisions.length > 1 ? 's' : ''}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
