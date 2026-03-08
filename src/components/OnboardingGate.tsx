import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useOnboardingCheck } from "@/hooks/useOnboardingCheck";
import { Loader2 } from "lucide-react";

interface OnboardingGateProps {
  children: React.ReactNode;
}

/**
 * Wraps role-specific dashboards. If the user hasn't completed onboarding,
 * redirects them to their onboarding page.
 */
export default function OnboardingGate({ children }: OnboardingGateProps) {
  const { user } = useAuth();
  const { needsOnboarding, isLoading } = useOnboardingCheck();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (needsOnboarding && user) {
    if (user.role === "b2b_manager") {
      return <Navigate to="/onboarding/agency" replace />;
    }
    if (user.role === "nurse") {
      return <Navigate to="/onboarding/nurse" replace />;
    }
  }

  return <>{children}</>;
}
