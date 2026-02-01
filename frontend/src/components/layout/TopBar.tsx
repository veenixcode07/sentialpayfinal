import { Activity, Bell, RefreshCw, Moon, Sun, Menu, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { useScenario } from '@/contexts/ScenarioContext';

interface TopBarProps {
  lastUpdated: Date;
  isRefreshing: boolean;
  activeAlerts: number;
  onRefresh: () => void;
  onToggleSidebar: () => void;
}

export function TopBar({ lastUpdated, isRefreshing, activeAlerts, onRefresh, onToggleSidebar }: TopBarProps) {
  const [isDark, setIsDark] = useState(true);
  const [timeAgo, setTimeAgo] = useState('just now');
  const { scenario } = useScenario();

  useEffect(() => {
    // Set dark mode by default
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    const updateTime = () => {
      const seconds = Math.floor((Date.now() - lastUpdated.getTime()) / 1000);
      if (seconds < 5) setTimeAgo('just now');
      else if (seconds < 60) setTimeAgo(`${seconds}s ago`);
      else setTimeAgo(`${Math.floor(seconds / 60)}m ago`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [lastUpdated]);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const isAnomalousScenario = scenario !== 'normal';

  return (
    <header className="h-14 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="h-full px-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="lg:hidden"
            onClick={onToggleSidebar}
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-status-healthy/10">
              <div className="relative">
                <div className="w-2.5 h-2.5 rounded-full bg-status-healthy agent-pulse" />
                <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-status-healthy/50 animate-ping" />
              </div>
              <span className="text-sm font-medium text-status-healthy">Agent Active</span>
              {isAnomalousScenario && (
                <Zap className="h-3.5 w-3.5 text-status-degraded" />
              )}
            </div>
            <Badge variant="outline" className="hidden sm:flex text-xs font-mono bg-primary/10 text-primary border-primary/20">
              v2.4.1
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground mr-2 px-2 py-1 rounded bg-muted/50">
            <RefreshCw className={cn("h-3 w-3", isRefreshing && "animate-spin text-primary")} />
            <span className="font-mono">
              {isRefreshing ? 'Syncing...' : timeAgo}
            </span>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={onRefresh}
          >
            <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
          </Button>

          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-4 w-4" />
            {activeAlerts > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-status-critical text-[10px] font-bold flex items-center justify-center text-white animate-pulse">
                {activeAlerts}
              </span>
            )}
          </Button>

          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </header>
  );
}
