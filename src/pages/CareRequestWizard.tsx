import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Stethoscope, Calendar, User, MapPin, ClipboardCheck, Star, Search, SlidersHorizontal } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "@/hooks/use-toast";
import UserHeader from "@/components/UserHeader";

const STEPS = [
  { id: 0, label: "Service", icon: Stethoscope },
  { id: 1, label: "Schedule", icon: Calendar },
  { id: 2, label: "Patient", icon: User },
  { id: 3, label: "Location", icon: MapPin },
  { id: 4, label: "Review", icon: ClipboardCheck },
  { id: 5, label: "Match", icon: Star },
];

interface MatchedProvider {
  id: string;
  name: string;
  agency: string;
  specialization: string;
  rating: number;
  reviews: number;
  hourlyRate: number;
  distance: string;
  available: boolean;
  qualification: string;
}

const mockProviders: MatchedProvider[] = [
  { id: "NR001", name: "Sunita Rane", agency: "Sahyadri Nursing Bureau", specialization: "Post-Surgery Care", rating: 4.8, reviews: 42, hourlyRate: 350, distance: "2.3 km", available: true, qualification: "GNM Nursing" },
  { id: "NR002", name: "Asha Patil", agency: "MedConnect Services", specialization: "Elderly Care", rating: 4.5, reviews: 28, hourlyRate: 300, distance: "3.1 km", available: true, qualification: "ANM Nursing" },
  { id: "NR003", name: "Kavita Deshpande", agency: "Pune HomeCare Solutions", specialization: "Chronic Illness", rating: 4.9, reviews: 56, hourlyRate: 400, distance: "4.5 km", available: true, qualification: "BSc Nursing" },
  { id: "NR004", name: "Meena Shinde", agency: "CareFirst Nursing Services", specialization: "Palliative Care", rating: 4.3, reviews: 18, hourlyRate: 280, distance: "5.2 km", available: false, qualification: "GNM Nursing" },
  { id: "NR005", name: "Rekha Joshi", agency: "Sahyadri Nursing Bureau", specialization: "Mother & Baby Care", rating: 4.7, reviews: 35, hourlyRate: 320, distance: "1.8 km", available: true, qualification: "BSc Nursing" },
];

const SERVICE_TYPES = [
  { value: "elderly_care", label: "Elderly Care", desc: "Daily assistance, mobility support, companionship" },
  { value: "post_surgery", label: "Post-Surgery Care", desc: "Wound care, medication, rehabilitation support" },
  { value: "chronic_illness", label: "Chronic Illness", desc: "Diabetes, cardiac, respiratory management" },
  { value: "palliative", label: "Palliative Care", desc: "Comfort-focused care for serious illness" },
  { value: "mother_baby", label: "Mother & Baby Care", desc: "Postnatal care, newborn assistance" },
];

interface WizardData {
  serviceType: string;
  specialRequirements: string;
  shiftType: string;
  startDate: Date | undefined;
  endDate: Date | undefined;
  preferredTime: string;
  patientName: string;
  patientAge: string;
  patientGender: string;
  medicalConditions: string;
  emergencyContact: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  pincode: string;
  landmark: string;
}

const initialData: WizardData = {
  serviceType: "",
  specialRequirements: "",
  shiftType: "",
  startDate: undefined,
  endDate: undefined,
  preferredTime: "",
  patientName: "",
  patientAge: "",
  patientGender: "",
  medicalConditions: "",
  emergencyContact: "",
  addressLine1: "",
  addressLine2: "",
  city: "Pune",
  pincode: "",
  landmark: "",
};

