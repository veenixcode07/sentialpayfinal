import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { TopBar } from './TopBar';
import { Sidebar } from './Sidebar';
import { useDashboardData } from '@/hooks/useDashboardData';
import { ScenarioSwitcher } from '@/components/scenario/ScenarioSwitcher';

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { lastUpdated, isRefreshing, globalMetrics, refresh } = useDashboardData();

  return (
    <div className="min-h-screen bg-background">
      <TopBar 
        lastUpdated={lastUpdated}
        isRefreshing={isRefreshing}
        activeAlerts={globalMetrics?.activeAlerts ?? 0}
        onRefresh={refresh}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />
      
      <div className="flex">
        <Sidebar 
          isOpen={sidebarOpen} 
          onClose={() => setSidebarOpen(false)} 
        />
        
        <main className="flex-1 min-h-[calc(100vh-3.5rem)] p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Scenario Switcher for testing */}
      <ScenarioSwitcher />
    </div>
  );
}
