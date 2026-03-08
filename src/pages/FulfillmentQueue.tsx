import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, MapPin, IndianRupee, Clock, User, AlertTriangle,
  CheckCircle2, XCircle, Filter, Search, FileText, ChevronDown,
  Stethoscope, CalendarDays, Star, Phone
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import {
  Collapsible, CollapsibleContent, CollapsibleTrigger
} from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import UserHeader from "@/components/UserHeader";
import { mockCaregivers, type Caregiver } from "@/pages/StaffRoster";

// Extended care request data for the fulfillment queue
interface CareRequest {
  id: string;
  patient: string;
  familyContact: string;
  category: string;
  subcategory: string;
  location: string;
  pincode: string;
  urgency: "high" | "medium" | "low";
  shiftType: string;
  startDate: string;
  duration: string;
  dailyRate: number;
  commission: number;
  netPayout: number;
  postedAt: string;
  patientAge: number;
  patientGender: string;
  needsSummary: string;
  geminiTags: string[];
  specialRequirements: string[];
  status: "new" | "accepted" | "declined";
}

const mockCareRequests: CareRequest[] = [
  {
    id: "CR012", patient: "Suresh Rane", familyContact: "+91 98765 00001",
    category: "Post-Surgical Care", subcategory: "Knee Replacement Recovery",
    location: "Kothrud, Pune", pincode: "411038",
    urgency: "high", shiftType: "24-hour live-in", startDate: "2026-03-10",
    duration: "14 days", dailyRate: 3200, commission: 400, netPayout: 2800,
    postedAt: "2026-03-08T06:30:00",
    patientAge: 68, patientGender: "Male",
    needsSummary: "Post knee replacement surgery patient requiring wound care, physiotherapy assistance, mobility support, and medication management. Patient lives alone — emotional support noted as important.",
    geminiTags: ["post-surgical", "wound-care", "physiotherapy", "elderly", "emotional-support", "mobility-aid"],
    specialRequirements: ["Wound dressing experience", "Physiotherapy assistance", "Marathi-speaking preferred"],
    status: "new",
  },
  {
    id: "CR015", patient: "Meena Joshi", familyContact: "+91 87654 00002",
    category: "Elderly Care", subcategory: "Geriatric Daily Assistance",
    location: "Karve Nagar, Pune", pincode: "411052",
    urgency: "medium", shiftType: "12-hour day shift", startDate: "2026-03-12",
    duration: "30 days (recurring)", dailyRate: 2400, commission: 200, netPayout: 2200,
    postedAt: "2026-03-08T03:00:00",
    patientAge: 82, patientGender: "Female",
    needsSummary: "Elderly female patient with mild dementia requiring daily living assistance, medication reminders, meal preparation oversight, and companionship. Family available in evenings.",
    geminiTags: ["geriatric", "dementia-mild", "ADL-support", "medication-mgmt", "companionship"],
    specialRequirements: ["Dementia care experience", "Patience with repetitive behavior"],
    status: "new",
  },
  {
    id: "CR018", patient: "Ashok Phadke", familyContact: "+91 76543 00003",
    category: "Physiotherapy", subcategory: "Stroke Rehabilitation",
    location: "Deccan, Pune", pincode: "411004",
    urgency: "medium", shiftType: "4-hour sessions (2x daily)", startDate: "2026-03-15",
    duration: "21 days", dailyRate: 2000, commission: 200, netPayout: 1800,
    postedAt: "2026-03-07T06:30:00",
    patientAge: 55, patientGender: "Male",
    needsSummary: "Stroke recovery patient with left-side hemiparesis. Requires supervised mobility exercises, speech therapy coordination, and vital monitoring. Family very engaged.",
    geminiTags: ["stroke-rehab", "hemiparesis", "mobility-exercises", "vital-monitoring", "speech-therapy"],
    specialRequirements: ["Stroke rehabilitation experience", "BPT or physiotherapy certification"],
    status: "new",
  },
  {
    id: "CR021", patient: "Kavita Deshmukh", familyContact: "+91 65432 00004",
    category: "Palliative Care", subcategory: "End-of-Life Comfort Care",
    location: "Baner, Pune", pincode: "411045",
    urgency: "high", shiftType: "24-hour live-in", startDate: "2026-03-09",
    duration: "Ongoing", dailyRate: 3500, commission: 500, netPayout: 3000,
    postedAt: "2026-03-08T08:00:00",
    patientAge: 74, patientGender: "Female",
    needsSummary: "Terminal cancer patient requiring comfort care, pain management support, emotional support for patient and family. Doctor visits twice weekly — need nurse to coordinate.",
    geminiTags: ["palliative", "cancer", "pain-mgmt", "emotional-support", "doctor-coordination"],
    specialRequirements: ["Palliative care certification", "Pain management experience", "Empathetic communication skills"],
    status: "new",
  },
  {
    id: "CR024", patient: "Raj Kulkarni", familyContact: "+91 54321 00005",
    category: "Mother & Baby Care", subcategory: "Postnatal Care",
    location: "Kothrud, Pune", pincode: "411038",
    urgency: "low", shiftType: "12-hour night shift", startDate: "2026-03-20",
    duration: "30 days", dailyRate: 2200, commission: 200, netPayout: 2000,
    postedAt: "2026-03-06T12:00:00",
    patientAge: 28, patientGender: "Female",
    needsSummary: "First-time mother needing postnatal support — breastfeeding guidance, newborn care, recovery monitoring. Father works night shifts — need overnight coverage.",
    geminiTags: ["postnatal", "breastfeeding-support", "newborn-care", "night-shift", "first-time-mother"],
    specialRequirements: ["Neonatal care experience", "Breastfeeding counseling"],
    status: "new",
  },
];

