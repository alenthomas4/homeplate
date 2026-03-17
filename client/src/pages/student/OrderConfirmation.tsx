import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, MapPin, Clock, Copy, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function OrderConfirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const [pickupCodeFromStripe] = useState<string | null>(null);

  // From location state (cash payment)
  const { meal, slot, quantity, pickupCode: statePickupCode } = location.state || {};

  const finalPickupCode = statePickupCode || pickupCodeFromStripe || '----';

  // If no state, redirect
  if (!meal) {
    navigate('/');
    return null;
  }

  if (!meal || !slot) {
    navigate('/');
    return null;
  }

  const copyCode = () => {
    navigator.clipboard.writeText(finalPickupCode);
    toast.success('Pickup code copied!');
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex flex-col items-center justify-center px-4 py-8">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="w-20 h-20 rounded-full bg-sage/20 flex items-center justify-center mb-6"
      >
        <CheckCircle2 className="w-10 h-10 text-sage" />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-center mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-2">Order Confirmed!</h1>
        <p className="text-muted-foreground">Your home-cooked meal is being prepared with love</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="homeplate-card-elevated w-full max-w-sm p-6 space-y-6">
        {/* Pickup Code */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">Your Pickup Code</p>
          <button onClick={copyCode} className="inline-flex items-center gap-2 bg-primary/10 rounded-xl px-6 py-4 group hover:bg-primary/15 transition-colors">
            <span className="text-3xl font-bold text-primary tracking-widest">{finalPickupCode}</span>
            <Copy className="w-5 h-5 text-primary/60 group-hover:text-primary transition-colors" />
          </button>
          <p className="text-xs text-muted-foreground mt-2">Show this code when picking up your order</p>
        </div>

        {/* Order Summary */}
        <div className="border-t border-border pt-4 space-y-3">
          <div className="flex gap-3">
            <img src={meal.image} alt={meal.name} className="w-16 h-16 rounded-xl object-cover" />
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">{meal.name}</h3>
              <p className="text-sm text-muted-foreground">by {meal.cook.name}</p>
              <p className="text-sm font-medium text-foreground mt-1">{quantity}× ${meal.price.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Pickup Details */}
        <div className="bg-muted/50 rounded-xl p-4 space-y-3">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-secondary mt-0.5" />
            <div>
              <p className="font-medium text-foreground">{meal.pickupHub.name}</p>
              <p className="text-sm text-muted-foreground">{meal.pickupHub.address}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-secondary" />
            <p className="font-medium text-foreground">{slot.time}</p>
          </div>
        </div>

        {/* Total */}
        <div className="flex items-center justify-between border-t border-border pt-4">
          <span className="text-muted-foreground">Total Paid</span>
          <span className="text-xl font-bold text-foreground">${(meal.price * quantity * 1.05).toFixed(2)}</span>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-8 space-y-3 w-full max-w-sm">
        <Link to="/orders" className="block">
          <Button className="w-full h-12 rounded-xl gap-2">View My Orders<ArrowRight className="w-4 h-4" /></Button>
        </Link>
        <Link to="/" className="block">
          <Button variant="ghost" className="w-full h-12 rounded-xl">Continue Browsing</Button>
        </Link>
      </motion.div>
    </div>
  );
}
