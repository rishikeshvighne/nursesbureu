import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth, roleHomePaths } from "@/contexts/AuthContext";
import { HeartPulse, LogIn, Eye, EyeOff, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const demoAccounts = [
  { label: "Admin", email: "admin@nursesportal.in", password: "admin123", desc: "Full platform access" },
  { label: "Patient Family", email: "suresh@family.in", password: "family123", desc: "Care request & booking" },
  { label: "Agency Manager", email: "meera@carefirst.in", password: "agency123", desc: "Roster & fulfillment" },
  { label: "Nurse/Caregiver", email: "priya@nurse.in", password: "nurse123", desc: "Shifts, profile & check-in" },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const success = await login(email, password);
    setLoading(false);
    if (success) {
      // Get user from session to determine role home
      const stored = sessionStorage.getItem("auth_user");
      if (stored) {
        const user = JSON.parse(stored);
        const from = (location.state as any)?.from?.pathname;
        navigate(from || roleHomePaths[user.role as keyof typeof roleHomePaths], { replace: true });
      }
    } else {
      setError("Invalid email or password. Try a demo account below.");
    }
  };

  const fillDemo = (email: string, password: string) => {
    setEmail(email);
    setPassword(password);
    setError("");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-[0.04] gradient-primary" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-[0.04] gradient-success" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl gradient-primary mb-4">
            <HeartPulse className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-heading font-bold text-foreground">NurseBureau Portal</h1>
          <p className="text-sm text-muted-foreground mt-1">Sign in to access your dashboard</p>
        </div>

        {/* Login Card */}
        <Card className="shadow-elevated border-border/50">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground" disabled={loading}>
                <LogIn className="h-4 w-4 mr-2" />
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Demo Accounts */}
        <div className="mt-6">
          <p className="text-xs text-muted-foreground text-center mb-3 uppercase tracking-wider font-medium">
            Demo Accounts
          </p>
          <div className="grid gap-2">
            {demoAccounts.map((acc) => (
              <button
                key={acc.email}
                onClick={() => fillDemo(acc.email, acc.password)}
                className="flex items-center justify-between p-3 rounded-lg bg-card border border-border hover:border-primary/30 hover:shadow-card transition-all text-left group"
              >
                <div>
                  <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">{acc.label}</p>
                  <p className="text-xs text-muted-foreground">{acc.desc}</p>
                </div>
                <code className="text-xs text-muted-foreground bg-accent px-2 py-1 rounded">{acc.email.split("@")[0]}</code>
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-4">
          New here?{" "}
          <Link to="/signup" className="text-primary font-medium hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
