import { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { RoleNav } from '@/components/RoleNav';
import { OrderCard } from '@/components/OrderCard';
import { NotificationBell } from '@/components/NotificationBell';
import { useStudentOrders } from '@/hooks/useOrders';
import { cn } from '@/lib/utils';

type TabType = 'active' | 'past';

export default function Orders() {
  const { data: orders = [], isLoading } = useStudentOrders();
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
                'flex-1 py-2.5 text-sm font-medium rounded-lg transition-all relative',
                activeTab === 'active'
                  ? 'bg-card text-foreground shadow-soft'
                  : 'text-muted-foreground'
              )}
            >
              Active
              {activeOrders.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                  {activeOrders.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={cn(
                'flex-1 py-2.5 text-sm font-medium rounded-lg transition-all',
                activeTab === 'past'
                  ? 'bg-card text-foreground shadow-soft'
                  : 'text-muted-foreground'
              )}
            >
              Past
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 py-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : displayedOrders.length > 0 ? (
          <div className="space-y-3">
            {displayedOrders.map((order, index) => (
              <OrderCard key={order.id} order={order} index={index} />
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🍽️</span>
            </div>
            <h3 className="font-semibold text-foreground mb-1">
              {activeTab === 'active' ? 'No active orders' : 'No past orders'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {activeTab === 'active'
                ? 'Browse meals and place your first order!'
                : 'Your completed orders will appear here'}
            </p>
          </motion.div>
        )}
      </main>

      <RoleNav role="student" />
    </div>
  );
}
