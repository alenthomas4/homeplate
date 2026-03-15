import { useState } from 'react';
import { motion } from 'framer-motion';
import { ClipboardList, Search, Loader2, CheckCircle2, XCircle, Clock, ChefHat, Truck, DollarSign, RotateCcw } from 'lucide-react';
import { RoleNav } from '@/components/RoleNav';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAdminOrders, useUpdateOrderStatus, useProcessRefund, useCancelOrder } from '@/hooks/useAdmin';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const statusConfig: Record<string, { label: string; color: string; icon: typeof Clock }> = {
  pending: { label: 'Pending', color: 'bg-accent/10 text-accent border-accent/20', icon: Clock },
  confirmed: { label: 'Confirmed', color: 'bg-primary/10 text-primary border-primary/20', icon: CheckCircle2 },
  preparing: { label: 'Preparing', color: 'bg-clay/10 text-clay-dark border-clay/20', icon: ChefHat },
  ready: { label: 'Ready', color: 'bg-sage/10 text-sage-dark border-sage/20', icon: Truck },
  completed: { label: 'Completed', color: 'bg-sage/15 text-sage-dark border-sage/25', icon: CheckCircle2 },
  cancelled: { label: 'Cancelled', color: 'bg-destructive/10 text-destructive border-destructive/20', icon: XCircle },
};

export default function AdminOrders() {
  const { data: orders = [], isLoading } = useAdminOrders();
  const updateStatus = useUpdateOrderStatus();
  const processRefund = useProcessRefund();
  const cancelOrder = useCancelOrder();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [refundOrderId, setRefundOrderId] = useState<string | null>(null);
  const [refundType, setRefundType] = useState<string>('full');

  const filteredOrders = orders.filter((o) => {
    if (search) {
      const q = search.toLowerCase();
      if (
        !o.meal_name?.toLowerCase().includes(q) &&
        !o.student_name?.toLowerCase().includes(q) &&
        !o.cook_name?.toLowerCase().includes(q) &&
        !o.pickup_code.toLowerCase().includes(q)
      ) return false;
    }
    if (filterStatus && o.status !== filterStatus) return false;
    return true;
  });

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      if (newStatus === 'cancelled') {
        await cancelOrder.mutateAsync({ orderId, cancelledBy: 'admin', reason: 'Admin cancelled' });
        toast.success('Order cancelled and refund processed');
      } else {
        await updateStatus.mutateAsync({ orderId, status: newStatus });
        toast.success(`Order status updated to ${newStatus}`);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to update order');
    }
  };

  const handleRefund = async (orderId: string) => {
    try {
      await processRefund.mutateAsync({
        orderId,
        refundType: refundType as any,
        reason: `Admin ${refundType} refund`,
      });
      toast.success('Refund processed');
      setRefundOrderId(null);
    } catch (err: any) {
      toast.error(err.message || 'Failed to process refund');
    }
  };

  return (
    <div className="page-container bg-background">
      <header className="bg-gradient-admin px-6 pt-8 pb-5 border-b border-border">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-4"
        >
          <div>
            <p className="text-xs font-medium text-sage-dark uppercase tracking-wider">Admin Console</p>
            <h1 className="text-xl font-bold text-foreground">Order Management</h1>
            <p className="text-sm text-muted-foreground">{orders.length} total orders</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-clay/10 flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-clay-dark" />
          </div>
        </motion.div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search orders, meals, users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-11 rounded-xl bg-card/80 border-0 focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>
      </header>

      {/* Status Filters */}
      <div className="px-4 py-3 flex gap-2 overflow-x-auto scrollbar-hide border-b border-border">
        <button
          onClick={() => setFilterStatus(null)}
          className={cn(
            'px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all',
            !filterStatus ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'
          )}
        >
          All
        </button>
        {Object.entries(statusConfig).map(([key, config]) => {
          const count = orders.filter((o) => o.status === key).length;
          if (count === 0 && key !== 'pending') return null;
          return (
            <button
              key={key}
              onClick={() => setFilterStatus(filterStatus === key ? null : key)}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                filterStatus === key ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'
              )}
            >
              {config.label} ({count})
            </button>
          );
        })}
      </div>

      <main className="px-4 py-4 pb-24 space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No orders found</p>
          </div>
        ) : (
          filteredOrders.map((order, i) => {
            const config = statusConfig[order.status] || statusConfig.pending;
            const StatusIcon = config.icon;
            const showRefund = refundOrderId === order.id;

            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="homeplate-card p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-semibold text-foreground truncate">{order.meal_name}</p>
                      <Badge variant="outline" className={`${config.color} text-xs shrink-0`}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {config.label}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {order.student_name} → {order.cook_name}
                    </p>
                  </div>
                  <p className="font-bold text-foreground shrink-0 ml-2">${order.total_price.toFixed(2)}</p>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-3">
                    <span>Qty: {order.quantity}</span>
                    <span>Code: <span className="font-mono font-semibold text-foreground">{order.pickup_code}</span></span>
                    <span>{format(new Date(order.ordered_at), 'MMM d, h:mm a')}</span>
                  </div>
                </div>

                {/* Status Actions */}
                {!['completed', 'cancelled'].includes(order.status) && (
                  <div className="flex gap-2 mt-3 pt-3 border-t border-border">
                    <Select
                      value={order.status}
                      onValueChange={(val) => handleStatusChange(order.id, val)}
                    >
                      <SelectTrigger className="flex-1 rounded-xl h-9 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'].map((s) => (
                          <SelectItem key={s} value={s}>
                            {statusConfig[s]?.label || s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Refund Controls */}
                <div className="mt-2 pt-2 border-t border-border flex items-center gap-2">
                  {!showRefund ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 text-xs text-muted-foreground"
                      onClick={() => setRefundOrderId(order.id)}
                    >
                      <RotateCcw className="w-3 h-3 mr-1" />
                      Refund
                    </Button>
                  ) : (
                    <div className="flex gap-2 flex-1 items-center">
                      <Select value={refundType} onValueChange={setRefundType}>
                        <SelectTrigger className="flex-1 h-8 text-xs rounded-lg">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="full">Full Refund</SelectItem>
                          <SelectItem value="partial">Partial (minus fee)</SelectItem>
                          <SelectItem value="waive_fee">Waive Platform Fee</SelectItem>
                          <SelectItem value="override_payout">Override Payout</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        size="sm"
                        className="h-8 text-xs rounded-lg"
                        onClick={() => handleRefund(order.id)}
                        disabled={processRefund.isPending}
                      >
                        <DollarSign className="w-3 h-3 mr-1" />
                        Process
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 text-xs"
                        onClick={() => setRefundOrderId(null)}
                      >
                        ✕
                      </Button>
                    </div>
                  )}
                </div>

                {order.feedback_rating && (
                  <div className="mt-2 pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground">
                      Rating: {'⭐'.repeat(order.feedback_rating)}
                    </p>
                  </div>
                )}
              </motion.div>
            );
          })
        )}
      </main>

      <RoleNav role="admin" />
    </div>
  );
}
