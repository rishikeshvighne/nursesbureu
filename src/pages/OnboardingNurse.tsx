import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Stethoscope, ArrowRight, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function OnboardingNurse() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    designation: "Registered Nurse",
    yearsOfExperience: "",
    languages: "",
    agencyId: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch approved agencies for the nurse to join
  const { data: agencies } = useQuery({
    queryKey: ["agencies-for-onboarding"],
    queryFn: async () => {
      const { data } = await supabase
        .from("agencies")
        .select("id, legal_business_name")
        .eq("status", "approved")
        .order("legal_business_name");
      return data || [];
    },
  });

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!form.agencyId) {
      setError("Please select an agency to join.");
      return;
    }

    setLoading(true);

    const langs = form.languages
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const { error: dbError } = await supabase.from("caregivers").insert({
      user_id: user.id,
      full_name: user.name,
      agency_id: form.agencyId,
      designation: form.designation,
      years_of_experience: parseInt(form.yearsOfExperience) || 0,
      languages: langs.length > 0 ? langs : ["English"],
      status: "active",
    });

    setLoading(false);

    if (dbError) {
      setError(dbError.message);
      return;
    }

    toast.success("Profile created! You can now manage shifts and credentials.");
    queryClient.invalidateQueries({ queryKey: ["onboarding-check"] });
    navigate("/nurse");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-primary text-primary-foreground mb-4">
            <Stethoscope className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Set Up Your Nurse Profile</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Join an agency and start accepting shifts
          </p>
        </div>

        <Card className="shadow-elevated border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Professional Details</CardTitle>
            <CardDescription>Tell us about your qualifications</CardDescription>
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
                <Label>Select Agency *</Label>
                <Select value={form.agencyId} onValueChange={(v) => updateField("agencyId", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose an agency to join" />
                  </SelectTrigger>
                  <SelectContent>
                    {agencies?.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.legal_business_name}
                      </SelectItem>
                    ))}
                    {(!agencies || agencies.length === 0) && (
                      <SelectItem value="__none" disabled>
                        No approved agencies yet
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Designation</Label>
                  <Select value={form.designation} onValueChange={(v) => updateField("designation", v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Registered Nurse">Registered Nurse</SelectItem>
                      <SelectItem value="Licensed Practical Nurse">Licensed Practical Nurse</SelectItem>
                      <SelectItem value="Nursing Assistant">Nursing Assistant</SelectItem>
                      <SelectItem value="Home Health Aide">Home Health Aide</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="experience">Years of Experience</Label>
                  <Input
                    id="experience"
                    type="number"
                    min={0}
                    max={50}
                    placeholder="e.g. 5"
                    value={form.yearsOfExperience}
                    onChange={(e) => updateField("yearsOfExperience", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="languages">Languages Spoken</Label>
                <Input
                  id="languages"
                  placeholder="e.g. English, Hindi, Marathi"
                  value={form.languages}
                  onChange={(e) => updateField("languages", e.target.value)}
                />
                <p className="text-xs text-muted-foreground">Comma-separated</p>
              </div>

              <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground" disabled={loading}>
                {loading ? "Creating Profile..." : "Complete Setup"}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
