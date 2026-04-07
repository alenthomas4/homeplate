import { Order } from '@/types';
import { Clock, MapPin, CheckCircle2, ChefHat, Package } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface OrderCardProps {
  order: Order;
  index?: number;
}

const statusConfig = {
  pending: { icon: Clock, label: 'Pending', color: 'text-muted-foreground' },
  confirmed: { icon: CheckCircle2, label: 'Confirmed', color: 'text-sage' },
  preparing: { icon: ChefHat, label: 'Preparing', color: 'text-clay' },
  ready: { icon: Package, label: 'Ready for Pickup', color: 'text-primary' },
  completed: { icon: CheckCircle2, label: 'Completed', color: 'text-muted-foreground' },
  cancelled: { icon: Clock, label: 'Cancelled', color: 'text-destructive' },
};

export function OrderCard({ order, index = 0 }: OrderCardProps) {
  const status = statusConfig[order.status];
  const StatusIcon = status.icon;
  const isActive = ['pending', 'confirmed', 'preparing', 'ready'].includes(order.status);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Link
        to={`/order/${order.id}`}
        state={{ order }}
        className={cn(
          'block homeplate-card overflow-hidden transition-gentle hover:shadow-medium',
          isActive && 'ring-2 ring-primary/20'
        )}
      >
        <div className="flex gap-4 p-4">
          {/* Image */}
          <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
            <img
              src={order.meal.image}
              alt={order.meal.name}
              className="w-full h-full object-cover"
            />
            {order.quantity > 1 && (
              <div className="absolute bottom-1 right-1 bg-foreground/80 text-background text-xs font-medium rounded-full w-5 h-5 flex items-center justify-center">
                {order.quantity}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-foreground line-clamp-1">
                  {order.meal.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  by {order.meal.cook.name}
                </p>
              </div>
              <span className="text-sm font-semibold text-foreground">
                ${(order.meal.price * order.quantity).toFixed(2)}
              </span>
            </div>

            {/* Status */}
            <div className={cn('flex items-center gap-1.5 mt-2', status.color)}>
              <StatusIcon className="w-4 h-4" />
              <span className="text-sm font-medium">{status.label}</span>
            </div>

            {/* Pickup Info */}
            {isActive && (
              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{order.meal.pickupHub.name}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{order.pickupSlot.time}</span>
                </div>
              </div>
            )}

            {/* Pickup Code for Ready Orders */}
            {order.status === 'ready' && (
              <div className="mt-3 bg-primary/10 rounded-lg px-3 py-2 inline-flex items-center gap-2">
                <span className="text-xs text-primary font-medium">Pickup Code:</span>
                <span className="text-lg font-bold text-primary tracking-wide">
                  {order.pickupCode}
                </span>
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}