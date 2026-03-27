-- HomePlate Student Eats - Database Schema
-- Database: PostgreSQL (Supabase)

-- ENUMS

-- User role types
CREATE TYPE public.app_role AS ENUM ('student', 'cook', 'driver', 'admin');

-- Order status types
CREATE TYPE public.order_status AS ENUM (
  'pending',
  'confirmed',
  'preparing',
  'ready',
  'completed',
  'cancelled'
);

-- Delivery batch status types
CREATE TYPE public.delivery_batch_status AS ENUM (
  'pending',
  'assigned',
  'en_route_pickup',
  'picked_up',
  'en_route_hub',
  'delivered',
  'cancelled'
);


-- CORE USER TABLES

-- User profiles (extends auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  avatar_url TEXT,
  phone TEXT,
  is_suspended BOOLEAN NOT NULL DEFAULT false,
  suspension_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User roles (one user can have multiple roles)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  onboarding_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);


-- PICKUP HUB TABLES

-- Physical pickup hub locations
CREATE TABLE public.pickup_hubs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  open_time TIME NOT NULL DEFAULT '08:00',
  close_time TIME NOT NULL DEFAULT '20:00',
  capacity_limit INT DEFAULT 50,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hub time slot capacity tracking
CREATE TABLE public.hub_slot_capacity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hub_id UUID NOT NULL REFERENCES public.pickup_hubs(id) ON DELETE CASCADE,
  slot_start TIMESTAMPTZ NOT NULL,
  slot_end TIMESTAMPTZ NOT NULL,
  max_orders INTEGER NOT NULL DEFAULT 20,
  current_orders INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- MEAL TABLES

-- Meals created by cooks
CREATE TABLE public.meals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cook_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price NUMERIC(10,2) NOT NULL,
  image_url TEXT,
  cuisine TEXT NOT NULL,
  dietary_tags TEXT[] NOT NULL DEFAULT '{}',
  allergens TEXT[] NOT NULL DEFAULT '{}',
  ingredients TEXT[] NOT NULL DEFAULT '{}',
  pickup_hub_id UUID REFERENCES public.pickup_hubs(id),
  portion_size TEXT NOT NULL DEFAULT 'Serves 1',
  prepared_fresh BOOLEAN NOT NULL DEFAULT true,
  is_available BOOLEAN NOT NULL DEFAULT true,
  quantity_limit INTEGER NOT NULL DEFAULT 20,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Meal time slots for pickup
CREATE TABLE public.meal_time_slots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  meal_id UUID NOT NULL REFERENCES public.meals(id) ON DELETE CASCADE,
  slot_time TEXT NOT NULL,
  available_quantity INTEGER NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- ORDER TABLES

-- Student orders
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES auth.users(id),
  meal_id UUID NOT NULL REFERENCES public.meals(id),
  cook_id UUID NOT NULL REFERENCES auth.users(id),
  status public.order_status NOT NULL DEFAULT 'confirmed',
  quantity INTEGER NOT NULL DEFAULT 1,
  total_price NUMERIC(10,2) NOT NULL,
  pickup_hub_id UUID REFERENCES public.pickup_hubs(id),
  pickup_slot_id UUID REFERENCES public.meal_time_slots(id),
  pickup_slot_time TEXT,
  pickup_code TEXT NOT NULL,
  ordered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  feedback_rating INTEGER,
  feedback_comment TEXT,
  cancelled_by UUID,
  cancellation_reason TEXT,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- PAYMENT TABLES

-- Payment records
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  student_id UUID NOT NULL,
  cook_id UUID NOT NULL,
  amount NUMERIC NOT NULL,
  platform_fee NUMERIC NOT NULL DEFAULT 0,
  cook_payout NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'refunded', 'failed')),
  payment_method TEXT NOT NULL DEFAULT 'card',
  refund_amount NUMERIC DEFAULT 0,
  refund_reason TEXT,
  refunded_at TIMESTAMPTZ,
  refunded_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- DRIVER/DELIVERY TABLES

