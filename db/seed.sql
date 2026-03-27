-- HomePlate Student Eats - Seeding Script
-- Run this AFTER running schema.sql

-- NOTE: This script assumes you have created test users through Supabase Auth
-- You will need to replace the UUIDs below with actual user IDs from auth.users

-- SEED PICKUP HUBS

INSERT INTO public.pickup_hubs (id, name, address, open_time, close_time, capacity_limit, is_active) VALUES
  ('11111111-1111-1111-1111-111111111111', 'MacEwan Student Centre Hub', '2500 University Dr NW, Calgary, AB', '08:00', '22:00', 100, true),
  ('22222222-2222-2222-2222-222222222222', 'Science Theatre Hub', '2500 University Dr NW, Calgary, AB', '09:00', '20:00', 75, true),
  ('33333333-3333-3333-3333-333333333333', 'Engineering Complex Hub', '2500 University Dr NW, Calgary, AB', '10:00', '19:00', 50, true),
  ('44444444-4444-4444-4444-444444444444', 'Kinesiology Hub', '2500 University Dr NW, Calgary, AB', '11:00', '18:00', 60, true)
ON CONFLICT (id) DO NOTHING;


-- SEED HUB TIME SLOT CAPACITY

-- Create time slots for the next 7 days for MacEwan Hub
INSERT INTO public.hub_slot_capacity (hub_id, slot_start, slot_end, max_orders, current_orders)
SELECT 
  '11111111-1111-1111-1111-111111111111',
  (CURRENT_DATE + interval '1 day' * d + interval '1 hour' * h)::timestamptz,
  (CURRENT_DATE + interval '1 day' * d + interval '1 hour' * (h + 1))::timestamptz,
  20,
  0
FROM generate_series(0, 6) AS d
CROSS JOIN generate_series(11, 18) AS h
ON CONFLICT DO NOTHING;


-- SAMPLE DATA INSTRUCTIONS
-- The following sections contain commented sample data that requires actual user IDs.
-- To use this data:
-- 1. Create test users through Supabase Auth Dashboard or the app
-- 2. Get their UUIDs from the auth.users table
-- 3. Uncomment the sections below and replace the placeholder UUIDs
-- 4. Run the uncommented INSERT statements

