import { motion } from 'framer-motion';
import { Package, MapPin, Clock, CheckCircle, XCircle, ChevronLeft, Truck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { RoleNav } from '@/components/RoleNav';
import { useDriverBatches, DeliveryBatch, DeliveryBatchStatus } from '@/hooks/useDriver';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { useState } from 'react';

type TabType = 'active' | 'completed';

const statusConfig: Record<DeliveryBatchStatus, { label: string; color: string; icon: typeof Package }> = {
  pending: { label: 'Pending', color: 'bg-muted text-muted-foreground', icon: Clock },
  assigned: { label: 'Accepted', color: 'bg-primary/10 text-primary', icon: Package },
  en_route_pickup: { label: 'En Route to Pickup', color: 'bg-accent/10 text-accent', icon: Truck },
  picked_up: { label: 'Picked Up', color: 'bg-secondary/10 text-secondary', icon: Package },
  en_route_hub: { label: 'Delivering', color: 'bg-accent/10 text-accent', icon: MapPin },
  delivered: { label: 'Delivered', color: 'bg-primary/10 text-primary', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-destructive/10 text-destructive', icon: XCircle },
};

export default function DriverDeliveries() {
  const navigate = useNavigate();
  const { data: batches, isLoading } = useDriverBatches();
  const [activeTab, setActiveTab] = useState<TabType>('active');

  const activeBatches = (batches || []).filter(
    b => !['delivered', 'cancelled'].includes(b.status)
  );
  const completedBatches = (batches || []).filter(
    b => ['delivered', 'cancelled'].includes(b.status)
  );

  const displayBatches = activeTab === 'active' ? activeBatches : completedBatches;

  return (
    <div className="page-container bg-background">
      {/* Header */}
      <header className="bg-gradient-driver px-6 pt-8 pb-5">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/driver')}
            className="shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-foreground">Deliveries</h1>
            <p className="text-xs text-muted-foreground">
              {activeBatches.length} active · {completedBatches.length} completed
            </p>
          </div>
        </motion.div>
      </header>

      <main className="px-4 py-4 space-y-4">
        {/* Tab Switcher */}
        <div className="flex gap-2 p-1 bg-muted rounded-xl">
          {(['active', 'completed'] as TabType[]).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 text-sm font-medium py-2.5 rounded-lg transition-all ${
                activeTab === tab
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground'
              }`}
            >
              {tab === 'active' ? `Active (${activeBatches.length})` : `History (${completedBatches.length})`}
            </button>
          ))}
        </div>

        {/* Delivery List */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="homeplate-card p-4 animate-pulse">
                <div className="h-4 bg-muted rounded w-2/3 mb-2" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : displayBatches.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="homeplate-card p-8 text-center"
          >
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
              <Package className="w-7 h-7 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground mb-1">
              {activeTab === 'active' ? 'No active deliveries' : 'No delivery history'}
            </p>
            <p className="text-xs text-muted-foreground">
              {activeTab === 'active'
                ? 'Accept a batch from the dashboard to get started'
                : 'Completed deliveries will appear here'}
            </p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {displayBatches.map((batch, i) => (
              <DeliveryBatchCard key={batch.id} batch={batch} index={i} />
            ))}
          </div>
        )}
      </main>

      <RoleNav role="driver" />
    </div>
  );
}

function DeliveryBatchCard({ batch, index }: { batch: DeliveryBatch; index: number }) {
  const config = statusConfig[batch.status];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * index }}
      className="homeplate-card p-4"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center">
            <MapPin className="w-5 h-5 text-secondary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{batch.hub_name}</p>
            <p className="text-xs text-muted-foreground">{batch.hub_address}</p>
          </div>
        </div>
        <p className="text-base font-bold text-foreground">${batch.estimated_earnings.toFixed(2)}</p>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${config.color}`}>
            <Icon className="w-3 h-3" />
            {config.label}
          </span>
          <span className="text-xs text-muted-foreground">
            {batch.total_orders} {batch.total_orders === 1 ? 'order' : 'orders'}
          </span>
        </div>
        <span className="text-xs text-muted-foreground">
          {batch.delivered_at
            ? format(new Date(batch.delivered_at), 'MMM d, h:mm a')
            : batch.assigned_at
              ? format(new Date(batch.assigned_at), 'h:mm a')
              : format(new Date(batch.created_at), 'h:mm a')}
        </span>
      </div>
    </motion.div>
  );
}