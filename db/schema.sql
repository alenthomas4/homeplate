-- ============================================
-- HOMEPLATE DATABASE SCHEMA
-- Pure PostgreSQL (no Supabase, no RLS)
-- Auth handled by JWT middleware
-- ============================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE app_role AS ENUM ('student', 'cook', 'driver', 'admin');
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled');
CREATE TYPE delivery_batch_status AS ENUM ('pending', 'assigned', 'en_route_pickup', 'picked_up', 'en_route_hub', 'delivered', 'cancelled');

-- ============================================
-- SHARED TRIGGER FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- USERS (replaces Supabase auth.users)
-- ============================================

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- PROFILES
-- ============================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  avatar_url TEXT,
  phone TEXT,
  is_suspended BOOLEAN NOT NULL DEFAULT false,
  suspension_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- USER ROLES
-- ============================================

CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  onboarding_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

-- ============================================
-- PICKUP HUBS
-- ============================================

CREATE TABLE pickup_hubs (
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

CREATE TRIGGER update_pickup_hubs_updated_at
  BEFORE UPDATE ON pickup_hubs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- HUB SLOT CAPACITY
-- ============================================

CREATE TABLE hub_slot_capacity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hub_id UUID NOT NULL REFERENCES pickup_hubs(id) ON DELETE CASCADE,
  slot_start TIMESTAMPTZ NOT NULL,
  slot_end TIMESTAMPTZ NOT NULL,
  max_orders INTEGER NOT NULL DEFAULT 20,
  current_orders INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- MEALS
-- ============================================

CREATE TABLE meals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cook_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price NUMERIC(10,2) NOT NULL,
  image_url TEXT,
  cuisine TEXT NOT NULL,
  dietary_tags TEXT[] NOT NULL DEFAULT '{}',
  allergens TEXT[] NOT NULL DEFAULT '{}',
  ingredients TEXT[] NOT NULL DEFAULT '{}',
  pickup_hub_id UUID REFERENCES pickup_hubs(id),
  portion_size TEXT NOT NULL DEFAULT 'Serves 1',
  prepared_fresh BOOLEAN NOT NULL DEFAULT true,
  is_available BOOLEAN NOT NULL DEFAULT true,
  quantity_limit INTEGER NOT NULL DEFAULT 20,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER update_meals_updated_at
  BEFORE UPDATE ON meals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- MEAL TIME SLOTS
-- ============================================

CREATE TABLE meal_time_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_id UUID NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  slot_time TEXT NOT NULL,
  available_quantity INTEGER NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- ORDERS
-- ============================================

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id),
  meal_id UUID NOT NULL REFERENCES meals(id),
  cook_id UUID NOT NULL REFERENCES users(id),
  status order_status NOT NULL DEFAULT 'confirmed',
  quantity INTEGER NOT NULL DEFAULT 1,
  total_price NUMERIC(10,2) NOT NULL,
  pickup_hub_id UUID REFERENCES pickup_hubs(id),
  pickup_slot_id UUID REFERENCES meal_time_slots(id),
  pickup_slot_time TEXT,
  pickup_code TEXT NOT NULL,
  ordered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  feedback_rating INTEGER,
  feedback_comment TEXT,
  cancelled_by UUID REFERENCES users(id),
  cancellation_reason TEXT,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- PAYMENTS
-- ============================================

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id),
  cook_id UUID NOT NULL REFERENCES users(id),
  amount NUMERIC NOT NULL,
  platform_fee NUMERIC NOT NULL DEFAULT 0,
  cook_payout NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'refunded', 'failed')),
  payment_method TEXT NOT NULL DEFAULT 'card',
  refund_amount NUMERIC DEFAULT 0,
  refund_reason TEXT,
  refunded_at TIMESTAMPTZ,
  refunded_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER update_payments_updated_at
  BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- REVIEWS
-- ============================================

CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id),
  cook_id UUID NOT NULL REFERENCES users(id),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  is_flagged BOOLEAN NOT NULL DEFAULT false,
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  moderation_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(order_id)
);

-- ============================================
-- DRIVER STATUS
-- ============================================

CREATE TABLE driver_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID NOT NULL UNIQUE REFERENCES users(id),
  is_online BOOLEAN NOT NULL DEFAULT false,
  current_batch_id UUID,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER update_driver_status_updated_at
  BEFORE UPDATE ON driver_status
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- DELIVERY BATCHES
-- ============================================

CREATE TABLE delivery_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID REFERENCES users(id),
  pickup_hub_id UUID NOT NULL REFERENCES pickup_hubs(id),
  status delivery_batch_status NOT NULL DEFAULT 'pending',
  total_orders INTEGER NOT NULL DEFAULT 0,
  estimated_earnings NUMERIC NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  assigned_at TIMESTAMPTZ,
  picked_up_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER update_delivery_batches_updated_at
  BEFORE UPDATE ON delivery_batches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- DELIVERY BATCH ORDERS
