
-- Fix overly permissive INSERT policies by restricting to authenticated users
-- These are system-generated notifications/logs from triggers running as SECURITY DEFINER,
-- so we restrict direct inserts to authenticated users only

DROP POLICY IF EXISTS "System can insert notifications" ON public.notifications;
CREATE POLICY "Authenticated can insert notifications" ON public.notifications FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "System can insert audit logs" ON public.audit_logs;
CREATE POLICY "Authenticated can insert audit logs" ON public.audit_logs FOR INSERT TO authenticated WITH CHECK (true);
