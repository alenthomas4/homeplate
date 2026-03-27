import { useState } from 'react';
import { RoleNav } from '@/components/RoleNav';
import { NotificationBell } from '@/components/NotificationBell';
import { useStudentOrders } from '@/hooks/useOrders';
import { cn } from '@/lib/utils';

type TabType = 'active' | 'past';

export default function Orders() {
  const { data: orders = [] } = useStudentOrders();
  const [activeTab, setActiveTab] = useState<TabType>('active');

  const activeOrders = orders.filter((o) =>
    ['pending', 'confirmed', 'preparing', 'ready'].includes(o.status)
  );
  const pastOrders = orders.filter((o) =>
    ['completed', 'cancelled'].includes(o.status)
  );

  const displayedOrders = activeTab === 'active' ? activeOrders : pastOrders;

  return (
    <div className="page-container bg-background">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-foreground">My Orders</h1>
            <NotificationBell />
          </div>

          <div className="flex bg-muted rounded-xl p-1">
            <button
              onClick={() => setActiveTab('active')}
              className={cn(
                'flex-1 py-2.5 text-sm font-medium rounded-lg',
                activeTab === 'active'
                  ? 'bg-card text-foreground'
                  : 'text-muted-foreground'
              )}
            >
              Active
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={cn(
                'flex-1 py-2.5 text-sm font-medium rounded-lg',
                activeTab === 'past'
                  ? 'bg-card text-foreground'
                  : 'text-muted-foreground'
              )}
            >
              Past
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 py-4">
        {/* Orders will go here */}
      </main>

      <RoleNav role="student" />
    </div>
  );
}