/*
-- SEED USER ROLES (Example - Replace UUIDs)

-- Example student user
INSERT INTO public.user_roles (user_id, role, onboarding_completed) VALUES
  ('your-student-user-id-here', 'student', true);

-- Example cook user
INSERT INTO public.user_roles (user_id, role, onboarding_completed) VALUES
  ('your-cook-user-id-here', 'cook', true);

-- Example driver user
INSERT INTO public.user_roles (user_id, role, onboarding_completed) VALUES
  ('your-driver-user-id-here', 'driver', true);

-- Example admin user
INSERT INTO public.user_roles (user_id, role, onboarding_completed) VALUES
  ('your-admin-user-id-here', 'admin', true);


-- SEED MEALS (Example - Replace cook_id UUID)

INSERT INTO public.meals (
  cook_id,
  name,
  description,
  price,
  cuisine,
  dietary_tags,
  allergens,
  ingredients,
  pickup_hub_id,
  portion_size,
  is_available,
  quantity_limit
) VALUES
  (
    'your-cook-user-id-here',
    'Homemade Butter Chicken',
    'Creamy and flavorful butter chicken with naan bread',
    12.99,
    'Indian',
    ARRAY['Halal', 'Spicy'],
    ARRAY['Dairy', 'Gluten'],
    ARRAY['Chicken', 'Tomatoes', 'Cream', 'Butter', 'Spices', 'Naan'],
    '11111111-1111-1111-1111-111111111111',
    'Serves 1-2',
    true,
    15
  ),
  (
    'your-cook-user-id-here',
    'Vegan Buddha Bowl',
    'Nutritious bowl with quinoa, roasted vegetables, and tahini dressing',
    10.50,
    'Mediterranean',
    ARRAY['Vegan', 'Gluten-Free', 'Healthy'],
    ARRAY['Sesame'],
    ARRAY['Quinoa', 'Sweet Potato', 'Chickpeas', 'Kale', 'Tahini', 'Lemon'],
    '22222222-2222-2222-2222-222222222222',
    'Serves 1',
    true,
    20
  ),
  (
    'your-cook-user-id-here',
    'Classic Pad Thai',
    'Traditional Thai stir-fried noodles with peanuts',
    11.75,
    'Thai',
    ARRAY['Spicy'],
    ARRAY['Peanuts', 'Eggs', 'Shellfish'],
    ARRAY['Rice Noodles', 'Shrimp', 'Tofu', 'Peanuts', 'Bean Sprouts', 'Lime'],
    '11111111-1111-1111-1111-111111111111',
    'Serves 1',
    true,
    12
  ),
  (
    'your-cook-user-id-here',
    'Mediterranean Wrap',
    'Grilled chicken wrap with hummus and fresh vegetables',
    9.99,
    'Mediterranean',
    ARRAY['High-Protein'],
    ARRAY['Gluten', 'Sesame'],
    ARRAY['Chicken', 'Hummus', 'Lettuce', 'Tomato', 'Cucumber', 'Tortilla'],
    '33333333-3333-3333-3333-333333333333',
    'Serves 1',
    true,
    25
  );


-- SEED MEAL TIME SLOTS (Example)

-- Get the meal IDs first, then add time slots
-- This example assumes you have meal IDs from the above inserts

INSERT INTO public.meal_time_slots (meal_id, slot_time, available_quantity)
SELECT 
  m.id,
  t.slot,
  10
FROM public.meals m
CROSS JOIN (
  VALUES 
    ('11:00 AM - 12:00 PM'),
    ('12:00 PM - 1:00 PM'),
    ('1:00 PM - 2:00 PM'),
    ('5:00 PM - 6:00 PM'),
    ('6:00 PM - 7:00 PM')
) AS t(slot)
WHERE m.cook_id = 'your-cook-user-id-here';


-- SEED SAMPLE ORDERS (Example - Replace UUIDs)

INSERT INTO public.orders (
  student_id,
  meal_id,
  cook_id,
  status,
  quantity,
  total_price,
  pickup_hub_id,
  pickup_code,
  pickup_slot_time,
  ordered_at
) VALUES
  (
    'your-student-user-id-here',
    (SELECT id FROM public.meals WHERE name = 'Homemade Butter Chicken' LIMIT 1),
    'your-cook-user-id-here',
    'confirmed',
    1,
    12.99,
    '11111111-1111-1111-1111-111111111111',
    'PICK123',
    '12:00 PM - 1:00 PM',
    NOW() - interval '2 hours'
  );


-- SEED DRIVER AVAILABILITY (Example - Replace driver_id)

-- Monday to Friday, 11 AM to 7 PM
INSERT INTO public.driver_availability (driver_id, day_of_week, start_time, end_time, is_active)
SELECT 
  'your-driver-user-id-here',
  day,
  '11:00',
  '19:00',
  true
FROM generate_series(1, 5) AS day;


-- SEED NOTIFICATIONS (Example)

INSERT INTO public.notifications (user_id, title, message, type, is_read) VALUES
  ('your-student-user-id-here', 'Welcome to HomePlate!', 'Start browsing delicious homemade meals from fellow students.', 'info', false),
  ('your-cook-user-id-here', 'Ready to cook?', 'List your first meal and start earning!', 'info', false),
  ('your-driver-user-id-here', 'Set your availability', 'Update your weekly schedule to start receiving delivery batches.', 'info', false);

*/


-- GUARANTEED SAMPLE DATA (No auth.users dependencies)

COMMENT ON TABLE public.pickup_hubs IS 'Physical locations where students pick up their meals';
COMMENT ON TABLE public.meals IS 'Meals created and offered by cook users';
COMMENT ON TABLE public.orders IS 'Student orders for meals';
COMMENT ON TABLE public.delivery_batches IS 'Batches of orders assigned to drivers';
COMMENT ON TABLE public.notifications IS 'In-app notifications for users';
COMMENT ON TABLE public.reviews IS 'Student reviews of completed orders';


-- VERIFICATION QUERIES
-- Run these queries after seeding to verify data was inserted correctly:

-- Check pickup hubs
-- SELECT * FROM public.pickup_hubs;

-- Check hub time slots
-- SELECT * FROM public.hub_slot_capacity ORDER BY slot_start LIMIT 20;

-- Check meals (will be empty until you add cook users)
-- SELECT * FROM public.meals;

-- Check orders (will be empty until you add student users)
-- SELECT * FROM public.orders;


-- Next steps:
-- 1. Create test users via Supabase Auth
-- 2. Uncomment and customize the sample data sections above
-- 3. Run the customized INSERT statements
-- 4. Verify data with the verification queries