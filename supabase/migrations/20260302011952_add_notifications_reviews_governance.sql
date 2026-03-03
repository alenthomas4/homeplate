
-- 1. Notifications table
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL DEFAULT 'info',
  related_order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  related_batch_id uuid REFERENCES public.delivery_batches(id) ON DELETE SET NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "System can insert notifications" ON public.notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can manage all notifications" ON public.notifications FOR ALL USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX idx_notifications_user ON public.notifications(user_id, is_read, created_at DESC);

-- 2. Audit logs table
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  details jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view audit logs" ON public.audit_logs FOR SELECT USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "System can insert audit logs" ON public.audit_logs FOR INSERT WITH CHECK (true);

CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);

-- 3. Cook penalties table
CREATE TABLE public.cook_penalties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cook_id uuid NOT NULL,
  reason text NOT NULL,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  issued_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.cook_penalties ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage penalties" ON public.cook_penalties FOR ALL USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Cooks can view own penalties" ON public.cook_penalties FOR SELECT USING (auth.uid() = cook_id);

-- 4. Reviews table (separate from order feedback for moderation)
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  student_id uuid NOT NULL,
  cook_id uuid NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  is_flagged boolean NOT NULL DEFAULT false,
  is_hidden boolean NOT NULL DEFAULT false,
  moderation_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(order_id)
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can view non-hidden reviews" ON public.reviews FOR SELECT USING (is_hidden = false OR auth.uid() = student_id OR public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Students can create reviews" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = student_id AND public.has_role(auth.uid(), 'student'::app_role));
CREATE POLICY "Admins can manage all reviews" ON public.reviews FOR ALL USING (public.has_role(auth.uid(), 'admin'::app_role));

-- 5. Add cancellation fields to orders
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS cancelled_by uuid;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS cancellation_reason text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS cancelled_at timestamptz;

-- 6. Add refund fields to payments
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS refund_amount numeric DEFAULT 0;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS refund_reason text;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS refunded_at timestamptz;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS refunded_by uuid;

-- 7. Add cook suspension tracking
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_suspended boolean NOT NULL DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS suspension_reason text;

-- 8. Hub slot capacity table
CREATE TABLE public.hub_slot_capacity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hub_id uuid NOT NULL REFERENCES public.pickup_hubs(id) ON DELETE CASCADE,
  slot_start timestamptz NOT NULL,
  slot_end timestamptz NOT NULL,
  max_orders integer NOT NULL DEFAULT 20,
  current_orders integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.hub_slot_capacity ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view hub capacity" ON public.hub_slot_capacity FOR SELECT USING (true);
CREATE POLICY "Admins can manage hub capacity" ON public.hub_slot_capacity FOR ALL USING (public.has_role(auth.uid(), 'admin'::app_role));

-- 9. Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- 10. Notification trigger function for order status changes
CREATE OR REPLACE FUNCTION public.notify_order_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Notify student on status changes
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_order_id)
    VALUES (
      NEW.student_id,
      CASE NEW.status
        WHEN 'confirmed' THEN 'Order Confirmed'
        WHEN 'preparing' THEN 'Meal Being Prepared'
        WHEN 'ready' THEN 'Ready for Pickup!'
        WHEN 'completed' THEN 'Order Complete'
        WHEN 'cancelled' THEN 'Order Cancelled'
        ELSE 'Order Update'
      END,
      CASE NEW.status
        WHEN 'confirmed' THEN 'Your order has been confirmed by the cook.'
        WHEN 'preparing' THEN 'Your meal is now being prepared.'
        WHEN 'ready' THEN 'Your meal is ready! Head to the pickup hub.'
        WHEN 'completed' THEN 'Your order is complete. Enjoy your meal!'
        WHEN 'cancelled' THEN 'Your order has been cancelled.'
        ELSE 'Your order status has been updated.'
      END,
      CASE NEW.status WHEN 'cancelled' THEN 'warning' WHEN 'ready' THEN 'success' ELSE 'info' END,
      NEW.id
    );

    -- Notify cook on new orders
    IF NEW.status = 'confirmed' AND OLD.status = 'pending' THEN
      INSERT INTO public.notifications (user_id, title, message, type, related_order_id)
      VALUES (NEW.cook_id, 'New Order', 'You have a new order to prepare.', 'info', NEW.id);
    END IF;

    -- Notify cook on cancellation
    IF NEW.status = 'cancelled' THEN
      INSERT INTO public.notifications (user_id, title, message, type, related_order_id)
      VALUES (NEW.cook_id, 'Order Cancelled', 'An order has been cancelled.', 'warning', NEW.id);
    END IF;

    -- Audit log
    INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, details)
    VALUES (
      COALESCE(NEW.cancelled_by, auth.uid()),
      'order_status_change',
      'order',
      NEW.id::text,
      jsonb_build_object('old_status', OLD.status, 'new_status', NEW.status)
    );
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_order_status_change
  AFTER UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_order_status_change();

-- 11. Notification trigger for delivery batch assignment
CREATE OR REPLACE FUNCTION public.notify_batch_assigned()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.driver_id IS NOT NULL AND OLD.driver_id IS DISTINCT FROM NEW.driver_id THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_batch_id)
    VALUES (NEW.driver_id, 'Delivery Batch Assigned', 'You have a new delivery batch to pick up.', 'info', NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_batch_assigned
  AFTER UPDATE ON public.delivery_batches
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_batch_assigned();
