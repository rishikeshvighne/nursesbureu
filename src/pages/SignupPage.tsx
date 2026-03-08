import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, roleHomePaths } from "@/contexts/AuthContext";
import { HeartPulse, UserPlus, Eye, EyeOff, AlertCircle, CheckCircle2, Users, Building2, Stethoscope, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { z } from "zod";
import { cn } from "@/lib/utils";

const ROLES = [
  {
    value: "b2c_family",
    label: "Patient Family",
    description: "Find and book qualified nurses for your loved ones",
    icon: Users,
  },
  {
    value: "b2b_manager",
    label: "Agency Manager",
    description: "Manage your nursing agency and staff roster",
    icon: Building2,
  },
  {
    value: "nurse",
    label: "Nurse / Caregiver",
    description: "Accept shifts, manage credentials & availability",
    icon: Stethoscope,
  },
] as const;

const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Please enter a valid email"),
  phone: z.string().trim().min(10, "Phone must be at least 10 digits").max(15),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
  role: z.enum(["b2c_family", "b2b_manager", "nurse"], { required_error: "Please select a role" }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export default function SignupPage() {
  const navigate = useNavigate();
  const { signup, user } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "", role: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = signupSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    const { success: ok, error } = await signup(form.email, form.password, form.name, form.phone, form.role);
    setLoading(false);

    if (ok) {
      setSuccess(true);
    } else {
      setErrors({ email: error || "Signup failed. Please try again." });
    }
  };

  // When auto-confirm is enabled, the auth listener will set `user` immediately.
  // Redirect to the role-appropriate home page once that happens.
  useEffect(() => {
    if (success && user) {
      const dest = roleHomePaths[user.role] || "/";
      navigate(dest, { replace: true });
    }
  }, [success, user, navigate]);

  if (success) {
    // If user is already set (auto-confirm), show a brief loading state while redirecting
    if (user) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <div className="w-full max-w-md text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <h1 className="text-2xl font-heading font-bold text-foreground mb-2">Welcome!</h1>
            <p className="text-muted-foreground">Redirecting to your dashboard…</p>
          </div>
        </div>
      );
    }

    // Fallback: email verification required (auto-confirm is off)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full gradient-success mb-4">
            <CheckCircle2 className="h-8 w-8 text-success-foreground" />
          </div>
          <h1 className="text-2xl font-heading font-bold text-foreground mb-2">Account Created!</h1>
          <p className="text-muted-foreground mb-6">
            Your account has been registered successfully. Please check your email to verify your account, then sign in.
          </p>
          <Button onClick={() => navigate("/login")} className="gradient-primary border-0 text-primary-foreground">
            Go to Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-[0.04] gradient-primary" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-[0.04] gradient-success" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl gradient-primary mb-4">
            <HeartPulse className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Create Your Account</h1>
          <p className="text-sm text-muted-foreground mt-1">Choose your role and get started</p>
        </div>

        <Card className="shadow-elevated border-border/50">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Role Selector */}
              <div className="space-y-2">
                <Label>I am a...</Label>
                <div className="grid gap-2">
                  {ROLES.map((r) => {
                    const Icon = r.icon;
                    const selected = form.role === r.value;
                    return (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => updateField("role", r.value)}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-lg border text-left transition-all",
                          selected
                            ? "border-primary bg-primary/5 ring-1 ring-primary"
                            : "border-border hover:border-primary/40 hover:bg-muted/50"
                        )}
                      >
                        <div className={cn(
                          "flex items-center justify-center h-9 w-9 rounded-lg shrink-0",
                          selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        )}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className={cn("text-sm font-medium", selected ? "text-foreground" : "text-foreground")}>
                            {r.label}
                          </p>
                          <p className="text-xs text-muted-foreground">{r.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
                {errors.role && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.role}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="e.g. Suresh Rane" value={form.name} onChange={(e) => updateField("name", e.target.value)} />
                {errors.name && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" value={form.email} onChange={(e) => updateField("email", e.target.value)} />
                {errors.email && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={(e) => updateField("phone", e.target.value)} />
                {errors.phone && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.phone}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-password">Password</Label>
                <div className="relative">
                  <Input id="signup-password" type={showPassword ? "text" : "password"} placeholder="Min 8 characters" value={form.password} onChange={(e) => updateField("password", e.target.value)} className="pr-10" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.password}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input id="confirm-password" type={showPassword ? "text" : "password"} placeholder="Re-enter your password" value={form.confirmPassword} onChange={(e) => updateField("confirmPassword", e.target.value)} />
                {errors.confirmPassword && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="h-3 w-3" />{errors.confirmPassword}</p>}
              </div>

              <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground" disabled={loading}>
                <UserPlus className="h-4 w-4 mr-2" />
                {loading ? "Creating Account..." : "Create Account"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground mt-4">
          Already have an account?{" "}
          <Link to="/login" className="text-primary font-medium hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
