import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { RoleNav } from '@/components/RoleNav';
import { cn } from '@/lib/utils';
import { useCookOrders, useUpdateOrderStatus } from '@/hooks/useOrders';
import { Button } from '@/components/ui/button';

type TabType = 'active' | 'past';

const STATUS_FLOW: Record<string, { label: string; next: string | null }> = {
  confirmed:  { label: 'Confirmed',  next: 'preparing' },
  preparing:  { label: 'Preparing',  next: 'ready' },
  ready:      { label: 'Ready',      next: 'completed' },
  completed:  { label: 'Completed',  next: null },
  cancelled:  { label: 'Cancelled',  next: null },
};

const NEXT_LABEL: Record<string, string> = {
  confirmed: 'Start Preparing',
  preparing: 'Mark Ready',
  ready:     'Mark Completed',
};

const STATUS_COLORS: Record<string, string> = {
  confirmed: 'bg-blue-100 text-blue-700',
  preparing: 'bg-yellow-100 text-yellow-700',
  ready:     'bg-green-100 text-green-700',
  completed: 'bg-gray-100 text-gray-600',
  cancelled: 'bg-red-100 text-red-600',
};

export default function CookOrders() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('active');
  const { data: orders = [], isLoading } = useCookOrders();
  const updateStatus = useUpdateOrderStatus();

  const activeOrders = orders.filter((o: any) =>
    ['confirmed', 'preparing', 'ready'].includes(o.status)
  );
  const pastOrders = orders.filter((o: any) =>
    ['completed', 'cancelled'].includes(o.status)
  );
  const displayed = activeTab === 'active' ? activeOrders : pastOrders;

  return (
    <div className="page-container bg-background">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="px-4 py-4">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => navigate('/cook')} className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <h1 className="text-xl font-bold text-foreground">Orders</h1>
          </div>

          <div className="flex bg-muted rounded-xl p-1">
            <button
              onClick={() => setActiveTab('active')}
              className={cn(
                'flex-1 py-2.5 text-sm font-medium rounded-lg transition-all relative',
                activeTab === 'active' ? 'bg-card text-foreground shadow-soft' : 'text-muted-foreground'
              )}
            >
              Active
              {activeOrders.length > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-accent text-accent-foreground text-xs">
                  {activeOrders.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={cn(
                'flex-1 py-2.5 text-sm font-medium rounded-lg transition-all',
                activeTab === 'past' ? 'bg-card text-foreground shadow-soft' : 'text-muted-foreground'
              )}
            >
              Past
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 space-y-3 pb-24">
        {isLoading && (
          <p className="text-center text-muted-foreground text-sm py-8">Loading orders…</p>
        )}

        {!isLoading && displayed.length === 0 && (
          <div className="homeplate-card p-6 text-center">
            <p className="text-muted-foreground text-sm">
              {activeTab === 'active' ? 'No active orders right now.' : 'No past orders yet.'}
            </p>
          </div>
        )}

        {displayed.map((order: any) => {
          const statusInfo = STATUS_FLOW[order.status] ?? { label: order.status, next: null };
          const nextStatus = statusInfo.next;

          return (
            <div key={order.id} className="homeplate-card p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-foreground">{order.meal_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {order.student_name} · {order.quantity}× · ${order.total_price.toFixed(2)}
                  </p>
                  {order.pickup_slot_time && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Pickup: {order.pickup_slot_time}
                    </p>
                  )}
                </div>
                <span className={cn('text-xs font-medium px-2 py-1 rounded-full shrink-0', STATUS_COLORS[order.status] ?? 'bg-muted text-muted-foreground')}>
                  {statusInfo.label}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-mono bg-muted px-2 py-1 rounded-lg text-foreground">
                  {order.pickup_code}
                </span>
                {nextStatus && (
                  <Button
                    size="sm"
                    className="rounded-xl"
                    disabled={updateStatus.isPending}
                    onClick={() => updateStatus.mutate({ orderId: order.id, status: nextStatus })}
                  >
                    {NEXT_LABEL[order.status] ?? `Move to ${nextStatus}`}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </main>

      <RoleNav role="cook" />
    </div>
  );
}