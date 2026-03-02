-- Create payments table
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  student_id uuid NOT NULL,
  cook_id uuid NOT NULL,
  amount numeric NOT NULL,
  platform_fee numeric NOT NULL DEFAULT 0,
  cook_payout numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'refunded', 'failed')),
  payment_method text NOT NULL DEFAULT 'card',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Students can view their own payments
CREATE POLICY "Students can view own payments" ON public.payments
  FOR SELECT USING (auth.uid() = student_id);

-- Cooks can view payments for their orders
CREATE POLICY "Cooks can view own payouts" ON public.payments
  FOR SELECT USING (auth.uid() = cook_id);

-- Students can create payments (when ordering)
CREATE POLICY "Students can create payments" ON public.payments
  FOR INSERT WITH CHECK (auth.uid() = student_id AND has_role(auth.uid(), 'student'::app_role));

-- Admins can manage all payments
CREATE POLICY "Admins can manage all payments" ON public.payments
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
