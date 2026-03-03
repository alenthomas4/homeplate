
-- Add address to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS address text;

-- Add is_approved to user_roles (students auto-approved, cooks/drivers need admin approval)
ALTER TABLE public.user_roles ADD COLUMN IF NOT EXISTS is_approved boolean NOT NULL DEFAULT false;

-- Auto-approve students
UPDATE public.user_roles SET is_approved = true WHERE role = 'student';
UPDATE public.user_roles SET is_approved = true WHERE role = 'admin';

-- Cook applications table
CREATE TABLE public.cook_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  kitchen_photos text[] NOT NULL DEFAULT '{}',
  city_check_consent boolean NOT NULL DEFAULT false,
  cooking_experience text,
  food_safety_certification text,
  cuisine_specialties text[],
  why_cook text,
  status text NOT NULL DEFAULT 'pending',
  admin_notes text,
  reviewed_by uuid,
  reviewed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.cook_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own cook application" ON public.cook_applications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own cook application" ON public.cook_applications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all cook applications" ON public.cook_applications
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Driver applications table
CREATE TABLE public.driver_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  car_photos text[] NOT NULL DEFAULT '{}',
  vin_number text NOT NULL,
  vehicle_make text NOT NULL,
  vehicle_model text NOT NULL,
  vehicle_year integer NOT NULL,
  vehicle_color text,
  drivers_license_number text,
  insurance_info text,
  status text NOT NULL DEFAULT 'pending',
  admin_notes text,
  reviewed_by uuid,
  reviewed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.driver_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own driver application" ON public.driver_applications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own driver application" ON public.driver_applications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all driver applications" ON public.driver_applications
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Storage bucket for onboarding documents
INSERT INTO storage.buckets (id, name, public) VALUES ('onboarding-documents', 'onboarding-documents', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Users can upload own onboarding docs" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'onboarding-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Anyone can view onboarding docs" ON storage.objects
  FOR SELECT USING (bucket_id = 'onboarding-documents');

CREATE POLICY "Users can update own onboarding docs" ON storage.objects
  FOR UPDATE USING (bucket_id = 'onboarding-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Triggers for updated_at
CREATE TRIGGER update_cook_applications_updated_at BEFORE UPDATE ON public.cook_applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_driver_applications_updated_at BEFORE UPDATE ON public.driver_applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();