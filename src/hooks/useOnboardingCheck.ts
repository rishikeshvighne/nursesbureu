import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

/**
 * Checks whether the current user has completed role-specific onboarding.
 * - b2b_manager: must have an agency record
 * - nurse: must have a caregiver record linked to their user_id
 * - b2c_family / admin: always considered onboarded
 */
export function useOnboardingCheck() {
  const { user } = useAuth();

  const { data: needsOnboarding, isLoading } = useQuery({
    queryKey: ["onboarding-check", user?.id, user?.role],
    queryFn: async () => {
      if (!user) return false;

      if (user.role === "b2b_manager") {
        const { data } = await supabase
          .from("agencies")
          .select("id")
          .eq("manager_user_id", user.id)
          .limit(1);
        return !data || data.length === 0;
      }

      if (user.role === "nurse") {
        const { data } = await supabase
          .from("caregivers")
          .select("id")
          .eq("user_id", user.id)
          .limit(1);
        return !data || data.length === 0;
      }

      return false;
    },
    enabled: !!user,
  });

  return { needsOnboarding: needsOnboarding ?? false, isLoading };
}
