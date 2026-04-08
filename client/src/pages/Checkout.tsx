import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CreditCard, Wallet, Banknote, Shield, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import { useCreateOrder } from '../hooks/useOrders';
import { supabase } from '../integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';

type PaymentMethod = 'card' | 'wallet' | 'cash';

const paymentMethods: { id: PaymentMethod; label: string; icon: typeof CreditCard; desc: string }[] = [
  { id: 'card', label: 'Credit / Debit Card', icon: CreditCard, desc: 'Visa, Mastercard, Amex' },
  { id: 'wallet', label: 'Apple Pay / Google Pay', icon: Wallet, desc: 'Tap to pay instantly' },
  { id: 'cash', label: 'Pay at Pickup', icon: Banknote, desc: 'Cash on collection' },
];

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const createOrder = useCreateOrder();

  const checkoutData = useMemo(() => {
    const stateData = location.state as { meal?: any; slot?: any; quantity?: number } | null;
    if (stateData?.meal && stateData?.slot && stateData?.quantity) {
      sessionStorage.setItem('homeplate_checkout_payload', JSON.stringify(stateData));
      return stateData;
    }

    const stored = sessionStorage.getItem('homeplate_checkout_payload');
    if (!stored) return null;

    try {
      const parsed = JSON.parse(stored);
      if (parsed?.meal && parsed?.slot && parsed?.quantity) return parsed;
    } catch {
      sessionStorage.removeItem('homeplate_checkout_payload');
    }

    return null;
  }, [location.state]);

  const meal = checkoutData?.meal;
  const slot = checkoutData?.slot;
  const quantity = checkoutData?.quantity;

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  useEffect(() => {
    if (!meal || !slot || !quantity) {
      navigate('/', { replace: true });
    }
  }, [meal, slot, quantity, navigate]);

  if (!meal || !slot || !quantity) return null;

  const subtotal = meal.price * quantity;
  const platformFee = Math.round(subtotal * 0.05 * 100) / 100;
  const total = subtotal + platformFee;
  const cookPayout = subtotal - Math.round(subtotal * 0.1 * 100) / 100;

  const handleBack = () => {
    setShowExitConfirm(true);
  };

  const handleConfirmExit = () => {
    setShowExitConfirm(false);
    sessionStorage.removeItem('homeplate_checkout_payload');
    navigate(-1);
  };

  const handlePay = async () => {
    setIsProcessing(true);

    try {
      if (selectedMethod === 'cash') {
        // Cash: create order immediately and confirm
        const result = await createOrder.mutateAsync({
          meal_id: meal.id,
          cook_id: meal.cook.id,
          quantity,
          total_price: total,
          pickup_hub_id: meal.pickupHub.id || null,
          pickup_slot_id: slot.id,
          pickup_slot_time: slot.time,
        });

        await (supabase as any).from('payments').insert({
          order_id: result.id,
          student_id: user!.id,
          cook_id: meal.cook.id,
          amount: total,
          platform_fee: platformFee,
          cook_payout: cookPayout,
          status: 'pending',
          payment_method: 'cash',
        });

        await (supabase as any).from('orders').update({ status: 'confirmed' }).eq('id', result.id);

        navigate('/order-confirmation', {
          state: {
            meal,
            slot,
            quantity,
            pickupCode: result.pickup_code,
            paymentMethod: selectedMethod,
            total,
          },
        });
        sessionStorage.removeItem('homeplate_checkout_payload');
      } else {
        // Card/Wallet: send order details to Stripe, order is created AFTER payment in verify-payment
        const { data, error } = await supabase.functions.invoke('create-checkout', {
          body: {
            meal_name: meal.name,
            meal_image: meal.image,
            quantity,
            unit_price: meal.price,
            platform_fee: platformFee,
            total,
            payment_method: selectedMethod,
            // Pass order details so verify-payment can create the order
            meal_id: meal.id,
            cook_id: meal.cook.id,
            pickup_hub_id: meal.pickupHub.id || null,
            pickup_slot_id: slot.id,
            pickup_slot_time: slot.time,
            cook_payout: cookPayout,
          },
        });

        if (error || !data?.url) {
          throw new Error(error?.message || 'Failed to create checkout session');
        }

        window.location.href = data.url;
        return;
      }
    } catch (err: any) {
      toast.error(err.message || 'Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-8">
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border px-4 py-3 flex items-center gap-3">
        <button onClick={handleBack} className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <h1 className="text-lg font-semibold text-foreground">Checkout</h1>
      </header>

      <div className="px-4 py-4 space-y-4 max-w-md mx-auto">
        {/* Order Summary */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="homeplate-card p-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Order Summary</h2>
          <div className="flex gap-3 mb-4">
            <img src={meal.image} alt={meal.name} className="w-16 h-16 rounded-xl object-cover" />
            <div className="flex-1">
              <p className="font-semibold text-foreground">{meal.name}</p>
              <p className="text-sm text-muted-foreground">by {meal.cook.name}</p>
              <p className="text-sm text-muted-foreground">{quantity}× ${meal.price.toFixed(2)}</p>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-foreground">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Platform Fee (5%)</span>
              <span className="text-foreground">${platformFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold text-base border-t border-border pt-2">
              <span className="text-foreground">Total</span>
              <span className="text-primary">${total.toFixed(2)}</span>
            </div>
          </div>
        </motion.div>

        {/* Payment Method */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="homeplate-card p-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Payment Method</h2>
          <div className="space-y-2">
            {paymentMethods.map((method) => {
              const Icon = method.icon;
              const isSelected = selectedMethod === method.id;
              return (
                <button
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id)}
                  className={cn(
                    'w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left',
                    isSelected
                      ? 'bg-primary/10 ring-2 ring-primary'
                      : 'bg-muted/50 hover:bg-muted'
                  )}
                >
                  <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground text-sm">{method.label}</p>
                    <p className="text-xs text-muted-foreground">{method.desc}</p>
                  </div>
                  <div className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center', isSelected ? 'border-primary bg-primary' : 'border-muted-foreground/30')}>
                    {isSelected && <div className="w-2 h-2 rounded-full bg-primary-foreground" />}
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Stripe info */}
        {selectedMethod !== 'cash' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="homeplate-card p-4">
            <p className="text-sm text-muted-foreground text-center">
              {selectedMethod === 'wallet'
                ? '🍎 Apple Pay and Google Pay are available on the secure checkout page'
                : '💳 You\'ll be redirected to a secure Stripe checkout page'}
            </p>
          </motion.div>
        )}

        {/* Security Note */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground px-1">
          <Shield className="w-4 h-4 text-sage" />
          <span>Payments processed securely by Stripe. We never store your card details.</span>
        </div>

        {/* Pay Button */}
        <Button
          onClick={handlePay}
          disabled={isProcessing}
          className="w-full h-14 text-base rounded-xl gap-2"
        >
          {isProcessing ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <CheckCircle2 className="w-5 h-5" />
              {selectedMethod === 'cash' ? `Confirm Order · $${total.toFixed(2)}` : `Pay $${total.toFixed(2)}`}
            </>
          )}
        </Button>
      </div>

      {/* Exit Confirmation Dialog */}
      <AlertDialog open={showExitConfirm} onOpenChange={setShowExitConfirm}>
        <AlertDialogContent className="max-w-sm rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Leave checkout?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you don't want to complete your order? Your meal selection won't be saved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Stay & Pay</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmExit} className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Leave Checkout
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
