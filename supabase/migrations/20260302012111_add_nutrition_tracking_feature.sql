
-- Add nutritional columns to meals table
ALTER TABLE public.meals 
ADD COLUMN IF NOT EXISTS calories integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS protein numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS carbs numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS fat numeric DEFAULT 0,
ADD COLUMN IF NOT EXISTS fiber numeric DEFAULT 0;

-- Create nutrition_logs table for student tracking
CREATE TABLE public.nutrition_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  meal_id uuid REFERENCES public.meals(id) ON DELETE SET NULL,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  meal_name text NOT NULL,
  calories integer NOT NULL DEFAULT 0,
  protein numeric NOT NULL DEFAULT 0,
  carbs numeric NOT NULL DEFAULT 0,
  fat numeric NOT NULL DEFAULT 0,
  fiber numeric NOT NULL DEFAULT 0,
  quantity integer NOT NULL DEFAULT 1,
  logged_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.nutrition_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own nutrition logs"
ON public.nutrition_logs FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own nutrition logs"
ON public.nutrition_logs FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own nutrition logs"
ON public.nutrition_logs FOR DELETE
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own nutrition logs"
ON public.nutrition_logs FOR UPDATE
USING (auth.uid() = user_id);

-- Create daily nutrition goals table
CREATE TABLE public.nutrition_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  daily_calories integer NOT NULL DEFAULT 2000,
  daily_protein numeric NOT NULL DEFAULT 50,
  daily_carbs numeric NOT NULL DEFAULT 250,
  daily_fat numeric NOT NULL DEFAULT 65,
  daily_fiber numeric NOT NULL DEFAULT 25,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.nutrition_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own goals"
ON public.nutrition_goals FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own goals"
ON public.nutrition_goals FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own goals"
ON public.nutrition_goals FOR UPDATE
USING (auth.uid() = user_id);