-- Driver online/offline status
CREATE TABLE public.driver_status (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  driver_id UUID NOT NULL UNIQUE,
  is_online BOOLEAN NOT NULL DEFAULT false,
  current_batch_id UUID,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Delivery batches (groups of orders for one driver)
CREATE TABLE public.delivery_batches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  driver_id UUID,
  pickup_hub_id UUID NOT NULL REFERENCES public.pickup_hubs(id),
  status public.delivery_batch_status NOT NULL DEFAULT 'pending',
  total_orders INTEGER NOT NULL DEFAULT 0,
  estimated_earnings NUMERIC NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  assigned_at TIMESTAMPTZ,
  picked_up_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Link orders to delivery batches
CREATE TABLE public.delivery_batch_orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  batch_id UUID NOT NULL REFERENCES public.delivery_batches(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Driver weekly availability schedule
CREATE TABLE public.driver_availability (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  driver_id UUID NOT NULL,
  day_of_week INTEGER NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- NOTIFICATION & AUDIT TABLES

-- User notifications
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  related_order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  related_batch_id UUID REFERENCES public.delivery_batches(id) ON DELETE SET NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Audit logs
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- REVIEW & MODERATION TABLES

-- Cook penalties
CREATE TABLE public.cook_penalties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cook_id UUID NOT NULL,
  reason TEXT NOT NULL,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  issued_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Reviews (separate from order feedback)
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  student_id UUID NOT NULL,
  cook_id UUID NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  is_flagged BOOLEAN NOT NULL DEFAULT false,
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  moderation_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(order_id)
);


-- INDEXES FOR PERFORMANCE

CREATE INDEX idx_meals_cook ON public.meals(cook_id);
CREATE INDEX idx_meals_hub ON public.meals(pickup_hub_id);
CREATE INDEX idx_meals_available ON public.meals(is_available);

CREATE INDEX idx_orders_student ON public.orders(student_id);
CREATE INDEX idx_orders_cook ON public.orders(cook_id);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_created ON public.orders(created_at DESC);

CREATE INDEX idx_delivery_batches_driver ON public.delivery_batches(driver_id);
CREATE INDEX idx_delivery_batches_status ON public.delivery_batches(status);
CREATE INDEX idx_delivery_batches_hub ON public.delivery_batches(pickup_hub_id);

CREATE INDEX idx_driver_availability_driver ON public.driver_availability(driver_id);
CREATE INDEX idx_delivery_batch_orders_batch ON public.delivery_batch_orders(batch_id);

CREATE INDEX idx_notifications_user ON public.notifications(user_id, is_read, created_at DESC);
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);


-- FUNCTIONS

-- Function to check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Function to get all roles for a user
CREATE OR REPLACE FUNCTION public.get_user_roles(_user_id UUID)
RETURNS SETOF app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles
  WHERE user_id = _user_id
$$;

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.email, '')
  );
  RETURN NEW;
END;
$$;

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Validate day_of_week for driver availability
CREATE OR REPLACE FUNCTION public.validate_day_of_week()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.day_of_week < 0 OR NEW.day_of_week > 6 THEN
    RAISE EXCEPTION 'day_of_week must be between 0 and 6';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Notification trigger for order status changes
CREATE OR REPLACE FUNCTION public.notify_order_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    -- Notify student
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

-- Notification trigger for delivery batch assignment
CREATE OR REPLACE FUNCTION public.notify_batch_assigned()
RETURNS TRIGGER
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


-- TRIGGERS

-- Auto-create profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Updated_at triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_pickup_hubs_updated_at
  BEFORE UPDATE ON public.pickup_hubs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_meals_updated_at
  BEFORE UPDATE ON public.meals
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_driver_status_updated_at
  BEFORE UPDATE ON public.driver_status
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_delivery_batches_updated_at
  BEFORE UPDATE ON public.delivery_batches
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_driver_availability_updated_at
  BEFORE UPDATE ON public.driver_availability
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Validation triggers
CREATE TRIGGER validate_driver_availability_day
  BEFORE INSERT OR UPDATE ON public.driver_availability
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_day_of_week();

