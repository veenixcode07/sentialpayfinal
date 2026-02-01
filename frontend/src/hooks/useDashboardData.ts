import { useState, useEffect, useCallback, useRef } from 'react';
import { useScenario } from '@/contexts/ScenarioContext';
import * as mockDataService from '@/lib/mockData';

/**
 * Real-time dashboard hook with mock data
 * - Generates realistic fake data
 * - Updates based on scenario changes
 * - Simulates autonomous agent behavior
 */

export function useDashboardData(refreshInterval = 2500) {
  const { scenario } = useScenario();

  const [issuers, setIssuers] = useState<any[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [globalMetrics, setGlobalMetrics] = useState<any | null>(null);
  const [decisions, setDecisions] = useState<any[]>([]);
  const [explainability, setExplainability] = useState<any[]>([]);
  const [overrides, setOverrides] = useState<any[]>([]);
  const [overrideActions, setOverrideActions] = useState<Map<string, string>>(new Map());
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const mountedRef = useRef(true);
  useEffect(() => () => { mountedRef.current = false; }, []);

  /**
   * Generate and process mock data
   */
  const fetchData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      // Set scenario for mock data generation
      mockDataService.setScenario(scenario);

      // Generate mock metrics
      const metrics = mockDataService.generateMetrics();
      
      // Extract issuer data
      const issuersArr = (metrics?.issuers || []).map((issuerData: any) => {
        const failureRate = issuerData.failure_rate || 0;
        const status = failureRate > 0.30 ? 'critical' : failureRate > 0.15 ? 'degraded' : 'healthy';
        
        return {
          code: issuerData.issuer,
          name: issuerData.issuer,
          status: status as any,
          trend: 'stable' as any,
          successRate: ((1 - failureRate) * 100),
          failureRate: (failureRate * 100),
          latencyMs: issuerData.latency_ms || 0,
          lastUpdated: new Date(),
        };
      });

      if (!mountedRef.current) return;

      setIssuers(issuersArr);
      setPaymentMethods([]); // placeholder

      // Normalize global metrics
      const normalizedMetrics = {
        successRate: metrics?.summary?.successRate ?? 0,
        successRateTrend: metrics?.summary?.successRateTrend ?? 0,
        transactionsPerMinute: metrics?.summary?.transactionsPerMinute ?? 0,
        tpmTrend: metrics?.summary?.tpmTrend ?? 0,
        avgLatency: metrics?.summary?.avg_latency_ms ?? 0,
        latencyTrend: metrics?.summary?.latencyTrend ?? 0,
        activeAlerts: issuersArr.filter(i => i.status !== 'healthy').length,
        revenueProtected: 0,
      };
      setGlobalMetrics(normalizedMetrics);

      // Generate and process decisions
      const decisionLog = mockDataService.generateDecisions();
      const decisionsData = Array.isArray(decisionLog) ? decisionLog : (decisionLog?.recent_decisions || []);
      const decisionsArray = decisionsData.map((item: any, idx: number) => ({
        id: `decision-${idx}`,
        timestamp: item.timestamp || Date.now() / 1000,
        status: item.result?.executed ? 'executed' : 'pending',
        action: item.decision?.action || 'UNKNOWN',
        confidence: (item.decision?.confidence || 0),
        riskLevel: item.decision?.risk_level?.toLowerCase() || 'low',
        risk_level: item.decision?.risk_level?.toLowerCase() || 'low',
        reason: item.decision?.reason || [],
        impact: item.result?.effect || '',
        details: [],
        mode: item.decision?.mode || 'AUTO_EXECUTE',
        utility_score: item.decision?.utility_score || 0,
      }));
      setDecisions(decisionsArray);

      // Generate explainability data
      const explain = mockDataService.generateExplainability();
      const explainabilityItems: any[] = [];
      if (explain?.last_reasoning) {
        explainabilityItems.push({
          id: `reasoning-${Date.now()}`,
          timestamp: new Date(),
          pattern: explain.last_reasoning.hypothesis?.pattern || 'Unknown Pattern',
          description: explain.last_reasoning.hypothesis?.description || explain.last_reasoning.summary || 'Pattern detected',
          confidence: Math.round((explain.last_reasoning.hypothesis?.confidence || 0.5) * 100),
          evidence: (explain.last_reasoning.evidence || []).map((e: any) => ({
            metric: e.metric || 'metric',
            value: String(e.value || '0'),
            threshold: String(e.threshold || '0'),
            deviation: String(e.deviation || '0'),
          })),
          recommendation: explain.last_reasoning.recommendation || 'No recommendation',
          relatedDecisions: [],
        });
      }
      setExplainability(explainabilityItems);

      // Generate overrides with user actions applied
      const overridesData = mockDataService.generateOverrides(overrideActions);
      const overridesList = [
        ...overridesData.pending,
        ...overridesData.approved,
        ...overridesData.rejected,
      ].map((override: any) => {
        // If user took action, update the approval info
        if (overrideActions.has(override.id)) {
          return {
            ...override,
            approvedAt: new Date(),
            approvedBy: 'You',
          };
        }
        return override;
      });

      setOverrides(overridesList);

      setLastUpdated(new Date());
    } catch (err) {
      console.error('fetchData error', err);
    } finally {
      if (mountedRef.current) setIsRefreshing(false);
    }
  }, [scenario]);

  /**
   * Polling lifecycle
   */
  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, refreshInterval);
    return () => clearInterval(id);
  }, [fetchData, refreshInterval]);

  /**
   * Simulator / demo helpers
   */
  const simulateOnce = useCallback(async () => {
    try {
      return mockDataService.generatePaymentEvents(5);
    } catch (err) {
      console.error(err);
      throw err;
    }
  }, []);

  const tickOnce = useCallback(async () => {
    try {
      await fetchData();
      return mockDataService.generatePaymentEvents(1);
    } catch (err) {
      console.error(err);
      throw err;
    }
  }, [fetchData]);

  const seed = useCallback(async (issuer = 'HDFC', n = 15) => {
    try {
      await fetchData();
    } catch (err) {
      console.error(err);
      throw err;
    }
  }, [fetchData]);

  /**
   * Handle human override approval
   */
  const approveOverride = useCallback((overrideId: string) => {
    setOverrideActions(prev => {
      const next = new Map(prev);
      next.set(overrideId, 'approved');
      return next;
    });
    // Trigger immediate data refresh to update UI
    setTimeout(() => fetchData(), 100);
  }, [fetchData]);

  /**
   * Handle human override rejection
   */
  const rejectOverride = useCallback((overrideId: string) => {
    setOverrideActions(prev => {
      const next = new Map(prev);
      next.set(overrideId, 'rejected');
      return next;
    });
    // Trigger immediate data refresh to update UI
    setTimeout(() => fetchData(), 100);
  }, [fetchData]);

  return {
    issuers,
    paymentMethods,
    globalMetrics,
    decisions,
    explainability,
    overrides,
    lastUpdated,
    isRefreshing,
    refresh: fetchData,
    simulateOnce,
    tickOnce,
    seed,
    approveOverride,
    rejectOverride,
  };
}
