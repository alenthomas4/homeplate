import { motion } from 'framer-motion';
import { Truck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { RoleNav } from '@/components/RoleNav';
import { Switch } from '@/components/ui/switch';
import { useDriverStatus, useToggleDriverOnline } from '@/hooks/useDriver';
import { toast } from 'sonner';

export default function DriverDashboard() {
  const { profile } = useAuth();
  const { data: driverStatus } = useDriverStatus();
  const toggleOnline = useToggleDriverOnline();

  const isOnline = driverStatus?.is_online ?? false;

  const handleToggleOnline = () => {
    toggleOnline.mutate(!isOnline, {
      onSuccess: () => toast.success(isOnline ? 'You are now offline' : 'You are online! Ready for deliveries.'),
      onError: () => toast.error('Failed to update status'),
    });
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

      <main className="px-4 py-4 space-y-4" />

      <RoleNav role="driver" />
    </div>
  );
}