-- Notification triggers
CREATE TRIGGER on_order_status_change
  AFTER UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_order_status_change();

CREATE TRIGGER on_batch_assigned
  AFTER UPDATE ON public.delivery_batches
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_batch_assigned();


-- ROW LEVEL SECURITY - Enable on all tables

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pickup_hubs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hub_slot_capacity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_time_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.driver_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_batch_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.driver_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cook_penalties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;


-- RLS POLICIES

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- User roles policies
CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own role"
  ON public.user_roles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Pickup hubs policies
CREATE POLICY "Authenticated users can view active hubs"
  ON public.pickup_hubs FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage hubs"
  ON public.pickup_hubs FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Hub slot capacity policies
CREATE POLICY "Anyone can view hub capacity"
  ON public.hub_slot_capacity FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage hub capacity"
  ON public.hub_slot_capacity FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Meals policies
CREATE POLICY "Cooks can view own meals"
  ON public.meals FOR SELECT
  USING (auth.uid() = cook_id);

CREATE POLICY "Authenticated users can browse available meals"
  ON public.meals FOR SELECT
  USING (is_available = true);

CREATE POLICY "Cooks can insert own meals"
  ON public.meals FOR INSERT
  WITH CHECK (auth.uid() = cook_id AND has_role(auth.uid(), 'cook'::app_role));

CREATE POLICY "Cooks can update own meals"
  ON public.meals FOR UPDATE
  USING (auth.uid() = cook_id AND has_role(auth.uid(), 'cook'::app_role));

CREATE POLICY "Cooks can delete own meals"
  ON public.meals FOR DELETE
  USING (auth.uid() = cook_id AND has_role(auth.uid(), 'cook'::app_role));

CREATE POLICY "Admins can manage all meals"
  ON public.meals FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Meal time slots policies
CREATE POLICY "Authenticated users can view time slots"
  ON public.meal_time_slots FOR SELECT
  USING (true);

CREATE POLICY "Cooks can insert own meal slots"
  ON public.meal_time_slots FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.meals
      WHERE id = meal_id AND cook_id = auth.uid()
    )
  );

CREATE POLICY "Cooks can update own meal slots"
  ON public.meal_time_slots FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.meals
      WHERE id = meal_id AND cook_id = auth.uid()
    )
  );

CREATE POLICY "Cooks can delete own meal slots"
  ON public.meal_time_slots FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.meals
      WHERE id = meal_id AND cook_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all meal slots"
  ON public.meal_time_slots FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Orders policies
CREATE POLICY "Students can view own orders"
  ON public.orders FOR SELECT
  USING (auth.uid() = student_id);

CREATE POLICY "Students can create orders"
  ON public.orders FOR INSERT
  WITH CHECK (auth.uid() = student_id AND has_role(auth.uid(), 'student'::app_role));

CREATE POLICY "Students can update own orders"
  ON public.orders FOR UPDATE
  USING (auth.uid() = student_id);

CREATE POLICY "Cooks can view their orders"
  ON public.orders FOR SELECT
  USING (auth.uid() = cook_id);

CREATE POLICY "Cooks can update order status"
  ON public.orders FOR UPDATE
  USING (auth.uid() = cook_id AND has_role(auth.uid(), 'cook'::app_role));

CREATE POLICY "Admins can manage all orders"
  ON public.orders FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Payments policies
CREATE POLICY "Students can view own payments"
  ON public.payments FOR SELECT
  USING (auth.uid() = student_id);

CREATE POLICY "Cooks can view own payouts"
  ON public.payments FOR SELECT
  USING (auth.uid() = cook_id);

