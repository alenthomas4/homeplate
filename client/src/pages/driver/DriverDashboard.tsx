import { motion, AnimatePresence } from 'framer-motion';
import { Truck, Package, MapPin, DollarSign, ChevronRight, Zap, Navigation } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { RoleNav } from '@/components/RoleNav';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { useDriverStatus, useToggleDriverOnline, useDriverStats, useActiveBatch, useUpdateBatchStatus, DeliveryBatch } from '@/hooks/useDriver';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import DriverMap from '@/components/driver/DriverMap';

const BATCH_STEPS = [
  { status: 'assigned', label: 'Accepted', icon: Package },
  { status: 'en_route_pickup', label: 'En Route', icon: Navigation },
  { status: 'picked_up', label: 'Picked Up', icon: Truck },
  { status: 'en_route_hub', label: 'Delivering', icon: MapPin },
  { status: 'delivered', label: 'Delivered', icon: Zap },
] as const;

function getStepIndex(status: string) {
  const idx = BATCH_STEPS.findIndex(s => s.status === status);
  return idx === -1 ? 0 : idx;
}

function getNextStatus(current: string): string | null {
  const idx = getStepIndex(current);
  if (idx < BATCH_STEPS.length - 1) return BATCH_STEPS[idx + 1].status;
  return null;
}

function getNextActionLabel(status: string): string {
  switch (status) {
    case 'assigned': return 'Start Route';
    case 'en_route_pickup': return 'Confirm Pickup';
    case 'picked_up': return 'Head to Hub';
    case 'en_route_hub': return 'Confirm Delivery';
    default: return 'Complete';
  }
}

export default function DriverDashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();

  const { data: driverStatus } = useDriverStatus();
  const { data: stats } = useDriverStats();
  const { data: activeBatch } = useActiveBatch();

  const toggleOnline = useToggleDriverOnline();
  const updateStatus = useUpdateBatchStatus();

  const isOnline = driverStatus?.is_online ?? false;

  const handleToggleOnline = () => {
    toggleOnline.mutate(!isOnline, {
      onSuccess: () => toast.success(isOnline ? 'You are now offline' : 'You are online! Ready for deliveries.'),
      onError: () => toast.error('Failed to update status'),
    });
  };

  const handleAdvanceStep = () => {
    if (!activeBatch) return;
    const next = getNextStatus(activeBatch.status);
    if (!next) return;
    updateStatus.mutate(
      { batchId: activeBatch.id, status: next as any },
      {
        onSuccess: () => toast.success(next === 'delivered' ? 'Delivery completed! 🎉' : 'Status updated'),
        onError: () => toast.error('Failed to update status'),
      }
    );
  };

  return (
    <div className="page-container bg-background">
      <header className="bg-gradient-driver px-6 pt-8 pb-5">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Driver</p>
              <h1 className="text-xl font-bold text-foreground">
                {profile?.full_name?.split(' ')[0] || 'Driver'}
              </h1>
            </div>
            <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center">
              <Truck className="w-5 h-5 text-secondary" />
            </div>
          </div>

          <motion.div
            layout
            className={`flex items-center justify-between rounded-2xl p-4 transition-colors duration-300 ${
              isOnline
                ? 'bg-primary/15 border border-primary/30'
                : 'bg-muted border border-border'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-primary animate-pulse' : 'bg-muted-foreground/40'}`} />
              <div>
                <p className="font-semibold text-foreground text-sm">
                  {isOnline ? "You're Online" : "You're Offline"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {isOnline ? 'Receiving delivery requests' : 'Go online to start earning'}
                </p>
              </div>
            </div>
            <Switch
              checked={isOnline}
              onCheckedChange={handleToggleOnline}
              disabled={toggleOnline.isPending}
            />
          </motion.div>
        </motion.div>
      </header>

      <main className="px-4 py-4 space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <DriverMap
            activeBatch={activeBatch}
            className="h-[200px] w-full"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="homeplate-card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Today's Summary</h2>
            <Button variant="ghost" size="sm" className="text-xs text-secondary" onClick={() => navigate('/driver/deliveries')}>
              View All <ChevronRight className="w-3 h-3 ml-1" />
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-2">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
              <p className="text-xl font-bold text-foreground">${(stats?.todayEarnings ?? 0).toFixed(2)}</p>
              <p className="text-xs text-muted-foreground">Earnings</p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center mx-auto mb-2">
                <Package className="w-5 h-5 text-secondary" />
              </div>
              <p className="text-xl font-bold text-foreground">{stats?.todayDeliveries ?? 0}</p>
              <p className="text-xs text-muted-foreground">Deliveries</p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-2">
                <Zap className="w-5 h-5 text-accent" />
              </div>
              <p className="text-xl font-bold text-foreground">{stats?.activeBatches ?? 0}</p>
              <p className="text-xs text-muted-foreground">Active</p>
            </div>
          </div>
        </motion.div>

        <AnimatePresence>
          {activeBatch && (
            <ActiveDeliveryCard
              batch={activeBatch}
              onAdvance={handleAdvanceStep}
              isLoading={updateStatus.isPending}
            />
          )}
        </AnimatePresence>
      </main>

      <RoleNav role="driver" />
    </div>
  );
}

