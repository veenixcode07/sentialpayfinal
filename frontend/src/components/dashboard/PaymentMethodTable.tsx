import { PaymentMethod, StatusLevel } from '@/types/dashboard';
import { cn } from '@/lib/utils';
import { CreditCard, Smartphone, Wallet, Landmark } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface PaymentMethodTableProps {
  methods: PaymentMethod[];
}

const typeIcons = {
  upi: Smartphone,
  card: CreditCard,
  wallet: Wallet,
  netbanking: Landmark,
};

const statusConfig: Record<StatusLevel, { color: string; bg: string }> = {
  healthy: { color: 'text-status-healthy', bg: 'bg-status-healthy' },
  degraded: { color: 'text-status-degraded', bg: 'bg-status-degraded' },
  critical: { color: 'text-status-critical', bg: 'bg-status-critical' },
};

export function PaymentMethodTable({ methods }: PaymentMethodTableProps) {
  return (
    <div className="card-elevated rounded-lg overflow-hidden data-refresh">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold text-sm text-card-foreground">Payment Method Performance</h2>
      </div>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-border">
            <TableHead className="text-xs font-medium text-muted-foreground">Method</TableHead>
            <TableHead className="text-xs font-medium text-muted-foreground text-right">Success Rate</TableHead>
            <TableHead className="text-xs font-medium text-muted-foreground text-right hidden sm:table-cell">Volume</TableHead>
            <TableHead className="text-xs font-medium text-muted-foreground text-right">Latency</TableHead>
            <TableHead className="text-xs font-medium text-muted-foreground text-center">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {methods.map((method) => {
            const Icon = typeIcons[method.type];
            const status = statusConfig[method.status];
            return (
              <TableRow key={method.id} className="border-border hover:bg-muted/30">
                <TableCell className="py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-muted flex items-center justify-center">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <span className="font-medium text-sm text-card-foreground">{method.name}</span>
                  </div>
                </TableCell>
                <TableCell className={cn(
                  "text-right font-mono text-sm",
                  method.successRate >= 95 ? "text-status-healthy" :
                  method.successRate >= 92 ? "text-status-degraded" : "text-status-critical"
                )}>
                  {method.successRate.toFixed(1)}%
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-muted-foreground hidden sm:table-cell">
                  {method.volume.toLocaleString()}
                </TableCell>
                <TableCell className={cn(
                  "text-right font-mono text-sm",
                  method.avgLatency <= 100 ? "text-status-healthy" :
                  method.avgLatency <= 180 ? "text-status-degraded" : "text-status-critical"
                )}>
                  {method.avgLatency}ms
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex items-center justify-center">
                    <div className={cn("w-2 h-2 rounded-full", status.bg, method.status !== 'healthy' && "status-pulse")} />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