-- ============================================

CREATE TABLE delivery_batch_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL REFERENCES delivery_batches(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES orders(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- DRIVER AVAILABILITY
-- ============================================

CREATE OR REPLACE FUNCTION validate_day_of_week()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.day_of_week < 0 OR NEW.day_of_week > 6 THEN
    RAISE EXCEPTION 'day_of_week must be between 0 and 6';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE driver_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID NOT NULL REFERENCES users(id),
  day_of_week INTEGER NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER validate_driver_availability_day
  BEFORE INSERT OR UPDATE ON driver_availability
  FOR EACH ROW EXECUTE FUNCTION validate_day_of_week();

CREATE TRIGGER update_driver_availability_updated_at
  BEFORE UPDATE ON driver_availability
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- NOTIFICATIONS
-- ============================================

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  related_order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  related_batch_id UUID REFERENCES delivery_batches(id) ON DELETE SET NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- AUDIT LOGS
-- ============================================

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- COOK PENALTIES
-- ============================================

CREATE TABLE cook_penalties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cook_id UUID NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  issued_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- ORDER STATUS NOTIFICATION TRIGGER
-- ============================================

CREATE OR REPLACE FUNCTION notify_order_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO notifications (user_id, title, message, type, related_order_id)
    VALUES (
      NEW.student_id,
      CASE NEW.status
        WHEN 'confirmed'  THEN 'Order Confirmed'
        WHEN 'preparing'  THEN 'Meal Being Prepared'
        WHEN 'ready'      THEN 'Ready for Pickup!'
        WHEN 'completed'  THEN 'Order Complete'
        WHEN 'cancelled'  THEN 'Order Cancelled'
        ELSE 'Order Update'
      END,
      CASE NEW.status
        WHEN 'confirmed'  THEN 'Your order has been confirmed by the cook.'
        WHEN 'preparing'  THEN 'Your meal is now being prepared.'
        WHEN 'ready'      THEN 'Your meal is ready! Head to the pickup hub.'
        WHEN 'completed'  THEN 'Your order is complete. Enjoy your meal!'
        WHEN 'cancelled'  THEN 'Your order has been cancelled.'
        ELSE 'Your order status has been updated.'
      END,
      CASE NEW.status WHEN 'cancelled' THEN 'warning' WHEN 'ready' THEN 'success' ELSE 'info' END,
      NEW.id
    );

    INSERT INTO notifications (user_id, title, message, type, related_order_id)
    VALUES (
      NEW.cook_id,
      CASE NEW.status
        WHEN 'cancelled' THEN 'Order Cancelled'
        ELSE 'Order Update'
      END,
      CASE NEW.status
        WHEN 'cancelled' THEN 'An order has been cancelled.'
        ELSE 'An order status changed to ' || NEW.status || '.'
      END,
      CASE NEW.status WHEN 'cancelled' THEN 'warning' ELSE 'info' END,
      NEW.id
    );

    INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
    VALUES (
      NEW.cancelled_by,
      'order_status_change',
      'order',
      NEW.id::text,
      jsonb_build_object('old_status', OLD.status, 'new_status', NEW.status)
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_order_status_change
  AFTER UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION notify_order_status_change();

-- ============================================
-- BATCH ASSIGNED TRIGGER
-- ============================================

CREATE OR REPLACE FUNCTION notify_batch_assigned()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.driver_id IS NOT NULL AND OLD.driver_id IS DISTINCT FROM NEW.driver_id THEN
    INSERT INTO notifications (user_id, title, message, type, related_batch_id)
    VALUES (NEW.driver_id, 'Delivery Batch Assigned', 'You have a new delivery batch to pick up.', 'info', NEW.id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_batch_assigned
  AFTER UPDATE ON delivery_batches
  FOR EACH ROW EXECUTE FUNCTION notify_batch_assigned();

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_notifications_user      ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX idx_audit_logs_entity       ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created      ON audit_logs(created_at DESC);
CREATE INDEX idx_delivery_batches_driver ON delivery_batches(driver_id);
CREATE INDEX idx_delivery_batches_status ON delivery_batches(status);
CREATE INDEX idx_delivery_batches_hub    ON delivery_batches(pickup_hub_id);
CREATE INDEX idx_driver_availability     ON driver_availability(driver_id);
CREATE INDEX idx_batch_orders_batch      ON delivery_batch_orders(batch_id);
CREATE INDEX idx_orders_student          ON orders(student_id);
CREATE INDEX idx_orders_cook             ON orders(cook_id);
CREATE INDEX idx_meals_cook              ON meals(cook_id);