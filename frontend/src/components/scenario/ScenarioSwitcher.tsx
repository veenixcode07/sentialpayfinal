import { useScenario, ScenarioType, scenarioLabels } from '@/contexts/ScenarioContext';
import { cn } from '@/lib/utils';
import { Beaker, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

const scenarios: { id: ScenarioType; description: string }[] = [
  { id: 'normal', description: 'Healthy system, minor fluctuations' },
  { id: 'issuer_degradation', description: 'SBI showing degraded metrics' },
  { id: 'retry_storm', description: 'Retry cascade in progress' },
  { id: 'high_risk_pending', description: 'Critical action awaiting approval' },
];

export function ScenarioSwitcher() {
  const { scenario, setScenario, scenarioLabel } = useScenario();

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="outline" 
            size="sm"
            className="bg-card/95 backdrop-blur-sm border-border shadow-lg"
          >
            <Beaker className="h-3.5 w-3.5 mr-2 text-primary" />
            <span className="text-xs font-medium">{scenarioLabel}</span>
            <ChevronDown className="h-3 w-3 ml-2 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Test Scenarios
          </div>
          {scenarios.map((s) => (
            <DropdownMenuItem
              key={s.id}
              onClick={() => setScenario(s.id)}
              className={cn(
                "flex flex-col items-start gap-0.5 cursor-pointer",
                scenario === s.id && "bg-primary/10"
              )}
            >
              <span className={cn(
                "text-sm font-medium",
                scenario === s.id ? "text-primary" : "text-card-foreground"
              )}>
                {scenarioLabels[s.id]}
              </span>
              <span className="text-xs text-muted-foreground">{s.description}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
