-- Seed sample pickup hubs
INSERT INTO public.pickup_hubs (name, address, open_time, close_time, capacity_limit, is_active)
VALUES
  ('University of Calgary – TFDL Hub', 'Taylor Family Digital Library, 410 University Ct NW, Calgary, AB T2N 1N4', '08:00', '20:00', 50, true),
  ('SAIT Hub', 'Southern Alberta Institute of Technology, 1301 16 Ave NW, Calgary, AB T2M 0L4', '08:00', '18:00', 40, true),
  ('Mount Royal University Hub', 'Mount Royal University, 4825 Mount Royal Gate SW, Calgary, AB T3E 6K6', '09:00', '19:00', 40, true)
ON CONFLICT DO NOTHING;