function ActiveDeliveryCard({
  batch,
  onAdvance,
  isLoading,
}: {
  batch: DeliveryBatch;
  onAdvance: () => void;
  isLoading: boolean;
}) {
  const currentStep = getStepIndex(batch.status);
  const nextAction = getNextActionLabel(batch.status);
  const isComplete = batch.status === 'delivered';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="homeplate-card-elevated overflow-hidden"
    >
      <div className="h-1.5 bg-muted">
        <motion.div
          className="h-full bg-primary"
          initial={{ width: '0%' }}
          animate={{ width: `${((currentStep + 1) / BATCH_STEPS.length) * 100}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-foreground">Active Delivery</h2>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-primary/10 text-primary">
            {batch.total_orders} {batch.total_orders === 1 ? 'order' : 'orders'}
          </span>
        </div>

        <div className="flex items-center justify-between mb-5">
          {BATCH_STEPS.map((step, i) => {
            const Icon = step.icon;
            const isActive = i === currentStep;
            const isDone = i < currentStep || isComplete;

            return (
              <div key={step.status} className="flex flex-col items-center flex-1">
                <div className="flex items-center w-full">
                  {i > 0 && (
                    <div className={`h-0.5 flex-1 ${isDone ? 'bg-primary' : 'bg-border'}`} />
                  )}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${
                      isDone
                        ? 'bg-primary text-primary-foreground'
                        : isActive
                          ? 'bg-primary/20 text-primary ring-2 ring-primary/40'
                          : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  {i < BATCH_STEPS.length - 1 && (
                    <div className={`h-0.5 flex-1 ${isDone ? 'bg-primary' : 'bg-border'}`} />
                  )}
                </div>
                <span className={`text-[10px] mt-1.5 ${isActive ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-3 bg-muted rounded-xl p-3 mb-4">
          <MapPin className="w-4 h-4 text-secondary shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{batch.hub_name}</p>
            <p className="text-xs text-muted-foreground truncate">{batch.hub_address}</p>
          </div>
          <div className="ml-auto text-right shrink-0">
            <p className="text-sm font-bold text-foreground">${batch.estimated_earnings.toFixed(2)}</p>
          </div>
        </div>

        {!isComplete && (
          <Button
            className="w-full h-12 text-base font-semibold"
            onClick={onAdvance}
            disabled={isLoading}
          >
            {isLoading ? 'Updating...' : nextAction}
          </Button>
        )}

        {isComplete && (
          <div className="text-center py-2">
            <p className="text-sm font-semibold text-primary">Delivery Complete! 🎉</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}