const urgencyConfig = {
  high: { label: "High", className: "bg-destructive/10 text-destructive border-destructive/20", icon: AlertTriangle },
  medium: { label: "Medium", className: "bg-warning/10 text-warning border-warning/20", icon: Clock },
  low: { label: "Low", className: "bg-success/10 text-success border-success/20", icon: CheckCircle2 },
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function FulfillmentQueue() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState(mockCareRequests);
  const [search, setSearch] = useState("");
  const [urgencyFilter, setUrgencyFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Assignment dialog state
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<CareRequest | null>(null);
  const [selectedCaregiver, setSelectedCaregiver] = useState<string>("");

  // Decline dialog
  const [declineDialogOpen, setDeclineDialogOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState("");

  const availableCaregivers = mockCaregivers.filter(cg => cg.status === "available");

  const filtered = requests.filter(req => {
    if (req.status !== "new") return false;
    const matchSearch = req.patient.toLowerCase().includes(search.toLowerCase()) ||
      req.category.toLowerCase().includes(search.toLowerCase()) ||
      req.location.toLowerCase().includes(search.toLowerCase());
    const matchUrgency = urgencyFilter === "all" || req.urgency === urgencyFilter;
    const matchCategory = categoryFilter === "all" || req.category === categoryFilter;
    return matchSearch && matchUrgency && matchCategory;
  });

  const categories = [...new Set(mockCareRequests.map(r => r.category))];

  const handleAcceptClick = (req: CareRequest) => {
    setSelectedRequest(req);
    setSelectedCaregiver("");
    setAssignDialogOpen(true);
  };

  const handleDeclineClick = (req: CareRequest) => {
    setSelectedRequest(req);
    setDeclineReason("");
    setDeclineDialogOpen(true);
  };

  const handleConfirmAccept = () => {
    if (!selectedCaregiver) {
      toast.error("Please select a caregiver to assign.");
      return;
    }
    const caregiver = mockCaregivers.find(cg => cg.id === selectedCaregiver);
    setRequests(prev => prev.map(r => r.id === selectedRequest?.id ? { ...r, status: "accepted" as const } : r));
    setAssignDialogOpen(false);
    toast.success(`Accepted! ${caregiver?.name} assigned to ${selectedRequest?.patient}'s care request.`, {
      description: `Booking created • Confirmation sent to family`,
    });
  };

  const handleConfirmDecline = () => {
    setRequests(prev => prev.map(r => r.id === selectedRequest?.id ? { ...r, status: "declined" as const } : r));
    setDeclineDialogOpen(false);
    toast.info(`Request ${selectedRequest?.id} declined.`);
  };

  const pendingCount = requests.filter(r => r.status === "new").length;
  const totalRevenuePotential = requests.filter(r => r.status === "new").reduce((sum, r) => sum + r.netPayout, 0);

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-6xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/agency")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">Fulfillment Queue</h1>
            <p className="text-sm text-muted-foreground">Incoming care requests matching your service area</p>
          </div>
          <div className="flex gap-3">
            <Card className="shadow-card border-border/50 px-4 py-2">
              <div className="text-center">
                <p className="text-xl font-heading font-bold text-primary">{pendingCount}</p>
                <p className="text-[11px] text-muted-foreground">Pending</p>
              </div>
            </Card>
            <Card className="shadow-card border-border/50 px-4 py-2">
              <div className="text-center">
                <p className="text-xl font-heading font-bold text-success">₹{totalRevenuePotential.toLocaleString("en-IN")}</p>
                <p className="text-[11px] text-muted-foreground">Potential/day</p>
              </div>
            </Card>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search patient, category, or location…" className="pl-9" value={search} onChange={e => setSearch(e.target.value)} maxLength={100} />
          </div>
          <Select value={urgencyFilter} onValueChange={setUrgencyFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Urgency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Urgency</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Stethoscope className="h-4 w-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Request Cards */}
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <Card className="shadow-card border-border/50">
              <CardContent className="py-12 text-center">
                <CheckCircle2 className="h-10 w-10 text-success mx-auto mb-3" />
                <p className="font-heading font-semibold text-foreground">All caught up!</p>
                <p className="text-sm text-muted-foreground mt-1">No pending requests match your filters.</p>
              </CardContent>
            </Card>
          ) : (
            filtered.map(req => {
              const uc = urgencyConfig[req.urgency];
              const UrgencyIcon = uc.icon;
              const isExpanded = expandedId === req.id;

              return (
                <Collapsible key={req.id} open={isExpanded} onOpenChange={() => setExpandedId(isExpanded ? null : req.id)}>
                  <Card className={cn("shadow-card border-border/50 transition-all", isExpanded && "ring-1 ring-primary/30")}>
                    <CardContent className="p-0">
                      {/* Header row */}
                      <div className="flex items-start justify-between p-4 md:p-5">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-heading font-semibold text-foreground">{req.category}</span>
                            <Badge variant="outline" className="text-[11px]">{req.subcategory}</Badge>
                            <Badge variant="outline" className={cn("text-[11px]", uc.className)}>
                              <UrgencyIcon className="h-3 w-3 mr-1" />{uc.label}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{req.location}</span>
                            <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{req.shiftType}</span>
                            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{timeAgo(req.postedAt)}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2 ml-4 shrink-0">
                          <div className="text-right">
                            <p className="text-lg font-heading font-bold text-success">₹{req.netPayout.toLocaleString("en-IN")}<span className="text-xs font-normal text-muted-foreground">/day</span></p>
                            <p className="text-[11px] text-muted-foreground">Gross ₹{req.dailyRate.toLocaleString("en-IN")} · Commission ₹{req.commission}</p>
                          </div>
                        </div>
                      </div>

                      {/* Expandable detail section */}
                      <CollapsibleTrigger asChild>
                        <button className="w-full flex items-center justify-center gap-1 py-2 text-xs text-primary hover:bg-accent/30 transition-colors border-t border-border/50">
                          <FileText className="h-3.5 w-3.5" />
                          {isExpanded ? "Hide Details" : "View Patient Needs & Details"}
                          <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", isExpanded && "rotate-180")} />
                        </button>
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <div className="px-4 md:px-5 pb-4 space-y-4 border-t border-border/50 pt-4">
                          {/* Patient info */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1">Patient</p>
                              <p className="text-sm font-medium text-foreground">{req.patient}</p>
                              <p className="text-xs text-muted-foreground">{req.patientAge} yrs, {req.patientGender} · {req.pincode}</p>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1">Schedule</p>
                              <p className="text-sm text-foreground">Start: {new Date(req.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                              <p className="text-xs text-muted-foreground">Duration: {req.duration}</p>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1">Family Contact</p>
                              <p className="text-sm text-foreground flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{req.familyContact}</p>
                            </div>
                          </div>

                          <Separator />

                          {/* AI Needs Summary */}
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                              <Stethoscope className="h-3.5 w-3.5" /> AI Needs Summary
                            </p>
                            <p className="text-sm text-foreground leading-relaxed bg-accent/20 rounded-lg p-3 border border-border/50">
                              {req.needsSummary}
                            </p>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {req.geminiTags.map(tag => (
                                <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0">{tag}</Badge>
                              ))}
                            </div>
                          </div>

                          {/* Special Requirements */}
                          {req.specialRequirements.length > 0 && (
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1.5">Special Requirements</p>
                              <ul className="space-y-1">
                                {req.specialRequirements.map((sr, i) => (
                                  <li key={i} className="text-sm text-foreground flex items-start gap-2">
                                    <AlertTriangle className="h-3.5 w-3.5 text-warning mt-0.5 shrink-0" />
                                    {sr}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <Separator />

                          {/* Actions */}
                          <div className="flex justify-end gap-3">
                            <Button variant="outline" onClick={() => handleDeclineClick(req)}>
                              <XCircle className="h-4 w-4 mr-1" /> Decline
                            </Button>
                            <Button className="gradient-success border-0 text-success-foreground" onClick={() => handleAcceptClick(req)}>
                              <CheckCircle2 className="h-4 w-4 mr-1" /> Accept & Assign
                            </Button>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </CardContent>
                  </Card>
                </Collapsible>
              );
            })
          )}
        </div>
      </div>

      {/* Accept & Assign Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading">Assign Caregiver</DialogTitle>
            <DialogDescription>
              Select a caregiver from your available roster for <strong>{selectedRequest?.patient}</strong>'s {selectedRequest?.category} request.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 my-2">
            {/* Request summary */}
            <div className="rounded-lg bg-accent/30 border border-border/50 p-3 text-sm space-y-1">
              <p className="font-medium text-foreground">{selectedRequest?.subcategory}</p>
              <p className="text-muted-foreground">{selectedRequest?.shiftType} · Starting {selectedRequest?.startDate ? new Date(selectedRequest.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""}</p>
              <p className="text-success font-medium">Net Payout: ₹{selectedRequest?.netPayout.toLocaleString("en-IN")}/day</p>
            </div>

            {/* Caregiver selection */}
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">Available Caregivers ({availableCaregivers.length})</p>
              {availableCaregivers.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No caregivers currently available. Update your roster first.</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {availableCaregivers.map(cg => (
                    <button
                      key={cg.id}
                      onClick={() => setSelectedCaregiver(cg.id)}
                      className={cn(
                        "w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all",
                        selectedCaregiver === cg.id
                          ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                          : "border-border/50 hover:bg-accent/30"
                      )}
                    >
                      <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-sm shrink-0">
                        {cg.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">{cg.name}</p>
                        <p className="text-xs text-muted-foreground">{cg.specialization} · {cg.experience}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Star className="h-3.5 w-3.5 text-warning fill-warning" />
                        <span className="text-sm font-medium text-foreground">{cg.rating}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>Cancel</Button>
            <Button className="gradient-primary border-0 text-primary-foreground" onClick={handleConfirmAccept} disabled={!selectedCaregiver}>
              Confirm Assignment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Decline Dialog */}
      <Dialog open={declineDialogOpen} onOpenChange={setDeclineDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Decline Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to decline <strong>{selectedRequest?.patient}</strong>'s {selectedRequest?.category} request?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 my-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Reason (optional)</label>
              <Input
                placeholder="e.g., No available staff with required specialization"
                value={declineReason}
                onChange={e => setDeclineReason(e.target.value)}
                maxLength={200}
                className="mt-1.5"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeclineDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleConfirmDecline}>
              <XCircle className="h-4 w-4 mr-1" /> Confirm Decline
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