CREATE POLICY "Students can create payments"
  ON public.payments FOR INSERT
  WITH CHECK (auth.uid() = student_id AND has_role(auth.uid(), 'student'::app_role));

CREATE POLICY "Admins can manage all payments"
  ON public.payments FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Driver status policies
CREATE POLICY "Drivers can view own status"
  ON public.driver_status FOR SELECT
  USING (auth.uid() = driver_id);

CREATE POLICY "Drivers can insert own status"
  ON public.driver_status FOR INSERT
  WITH CHECK (auth.uid() = driver_id AND has_role(auth.uid(), 'driver'::app_role));

CREATE POLICY "Drivers can update own status"
  ON public.driver_status FOR UPDATE
  USING (auth.uid() = driver_id AND has_role(auth.uid(), 'driver'::app_role));

CREATE POLICY "Admins can manage all driver statuses"
  ON public.driver_status FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Delivery batches policies
CREATE POLICY "Drivers can view assigned batches"
  ON public.delivery_batches FOR SELECT
  USING (
    driver_id = auth.uid() 
    OR (status = 'pending' AND has_role(auth.uid(), 'driver'::app_role))
  );

CREATE POLICY "Drivers can update assigned batches"
  ON public.delivery_batches FOR UPDATE
  USING (driver_id = auth.uid() AND has_role(auth.uid(), 'driver'::app_role));

CREATE POLICY "Admins can manage all batches"
  ON public.delivery_batches FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Delivery batch orders policies
CREATE POLICY "Drivers can view batch orders"
  ON public.delivery_batch_orders FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.delivery_batches db
      WHERE db.id = batch_id AND (db.driver_id = auth.uid() OR db.status = 'pending')
    )
  );

CREATE POLICY "Admins can manage batch orders"
  ON public.delivery_batch_orders FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Driver availability policies
CREATE POLICY "Drivers can view own availability"
  ON public.driver_availability FOR SELECT
  USING (auth.uid() = driver_id);

CREATE POLICY "Drivers can insert own availability"
  ON public.driver_availability FOR INSERT
  WITH CHECK (auth.uid() = driver_id AND has_role(auth.uid(), 'driver'::app_role));

CREATE POLICY "Drivers can update own availability"
  ON public.driver_availability FOR UPDATE
  USING (auth.uid() = driver_id AND has_role(auth.uid(), 'driver'::app_role));

CREATE POLICY "Drivers can delete own availability"
  ON public.driver_availability FOR DELETE
  USING (auth.uid() = driver_id AND has_role(auth.uid(), 'driver'::app_role));

CREATE POLICY "Admins can manage all availability"
  ON public.driver_availability FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Notifications policies
CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can manage all notifications"
  ON public.notifications FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Audit logs policies
CREATE POLICY "Admins can view audit logs"
  ON public.audit_logs FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "System can insert audit logs"
  ON public.audit_logs FOR INSERT
  WITH CHECK (true);

-- Cook penalties policies
CREATE POLICY "Admins can manage penalties"
  ON public.cook_penalties FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Cooks can view own penalties"
  ON public.cook_penalties FOR SELECT
  USING (auth.uid() = cook_id);

-- Reviews policies
CREATE POLICY "Anyone authenticated can view non-hidden reviews"
  ON public.reviews FOR SELECT
  USING (is_hidden = false OR auth.uid() = student_id OR public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Students can create reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (auth.uid() = student_id AND public.has_role(auth.uid(), 'student'::app_role));

CREATE POLICY "Admins can manage all reviews"
  ON public.reviews FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role));


-- STORAGE (for meal images)

-- Create storage bucket for meal images
INSERT INTO storage.buckets (id, name, public)
VALUES ('meal-images', 'meal-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Anyone can view meal images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'meal-images');

CREATE POLICY "Cooks can upload meal images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'meal-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Cooks can update their meal images"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'meal-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Cooks can delete their meal images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'meal-images' AND auth.uid()::text = (storage.foldername(name))[1]);


-- REALTIME (enable for notifications)

ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;