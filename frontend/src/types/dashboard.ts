export type StatusLevel = 'healthy' | 'degraded' | 'critical';
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type ActionType = 'route_switch' | 'retry_limit' | 'circuit_breaker' | 'fallback' | 'alert';

export interface IssuerHealth {
  id: string;
  name: string;
  code: string;
  successRate: number;
  latency: number;
  status: StatusLevel;
  trend: 'up' | 'down' | 'stable';
  lastUpdated: Date;
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: 'upi' | 'card' | 'wallet' | 'netbanking';
  successRate: number;
  volume: number;
  avgLatency: number;
  status: StatusLevel;
}

export interface GlobalMetrics {
  successRate: number;
  successRateTrend: number;
  transactionsPerMinute: number;
  tpmTrend: number;
  avgLatency: number;
  latencyTrend: number;
  activeAlerts: number;
  revenueProtected: number;
}

export interface AgentDecision {
  id: string;
  timestamp: Date;
  type: ActionType;
  action: string;
  reason: string;
  confidence: number;
  riskLevel: RiskLevel;
  impact: string;
  status: 'executed' | 'pending' | 'rejected' | 'expired';
  details: string[];
  metrics?: {
    before: number;
    after: number;
    label: string;
  };
}

export interface ExplainabilityItem {
  id: string;
  timestamp: Date;
  pattern: string;
  description: string;
  confidence: number;
  evidence: {
    metric: string;
    value: string;
    threshold: string;
    deviation: string;
  }[];
  recommendation: string;
  relatedDecisions: string[];
}

export interface OverrideRequest {
  id: string;
  timestamp: Date;
  decision: AgentDecision;
  expiresAt: Date;
  guardrails: string[];
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  approvedBy?: string;
  approvedAt?: Date;
}