export default function CareRequestWizard() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<WizardData>(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (field: keyof WizardData, value: any) => {
    setData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validateStep = (): boolean => {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (!data.serviceType) e.serviceType = "Select a service type";
    }
    if (step === 1) {
      if (!data.shiftType) e.shiftType = "Select a shift type";
      if (!data.startDate) e.startDate = "Select a start date";
    }
    if (step === 2) {
      if (!data.patientName.trim()) e.patientName = "Patient name is required";
      if (!data.patientAge.trim()) e.patientAge = "Age is required";
      if (!data.patientGender) e.patientGender = "Select gender";
      if (!data.emergencyContact.trim()) e.emergencyContact = "Emergency contact is required";
      else if (!/^\d{10}$/.test(data.emergencyContact.replace(/\s/g, "")))
        e.emergencyContact = "Enter a valid 10-digit number";
    }
    if (step === 3) {
      if (!data.addressLine1.trim()) e.addressLine1 = "Address is required";
      if (!data.pincode.trim()) e.pincode = "Pincode is required";
      else if (!/^\d{6}$/.test(data.pincode)) e.pincode = "Enter a valid 6-digit pincode";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (validateStep()) setStep((s) => Math.min(s + 1, 5));
  };
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const [sortBy, setSortBy] = useState<"rating" | "price" | "distance">("rating");
  const [selectedProvider, setSelectedProvider] = useState<string>("");

  const sortedProviders = [...mockProviders].filter((p) => p.available).sort((a, b) => {
    if (sortBy === "rating") return b.rating - a.rating;
    if (sortBy === "price") return a.hourlyRate - b.hourlyRate;
    return parseFloat(a.distance) - parseFloat(b.distance);
  });

  const submit = () => {
    if (step === 4) {
      // Move to matchmaking step
      next();
      return;
    }
    if (!selectedProvider) {
      toast({ title: "Please select a provider", variant: "destructive" });
      return;
    }
    const provider = mockProviders.find((p) => p.id === selectedProvider);
    toast({ title: "Booking Confirmed!", description: `${provider?.name} from ${provider?.agency} has been booked.` });
    navigate("/family");
  };

  const FieldError = ({ field }: { field: string }) =>
    errors[field] ? <p className="text-sm text-destructive mt-1">{errors[field]}</p> : null;

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />

      <div className="max-w-3xl mx-auto p-4 md:p-8">
        {/* Back link */}
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/family")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <h1 className="text-2xl font-heading font-bold text-foreground mb-6">New Care Request</h1>

        {/* Stepper */}
        <div className="flex items-center justify-between mb-8">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center flex-1 last:flex-none">
              <button
                onClick={() => i < step && setStep(i)}
                className={cn(
                  "flex flex-col items-center gap-1.5 group",
                  i <= step ? "cursor-pointer" : "cursor-default"
                )}
              >
                <div
                  className={cn(
                    "h-10 w-10 rounded-full flex items-center justify-center text-sm font-medium transition-all",
                    i < step && "gradient-primary text-primary-foreground",
                    i === step && "bg-primary text-primary-foreground ring-4 ring-primary/20",
                    i > step && "bg-muted text-muted-foreground"
                  )}
                >
                  {i < step ? <Check className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
                </div>
                <span className={cn(
                  "text-xs font-medium hidden sm:block",
                  i <= step ? "text-foreground" : "text-muted-foreground"
                )}>
                  {s.label}
                </span>
              </button>
              {i < STEPS.length - 1 && (
                <div className={cn(
                  "flex-1 h-0.5 mx-2 rounded",
                  i < step ? "bg-primary" : "bg-border"
                )} />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <Card className="shadow-elevated border-border/50">
          <CardContent className="p-6 md:p-8">
            {/* Step 0: Service */}
            {step === 0 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-heading font-semibold text-foreground">Select Service Type</h2>
                  <p className="text-sm text-muted-foreground mt-1">Choose the type of care you need</p>
                </div>
                <RadioGroup value={data.serviceType} onValueChange={(v) => update("serviceType", v)} className="space-y-3">
                  {SERVICE_TYPES.map((st) => (
                    <label
                      key={st.value}
                      className={cn(
                        "flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-all",
                        data.serviceType === st.value
                          ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      <RadioGroupItem value={st.value} className="mt-0.5" />
                      <div>
                        <span className="font-medium text-foreground">{st.label}</span>
                        <p className="text-sm text-muted-foreground">{st.desc}</p>
                      </div>
                    </label>
                  ))}
                </RadioGroup>
                <FieldError field="serviceType" />

                <div className="space-y-2">
                  <Label className="text-foreground">Special Requirements (optional)</Label>
                  <Textarea
                    placeholder="Any specific needs, medical equipment, language preference…"
                    value={data.specialRequirements}
                    onChange={(e) => update("specialRequirements", e.target.value)}
                    className="resize-none"
                    maxLength={500}
                  />
                </div>
              </div>
            )}

            {/* Step 1: Schedule */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-heading font-semibold text-foreground">Set Schedule</h2>
                  <p className="text-sm text-muted-foreground mt-1">Choose your preferred shift and dates</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-foreground">Shift Type</Label>
                  <Select value={data.shiftType} onValueChange={(v) => update("shiftType", v)}>
                    <SelectTrigger><SelectValue placeholder="Select shift" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="morning">Morning (7 AM – 2 PM)</SelectItem>
                      <SelectItem value="afternoon">Afternoon (2 PM – 10 PM)</SelectItem>
                      <SelectItem value="night">Night (10 PM – 7 AM)</SelectItem>
                      <SelectItem value="full_day">Full Day (12 hours)</SelectItem>
                      <SelectItem value="live_in">Live-in (24 hours)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FieldError field="shiftType" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-foreground">Start Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !data.startDate && "text-muted-foreground")}>
                          <Calendar className="h-4 w-4 mr-2" />
                          {data.startDate ? format(data.startDate, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={data.startDate}
                          onSelect={(d) => update("startDate", d)}
                          disabled={(d) => d < new Date()}
                          initialFocus
                          className="p-3 pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                    <FieldError field="startDate" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-foreground">End Date (optional)</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !data.endDate && "text-muted-foreground")}>
                          <Calendar className="h-4 w-4 mr-2" />
                          {data.endDate ? format(data.endDate, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={data.endDate}
                          onSelect={(d) => update("endDate", d)}
                          disabled={(d) => d < (data.startDate || new Date())}
                          initialFocus
                          className="p-3 pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-foreground">Preferred Time Notes (optional)</Label>
                  <Input
                    placeholder="e.g. Flexible on weekends, must start by 8 AM"
                    value={data.preferredTime}
                    onChange={(e) => update("preferredTime", e.target.value)}
                    maxLength={200}
                  />
                </div>
              </div>
            )}

            {/* Step 2: Patient */}
            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-heading font-semibold text-foreground">Patient Details</h2>
                  <p className="text-sm text-muted-foreground mt-1">Tell us about the person who needs care</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-foreground">Full Name *</Label>
                    <Input value={data.patientName} onChange={(e) => update("patientName", e.target.value)} placeholder="Patient's full name" maxLength={100} />
                    <FieldError field="patientName" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-foreground">Age *</Label>
                    <Input value={data.patientAge} onChange={(e) => update("patientAge", e.target.value.replace(/\D/g, ""))} placeholder="e.g. 72" maxLength={3} />
                    <FieldError field="patientAge" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-foreground">Gender *</Label>
                  <Select value={data.patientGender} onValueChange={(v) => update("patientGender", v)}>
                    <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FieldError field="patientGender" />
                </div>

                <div className="space-y-2">
                  <Label className="text-foreground">Medical Conditions (optional)</Label>
                  <Textarea
                    placeholder="Diabetes, hypertension, post-hip replacement…"
                    value={data.medicalConditions}
                    onChange={(e) => update("medicalConditions", e.target.value)}
                    className="resize-none"
                    maxLength={500}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-foreground">Emergency Contact Number *</Label>
                  <Input value={data.emergencyContact} onChange={(e) => update("emergencyContact", e.target.value.replace(/[^\d\s]/g, ""))} placeholder="10-digit mobile number" maxLength={10} />
                  <FieldError field="emergencyContact" />
                </div>
              </div>
            )}

            {/* Step 3: Location */}
            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-heading font-semibold text-foreground">Service Location</h2>
                  <p className="text-sm text-muted-foreground mt-1">Where should the caregiver report?</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-foreground">Address Line 1 *</Label>
                  <Input value={data.addressLine1} onChange={(e) => update("addressLine1", e.target.value)} placeholder="Flat / House No., Building Name" maxLength={200} />
                  <FieldError field="addressLine1" />
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Address Line 2 (optional)</Label>
                  <Input value={data.addressLine2} onChange={(e) => update("addressLine2", e.target.value)} placeholder="Street, Colony" maxLength={200} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-foreground">City</Label>
                    <Input value={data.city} onChange={(e) => update("city", e.target.value)} maxLength={50} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-foreground">Pincode *</Label>
                    <Input value={data.pincode} onChange={(e) => update("pincode", e.target.value.replace(/\D/g, ""))} placeholder="6-digit pincode" maxLength={6} />
                    <FieldError field="pincode" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Landmark (optional)</Label>
                  <Input value={data.landmark} onChange={(e) => update("landmark", e.target.value)} placeholder="Near hospital, school, etc." maxLength={100} />
                </div>
              </div>
            )}

            {/* Step 4: Review */}
            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-heading font-semibold text-foreground">Review & Submit</h2>
                  <p className="text-sm text-muted-foreground mt-1">Please verify all details before submitting</p>
                </div>

                {[
                  {
                    title: "Service",
                    items: [
                      ["Type", SERVICE_TYPES.find((s) => s.value === data.serviceType)?.label || "—"],
                      ["Special Requirements", data.specialRequirements || "None"],
                    ],
                  },
                  {
                    title: "Schedule",
                    items: [
                      ["Shift", data.shiftType.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "—"],
                      ["Start Date", data.startDate ? format(data.startDate, "PPP") : "—"],
                      ["End Date", data.endDate ? format(data.endDate, "PPP") : "Open-ended"],
                      ["Time Notes", data.preferredTime || "None"],
                    ],
                  },
                  {
                    title: "Patient",
                    items: [
                      ["Name", data.patientName || "—"],
                      ["Age / Gender", `${data.patientAge || "—"} / ${data.patientGender || "—"}`],
                      ["Medical Conditions", data.medicalConditions || "None"],
                      ["Emergency Contact", data.emergencyContact || "—"],
                    ],
                  },
                  {
                    title: "Location",
                    items: [
                      ["Address", [data.addressLine1, data.addressLine2].filter(Boolean).join(", ") || "—"],
                      ["City / Pincode", `${data.city}, ${data.pincode}`],
                      ["Landmark", data.landmark || "—"],
                    ],
                  },
                ].map((section) => (
                  <div key={section.title} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-heading font-semibold text-foreground">{section.title}</h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-primary text-xs h-7"
                        onClick={() => setStep(STEPS.findIndex((s) => s.label === section.title))}
                      >
                        Edit
                      </Button>
                    </div>
                    <div className="bg-accent/40 rounded-lg p-4 space-y-2">
                      {section.items.map(([label, value]) => (
                        <div key={label} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{label}</span>
                          <span className="text-foreground font-medium text-right max-w-[60%]">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Step 5: Matchmaking Results */}
            {step === 5 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-heading font-semibold text-foreground">Matched Providers</h2>
                  <p className="text-sm text-muted-foreground mt-1">Select a caregiver to confirm your booking</p>
                </div>

                {/* Sort Controls */}
                <div className="flex items-center gap-3">
                  <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Sort by:</span>
                  {(["rating", "price", "distance"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSortBy(s)}
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-medium transition-colors",
                        sortBy === s ? "bg-primary text-primary-foreground" : "bg-accent text-muted-foreground hover:bg-accent/80"
                      )}
                    >
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>

                {/* Provider Cards */}
                <div className="space-y-3">
                  {sortedProviders.map((provider) => (
                    <div
                      key={provider.id}
                      onClick={() => setSelectedProvider(provider.id)}
                      className={cn(
                        "p-4 rounded-lg border cursor-pointer transition-all",
                        selectedProvider === provider.id
                          ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center shrink-0">
                            <User className="h-5 w-5 text-primary-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground">{provider.name}</p>
                            <p className="text-xs text-muted-foreground">{provider.agency} · {provider.qualification}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{provider.specialization} · {provider.distance}</p>
                            <div className="flex items-center gap-1 mt-1">
                              <Star className="h-3.5 w-3.5 text-warning fill-warning" />
                              <span className="text-xs font-medium">{provider.rating}</span>
                              <span className="text-xs text-muted-foreground">({provider.reviews} reviews)</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-foreground">₹{provider.hourlyRate}</p>
                          <p className="text-xs text-muted-foreground">/hour</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
              <Button variant="outline" onClick={prev} disabled={step === 0}>
                <ArrowLeft className="h-4 w-4 mr-1" /> Back
              </Button>
              {step < 4 ? (
                <Button onClick={next} className="gradient-primary border-0 text-primary-foreground">
                  Next <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              ) : step === 4 ? (
                <Button onClick={submit} className="gradient-primary border-0 text-primary-foreground">
                  <Search className="h-4 w-4 mr-1" /> Find Matches
                </Button>
              ) : (
                <Button onClick={submit} disabled={!selectedProvider} className="gradient-primary border-0 text-primary-foreground">
                  <Check className="h-4 w-4 mr-1" /> Confirm Booking & Pay
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
