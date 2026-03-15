import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, MapPin, Clock, Star, CheckCircle2, ChefHat, Package, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CookProfile } from '@/components/CookProfile';
import { NotificationBell } from '@/components/NotificationBell';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const order = location.state?.order;

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Order not found</p>
      </div>
    );
  }

  const currentStatus = order.status;

  const statusSteps = [
    { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2, description: 'Cook has accepted your order' },
    { key: 'preparing', label: 'Preparing', icon: ChefHat, description: 'Your meal is being cooked' },
    { key: 'ready', label: 'Ready', icon: Package, description: 'Head to the pickup hub!' },
  ];

  const currentStepIndex = statusSteps.findIndex((s) => s.key === currentStatus);
  const isCompleted = currentStatus === 'completed';
  const isCancelled = currentStatus === 'cancelled';
  const canCancel = ['pending', 'confirmed'].includes(currentStatus);
  const canLeaveFeedback = isCompleted && !order.feedback && !feedbackSubmitted;

  const handleSubmitFeedback = async () => {
    if (rating === 0) return;
    setFeedbackSubmitted(true);
    toast.success('Review submitted!');
  };

  const handleCancel = async () => {
    toast.success('Order cancelled.');
    setShowCancelConfirm(false);
  };

  return (
    <div className="min-h-screen bg-background pb-8">
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-full bg-muted flex items-center justify-center"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <div>
              <h1 className="font-semibold text-foreground">Order Details</h1>
              <p className="text-sm text-muted-foreground">#{order.id?.slice(0, 8)}</p>
            </div>
          </div>
          <NotificationBell />
        </div>
      </header>

      <main className="px-4 py-4 space-y-4">
        {showCancelConfirm && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-destructive/10 rounded-xl p-4 space-y-3"
          >
            <p className="text-sm font-medium text-destructive">Cancel this order?</p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="destructive"
                className="rounded-xl"
                onClick={handleCancel}
              >
                Yes, Cancel
              </Button>
              <Button size="sm" variant="outline" className="rounded-xl" onClick={() => setShowCancelConfirm(false)}>
                Keep Order
              </Button>
            </div>
          </motion.div>
        )}

        {currentStatus === 'ready' && (
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="homeplate-card-elevated p-6 text-center"
          >
            <p className="text-sm text-muted-foreground mb-2">Your Pickup Code</p>
            <p className="text-4xl font-bold text-primary tracking-widest">
              {order.pickupCode}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Show this code at {order.meal.pickupHub.name}
            </p>
          </motion.div>
        )}

        {isCancelled && (
          <div className="bg-destructive/10 rounded-xl p-4 flex items-center gap-3">
            <XCircle className="w-5 h-5 text-destructive shrink-0" />
            <div>
              <p className="text-sm font-medium text-destructive">Order Cancelled</p>
            </div>
          </div>
        )}

        {!isCompleted && !isCancelled && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="homeplate-card p-5"
          >
            <h3 className="font-semibold text-foreground mb-5">Order Status</h3>

            <div className="space-y-0">
              {statusSteps.map((step, index) => {
                const StepIcon = step.icon;
                const isActive = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;
                const isPast = index < currentStepIndex;
                const isLast = index === statusSteps.length - 1;

                return (
                  <div key={step.key} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`${step.key}-${isActive}`}
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                          className={cn(
                            'w-11 h-11 rounded-full flex items-center justify-center transition-all shrink-0 relative',
                            isPast ? 'bg-primary text-primary-foreground' : '',
                            isCurrent ? 'bg-primary text-primary-foreground ring-4 ring-primary/20' : '',
                            !isActive ? 'bg-muted text-muted-foreground' : ''
                          )}
                        >
                          <StepIcon className="w-5 h-5" />
                        </motion.div>
                      </AnimatePresence>
                      {!isLast && (
                        <div className={cn(
                          'w-0.5 h-8 transition-all',
                          isPast ? 'bg-primary' : 'bg-muted'
                        )} />
                      )}
                    </div>

                    <div className="pb-6 pt-2">
                      <p className={cn(
                        'text-sm font-semibold',
                        isActive ? 'text-foreground' : 'text-muted-foreground'
                      )}>
                        {step.label}
                      </p>
                      <p className={cn(
                        'text-xs mt-0.5',
                        isCurrent ? 'text-primary' : 'text-muted-foreground'
                      )}>
                        {isCurrent ? step.description : isPast ? 'Done' : 'Upcoming'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {isCompleted && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="homeplate-card p-5 text-center"
          >
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground">Order Complete</h3>
          </motion.div>
        )}

        <div className="homeplate-card p-4">
          <div className="flex gap-4">
            <img
              src={order.meal.image}
              alt={order.meal.name}
              className="w-24 h-24 rounded-xl object-cover"
            />
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">{order.meal.name}</h3>
              <p className="text-sm text-muted-foreground mb-2">
                {order.quantity}× ${order.meal.price.toFixed(2)}
              </p>
              <CookProfile cook={order.meal.cook} size="sm" />
            </div>
          </div>
        </div>

        {canLeaveFeedback && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="homeplate-card p-4 space-y-4"
          >
            <h3 className="font-medium text-foreground">How was your meal?</h3>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} onClick={() => setRating(star)} className="p-1">
                  <Star
                    className={cn(
                      'w-8 h-8 transition-all',
                      star <= rating ? 'fill-clay text-clay' : 'text-muted-foreground/30'
                    )}
                  />
                </button>
              ))}
            </div>

            <Textarea
              placeholder="Share your experience (optional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="resize-none"
              rows={3}
            />

            <Button
              onClick={handleSubmitFeedback}
              disabled={rating === 0}
              className="w-full rounded-xl"
            >
              Submit Review
            </Button>
          </motion.div>
        )}
      </main>
    </div>
  );
}