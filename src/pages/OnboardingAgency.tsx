import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Building2, ArrowRight, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function OnboardingAgency() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    legalBusinessName: "",
    contactPerson: "",
    email: "",
    phone: "",
    serviceArea: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!form.legalBusinessName.trim() || !form.contactPerson.trim() || !form.phone.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);

    const pincodes = form.serviceArea
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const { error: dbError } = await supabase.from("agencies").insert({
      manager_user_id: user.id,
      legal_business_name: form.legalBusinessName.trim(),
      contact_person: form.contactPerson.trim(),
      email: form.email.trim() || user.email,
      phone: form.phone.trim(),
      service_area: pincodes,
      status: "pending",
    });

    setLoading(false);

    if (dbError) {
      setError(dbError.message);
      return;
    }

    toast.success("Agency registered! Your account is pending admin approval.");
    queryClient.invalidateQueries({ queryKey: ["onboarding-check"] });
    navigate("/agency");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-primary text-primary-foreground mb-4">
            <Building2 className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Register Your Agency</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Complete your agency profile to start receiving care requests
          </p>
        </div>

        <Card className="shadow-elevated border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Agency Details</CardTitle>
            <CardDescription>Fields marked * are required</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="legalName">Legal Business Name *</Label>
                <Input
                  id="legalName"
                  placeholder="e.g. CarePlus Nursing Services Pvt Ltd"
                  value={form.legalBusinessName}
                  onChange={(e) => updateField("legalBusinessName", e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contact">Contact Person *</Label>
                  <Input
                    id="contact"
                    placeholder="Full name"
                    value={form.contactPerson}
                    onChange={(e) => updateField("contactPerson", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="agencyPhone">Phone *</Label>
                  <Input
                    id="agencyPhone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="agencyEmail">Business Email</Label>
                <Input
                  id="agencyEmail"
                  type="email"
                  placeholder="Optional — defaults to your account email"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="serviceArea">Service Area Pincodes</Label>
                <Textarea
                  id="serviceArea"
                  placeholder="e.g. 400001, 400002, 400003"
                  value={form.serviceArea}
                  onChange={(e) => updateField("serviceArea", e.target.value)}
                  rows={2}
                />
                <p className="text-xs text-muted-foreground">Comma-separated pincodes you serve</p>
              </div>

              <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground" disabled={loading}>
                {loading ? "Registering..." : "Register Agency"}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
