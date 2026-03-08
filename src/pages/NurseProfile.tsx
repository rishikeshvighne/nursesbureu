import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, User, Stethoscope, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/sonner";
import UserHeader from "@/components/UserHeader";
import { useAuth } from "@/contexts/AuthContext";
import { useMyCaregiver, useUpdateCaregiver, useProfile, useUpdateProfile } from "@/hooks/useSupabaseData";

export default function NurseProfile() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: caregiver, isLoading: cgLoading } = useMyCaregiver();
  const { data: profile, isLoading: prLoading } = useProfile(user?.id);
  const updateCaregiver = useUpdateCaregiver();
  const updateProfile = useUpdateProfile();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("Registered Nurse");
  const [experience, setExperience] = useState("0");
  const [languages, setLanguages] = useState("");
  const [nightShift, setNightShift] = useState(false);
  const [weekendShift, setWeekendShift] = useState(false);
  const [dirty, setDirty] = useState(false);

  const isLoading = cgLoading || prLoading;

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setPhone(profile.phone || "");
    }
    if (caregiver) {
      setDesignation(caregiver.designation || "Registered Nurse");
      setExperience(String(caregiver.years_of_experience || 0));
      const langs = caregiver.languages as string[] | null;
      setLanguages(langs?.join(", ") || "");
      const avail = caregiver.availability as any;
      setNightShift(avail?.night_shift || false);
      setWeekendShift(avail?.weekend || false);
    }
  }, [profile, caregiver]);

  const handleSave = async () => {
    if (user?.id) {
      updateProfile.mutate({ userId: user.id, updates: { full_name: fullName, phone } });
    }
    if (caregiver) {
      updateCaregiver.mutate({
        id: caregiver.id,
        updates: {
          full_name: fullName,
          designation,
          years_of_experience: parseInt(experience) || 0,
          languages: languages.split(",").map(l => l.trim()).filter(Boolean),
          availability: { night_shift: nightShift, weekend: weekendShift },
        },
      });
    }
    setDirty(false);
  };

  const markDirty = () => setDirty(true);

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-3xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/nurse")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">My Profile</h1>
            <p className="text-sm text-muted-foreground">Update your personal and professional details</p>
          </div>
          <Button size="sm" onClick={handleSave} disabled={!dirty || updateCaregiver.isPending}>
            <Save className="h-4 w-4 mr-1" /> Save Changes
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : (
          <>
            {/* Profile Header */}
            <Card className="shadow-card border-border/50 mb-6">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full gradient-primary flex items-center justify-center shrink-0">
                    <span className="text-xl font-bold text-primary-foreground">
                      {fullName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "N"}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-lg font-heading font-bold text-foreground">{fullName || "Nurse"}</h2>
                    <div className="flex flex-wrap gap-2 mt-1">
                      <Badge variant="secondary" className="text-xs">{designation}</Badge>
                      <Badge variant="secondary" className="text-xs">{experience} yrs exp.</Badge>
                      <Badge className="text-xs bg-success/10 text-success border-success/20" variant="outline">
                        {caregiver?.status || "Active"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Personal Details */}
            <Card className="shadow-card border-border/50 mb-6">
              <CardHeader>
                <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" /> Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input value={fullName} onChange={(e) => { setFullName(e.target.value); markDirty(); }} maxLength={100} />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input value={phone} onChange={(e) => { setPhone(e.target.value); markDirty(); }} maxLength={15} />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input type="email" value={user?.email || ""} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Languages</Label>
                    <Input value={languages} onChange={(e) => { setLanguages(e.target.value); markDirty(); }} placeholder="English, Hindi, Marathi" maxLength={200} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Professional Details */}
            <Card className="shadow-card border-border/50 mb-6">
              <CardHeader>
                <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-primary" /> Professional Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Designation</Label>
                    <Select value={designation} onValueChange={(v) => { setDesignation(v); markDirty(); }}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Registered Nurse">Registered Nurse</SelectItem>
                        <SelectItem value="ANM">ANM</SelectItem>
                        <SelectItem value="GNM">GNM</SelectItem>
                        <SelectItem value="BSc Nursing">BSc Nursing</SelectItem>
                        <SelectItem value="Attendant">Attendant</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Years of Experience</Label>
                    <Input type="number" min="0" max="50" value={experience} onChange={(e) => { setExperience(e.target.value); markDirty(); }} />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" /> Availability Preferences
                  </h4>
                  <div className="flex items-center justify-between pl-6">
                    <div>
                      <p className="text-sm font-medium text-foreground">Available for Night Shifts</p>
                      <p className="text-xs text-muted-foreground">Include night shift (10 PM – 7 AM) assignments</p>
                    </div>
                    <Switch checked={nightShift} onCheckedChange={(v) => { setNightShift(v); markDirty(); }} />
                  </div>
                  <div className="flex items-center justify-between pl-6">
                    <div>
                      <p className="text-sm font-medium text-foreground">Available on Weekends</p>
                      <p className="text-xs text-muted-foreground">Accept Saturday and Sunday shifts</p>
                    </div>
                    <Switch checked={weekendShift} onCheckedChange={(v) => { setWeekendShift(v); markDirty(); }} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {dirty && (
          <div className="fixed bottom-0 left-0 right-0 sm:hidden bg-card border-t border-border p-4 z-40">
            <Button className="w-full" onClick={handleSave} disabled={updateCaregiver.isPending}>
              <Save className="h-4 w-4 mr-1" /> Save Changes
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
