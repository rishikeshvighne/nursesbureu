
-- Allow nurses to insert their own caregiver record during onboarding
CREATE POLICY "Nurses can insert own caregiver record"
ON public.caregivers
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id AND has_role(auth.uid(), 'nurse'::app_role)
);

-- Allow nurses to update their own caregiver record
CREATE POLICY "Nurses can update own record"
ON public.caregivers
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
