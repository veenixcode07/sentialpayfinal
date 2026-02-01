import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Brain, 
  FileText, 
  Shield, 
  ChevronLeft,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/decisions', icon: Brain, label: 'Agent Decisions' },
  { to: '/explainability', icon: FileText, label: 'Explainability' },
  { to: '/override', icon: Shield, label: 'Human Override' },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={cn(
        "fixed lg:sticky top-14 left-0 z-50 lg:z-0 h-[calc(100vh-3.5rem)] w-64 border-r border-border bg-sidebar transition-transform duration-200",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="flex flex-col h-full">
          <div className="p-4 border-b border-sidebar-border">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="font-semibold text-sm text-sidebar-foreground">SentinelPay</h1>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Agentic AI Ops</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    isActive 
                      ? "bg-primary/10 text-primary" 
                      : "text-sidebar-foreground hover:bg-sidebar-accent"
                  )}
                >
                  <item.icon className={cn("h-4 w-4", isActive && "text-primary")} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="p-4 border-t border-sidebar-border">
            <div className="p-3 rounded-lg bg-sidebar-accent">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-status-healthy status-pulse" />
                <span className="text-xs font-medium text-sidebar-foreground">System Health</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div>
                  <span className="text-muted-foreground">Uptime</span>
                  <p className="font-mono font-medium text-sidebar-foreground">99.97%</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Agent Load</span>
                  <p className="font-mono font-medium text-sidebar-foreground">23%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
