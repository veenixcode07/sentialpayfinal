import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export type ScenarioType = 'normal' | 'issuer_degradation' | 'retry_storm' | 'high_risk_pending';

interface ScenarioContextType {
  scenario: ScenarioType;
  setScenario: (scenario: ScenarioType) => void;
  scenarioLabel: string;
}

const scenarioLabels: Record<ScenarioType, string> = {
  normal: 'Normal Traffic',
  issuer_degradation: 'Issuer Degradation',
  retry_storm: 'Retry Storm',
  high_risk_pending: 'High-Risk Pending',
};

const ScenarioContext = createContext<ScenarioContextType | undefined>(undefined);

export function ScenarioProvider({ children }: { children: ReactNode }) {
  const [scenario, setScenario] = useState<ScenarioType>('normal');

  const handleSetScenario = useCallback((newScenario: ScenarioType) => {
    setScenario(newScenario);
  }, []);

  return (
    <ScenarioContext.Provider 
      value={{ 
        scenario, 
        setScenario: handleSetScenario, 
        scenarioLabel: scenarioLabels[scenario] 
      }}
    >
      {children}
    </ScenarioContext.Provider>
  );
}

export function useScenario() {
  const context = useContext(ScenarioContext);
  if (context === undefined) {
    throw new Error('useScenario must be used within a ScenarioProvider');
  }
  return context;
}

export { scenarioLabels };
