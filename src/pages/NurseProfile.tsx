import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, User, Phone, Mail, MapPin, Stethoscope, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/sonner";
import UserHeader from "@/components/UserHeader";

interface ProfileData {
  fullName: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  city: string;
  pincode: string;
  specialization: string;
  experience: string;
  languages: string;
  bio: string;
  availableForNight: boolean;
  availableForWeekend: boolean;
  preferredAreas: string;
}

const defaults: ProfileData = {
  fullName: "Priya Nair",
  phone: "+91 98765 43210",
  email: "priya@nurse.in",
  dateOfBirth: "1992-06-15",
  gender: "female",
  address: "Flat 302, Sahyadri Heights, Lane 5",
  city: "Pune",
  pincode: "411038",
  specialization: "post_surgery",
  experience: "8",
  languages: "English, Hindi, Marathi",
  bio: "Experienced post-surgical care nurse with 8 years of practice in Pune. Specialized in wound care, pain management, and patient rehabilitation. Certified in advanced wound care and geriatric nursing.",
  availableForNight: true,
  availableForWeekend: false,
  preferredAreas: "Kothrud, Karve Nagar, Warje, Deccan",
};

export default function NurseProfile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ProfileData>(defaults);
  const [dirty, setDirty] = useState(false);

  const update = <K extends keyof ProfileData>(key: K, value: ProfileData[K]) => {
    setProfile((p) => ({ ...p, [key]: value }));
    setDirty(true);
  };

  const handleSave = () => {
    setDirty(false);
    toast.success("Profile updated successfully");
  };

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
          <Button size="sm" onClick={handleSave} disabled={!dirty}>
            <Save className="h-4 w-4 mr-1" /> Save Changes
          </Button>
        </div>

        {/* Profile Header Card */}
        <Card className="shadow-card border-border/50 mb-6">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full gradient-primary flex items-center justify-center shrink-0">
                <span className="text-xl font-bold text-primary-foreground">PN</span>
              </div>
              <div>
                <h2 className="text-lg font-heading font-bold text-foreground">{profile.fullName}</h2>
                <div className="flex flex-wrap gap-2 mt-1">
                  <Badge variant="secondary" className="text-xs">Post-Surgery Care</Badge>
                  <Badge variant="secondary" className="text-xs">8 years exp.</Badge>
                  <Badge className="text-xs bg-success/10 text-success border-success/20" variant="outline">Active</Badge>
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
                <Input value={profile.fullName} onChange={(e) => update("fullName", e.target.value)} maxLength={100} />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={profile.phone} onChange={(e) => update("phone", e.target.value)} maxLength={15} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={profile.email} onChange={(e) => update("email", e.target.value)} maxLength={255} />
              </div>
              <div className="space-y-2">
                <Label>Date of Birth</Label>
                <Input type="date" value={profile.dateOfBirth} onChange={(e) => update("dateOfBirth", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Gender</Label>
                <Select value={profile.gender} onValueChange={(v) => update("gender", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Languages</Label>
                <Input value={profile.languages} onChange={(e) => update("languages", e.target.value)} maxLength={200} />
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Address</Label>
              <Input value={profile.address} onChange={(e) => update("address", e.target.value)} maxLength={200} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>City</Label>
                <Input value={profile.city} onChange={(e) => update("city", e.target.value)} maxLength={50} />
              </div>
              <div className="space-y-2">
                <Label>Pincode</Label>
                <Input value={profile.pincode} onChange={(e) => update("pincode", e.target.value.replace(/\D/g, ""))} maxLength={6} />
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
                <Label>Specialization</Label>
                <Select value={profile.specialization} onValueChange={(v) => update("specialization", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="elderly_care">Elderly Care</SelectItem>
                    <SelectItem value="post_surgery">Post-Surgery Care</SelectItem>
                    <SelectItem value="chronic_illness">Chronic Illness</SelectItem>
                    <SelectItem value="palliative">Palliative Care</SelectItem>
                    <SelectItem value="mother_baby">Mother & Baby Care</SelectItem>
                    <SelectItem value="physiotherapy">Physiotherapy</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Years of Experience</Label>
                <Input type="number" min="0" max="50" value={profile.experience} onChange={(e) => update("experience", e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Professional Bio</Label>
              <Textarea value={profile.bio} onChange={(e) => update("bio", e.target.value)} maxLength={500} rows={4} className="resize-none" />
              <p className="text-xs text-muted-foreground text-right">{profile.bio.length}/500</p>
            </div>

            <div className="space-y-2">
              <Label>Preferred Service Areas</Label>
              <Input value={profile.preferredAreas} onChange={(e) => update("preferredAreas", e.target.value)} placeholder="Comma-separated areas" maxLength={200} />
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
                <Switch checked={profile.availableForNight} onCheckedChange={(v) => update("availableForNight", v)} />
              </div>
              <div className="flex items-center justify-between pl-6">
                <div>
                  <p className="text-sm font-medium text-foreground">Available on Weekends</p>
                  <p className="text-xs text-muted-foreground">Accept Saturday and Sunday shifts</p>
                </div>
                <Switch checked={profile.availableForWeekend} onCheckedChange={(v) => update("availableForWeekend", v)} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sticky save on mobile */}
        {dirty && (
          <div className="fixed bottom-0 left-0 right-0 sm:hidden bg-card border-t border-border p-4 z-40">
            <Button className="w-full" onClick={handleSave}>
              <Save className="h-4 w-4 mr-1" /> Save Changes
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
