-- ================================================
-- DRIVER SYSTEM TABLES
-- ================================================

-- Delivery batch status enum
CREATE TYPE public.delivery_batch_status AS ENUM (
  'pending',
  'assigned', 
  'en_route_pickup',
  'picked_up',
  'en_route_hub',
  'delivered',
  'cancelled'
);

-- Driver online/offline status
CREATE TABLE public.driver_status (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  driver_id UUID NOT NULL UNIQUE,
  is_online BOOLEAN NOT NULL DEFAULT false,
  current_batch_id UUID,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.driver_status ENABLE ROW LEVEL SECURITY;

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

-- Delivery batches (groups of orders for one driver, one hub)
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

ALTER TABLE public.delivery_batches ENABLE ROW LEVEL SECURITY;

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

-- Link orders to delivery batches
CREATE TABLE public.delivery_batch_orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  batch_id UUID NOT NULL REFERENCES public.delivery_batches(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.delivery_batch_orders ENABLE ROW LEVEL SECURITY;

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

-- Validation trigger for day_of_week range (0-6)
CREATE OR REPLACE FUNCTION public.validate_day_of_week()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.day_of_week < 0 OR NEW.day_of_week > 6 THEN
    RAISE EXCEPTION 'day_of_week must be between 0 and 6';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER validate_driver_availability_day
  BEFORE INSERT OR UPDATE ON public.driver_availability
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_day_of_week();

ALTER TABLE public.driver_availability ENABLE ROW LEVEL SECURITY;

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

-- Update timestamp triggers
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

-- Index for faster queries
CREATE INDEX idx_delivery_batches_driver ON public.delivery_batches(driver_id);
CREATE INDEX idx_delivery_batches_status ON public.delivery_batches(status);
CREATE INDEX idx_delivery_batches_hub ON public.delivery_batches(pickup_hub_id);
CREATE INDEX idx_driver_availability_driver ON public.driver_availability(driver_id);
CREATE INDEX idx_delivery_batch_orders_batch ON public.delivery_batch_orders(batch_id);
