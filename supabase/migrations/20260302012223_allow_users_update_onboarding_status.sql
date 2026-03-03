-- Allow users to update their own onboarding_completed flag
CREATE POLICY "Users can update own onboarding status"
ON public.user_roles
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);