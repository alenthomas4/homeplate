-- ===== MEALS TABLE =====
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
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;

-- Cooks can manage their own meals
CREATE POLICY "Cooks can view own meals"
  ON public.meals FOR SELECT
  USING (auth.uid() = cook_id);

-- Everyone authenticated can browse available meals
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

-- Trigger for updated_at
CREATE TRIGGER update_meals_updated_at
  BEFORE UPDATE ON public.meals
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();


-- ===== MEAL TIME SLOTS =====
CREATE TABLE public.meal_time_slots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  meal_id UUID NOT NULL REFERENCES public.meals(id) ON DELETE CASCADE,
  slot_time TEXT NOT NULL,
  available_quantity INTEGER NOT NULL DEFAULT 5,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.meal_time_slots ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can view time slots for available meals
CREATE POLICY "Authenticated users can view time slots"
  ON public.meal_time_slots FOR SELECT
  USING (true);

-- Cooks can manage slots for their own meals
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


-- ===== ORDERS TABLE =====
CREATE TYPE public.order_status AS ENUM ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled');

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
  ordered_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  feedback_rating INTEGER,
  feedback_comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Students can view their own orders
CREATE POLICY "Students can view own orders"
  ON public.orders FOR SELECT
  USING (auth.uid() = student_id);

-- Students can create orders
CREATE POLICY "Students can create orders"
  ON public.orders FOR INSERT
  WITH CHECK (auth.uid() = student_id AND has_role(auth.uid(), 'student'::app_role));

-- Students can update their own orders (for feedback)
CREATE POLICY "Students can update own orders"
  ON public.orders FOR UPDATE
  USING (auth.uid() = student_id);

-- Cooks can view orders for their meals
CREATE POLICY "Cooks can view their orders"
  ON public.orders FOR SELECT
  USING (auth.uid() = cook_id);

-- Cooks can update order status
CREATE POLICY "Cooks can update order status"
  ON public.orders FOR UPDATE
  USING (auth.uid() = cook_id AND has_role(auth.uid(), 'cook'::app_role));

-- Admins can manage all orders
CREATE POLICY "Admins can manage all orders"
  ON public.orders FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();


-- ===== STORAGE BUCKET FOR MEAL IMAGES =====
INSERT INTO storage.buckets (id, name, public)
VALUES ('meal-images', 'meal-images', true);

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
