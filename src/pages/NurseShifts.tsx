import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Clock, CheckCircle2, XCircle, MapPin,
  CalendarDays, IndianRupee, User, AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import UserHeader from "@/components/UserHeader";

interface Shift {
  id: string;
  patient: string;
  patientAge: number;
  condition: string;
  location: string;
  date: string;
  time: string;
  type: string;
  payout: string;
  status: "offer" | "accepted" | "declined" | "completed" | "in_progress";
  agency: string;
}

const statusConfig: Record<string, { label: string; className: string; icon: typeof Clock }> = {
  offer: { label: "New Offer", className: "bg-warning/10 text-warning border-warning/20", icon: AlertCircle },
  accepted: { label: "Accepted", className: "bg-success/10 text-success border-success/20", icon: CheckCircle2 },
  declined: { label: "Declined", className: "bg-destructive/10 text-destructive border-destructive/20", icon: XCircle },
  completed: { label: "Completed", className: "bg-muted text-muted-foreground border-border", icon: CheckCircle2 },
  in_progress: { label: "In Progress", className: "bg-primary/10 text-primary border-primary/20", icon: Clock },
};

const initialShifts: Shift[] = [
  { id: "SH001", patient: "Sunita Rane", patientAge: 65, condition: "Post-Hip Replacement", location: "Karve Nagar, Pune", date: "9 Mar 2026", time: "7:00 AM – 2:00 PM", type: "Morning", payout: "₹1,400", status: "accepted", agency: "CareFirst Nursing" },
  { id: "SH002", patient: "Jayant Kulkarni", patientAge: 78, condition: "Diabetes + Cardiac", location: "Deccan, Pune", date: "10 Mar 2026", time: "10:00 PM – 7:00 AM", type: "Night", payout: "₹1,800", status: "accepted", agency: "CareFirst Nursing" },
  { id: "SH003", patient: "Meena Joshi", patientAge: 70, condition: "Post-Surgical Wound Care", location: "Kothrud, Pune", date: "11 Mar 2026", time: "7:00 AM – 7:00 PM", type: "Full Day", payout: "₹2,800", status: "offer", agency: "CareFirst Nursing" },
  { id: "SH004", patient: "Ashok Phadke", patientAge: 82, condition: "Palliative Care", location: "Koregaon Park, Pune", date: "12 Mar 2026", time: "2:00 PM – 10:00 PM", type: "Afternoon", payout: "₹1,400", status: "offer", agency: "Sahyadri Nursing" },
  { id: "SH005", patient: "Ramesh Rane", patientAge: 72, condition: "Elderly Care", location: "Kothrud, Pune", date: "5 Mar 2026", time: "7:00 AM – 2:00 PM", type: "Morning", payout: "₹1,400", status: "completed", agency: "CareFirst Nursing" },
  { id: "SH006", patient: "Geeta Deshpande", patientAge: 68, condition: "Chronic COPD", location: "Baner, Pune", date: "6 Mar 2026", time: "10:00 PM – 7:00 AM", type: "Night", payout: "₹1,800", status: "completed", agency: "MedConnect" },
];

type FilterTab = "all" | "offers" | "upcoming" | "completed";

export default function NurseShifts() {
  const navigate = useNavigate();
  const [shifts, setShifts] = useState<Shift[]>(initialShifts);
  const [filter, setFilter] = useState<FilterTab>("all");

  const handleAction = (id: string, action: "accepted" | "declined") => {
    setShifts((prev) => prev.map((s) => (s.id === id ? { ...s, status: action } : s)));
    toast.success(action === "accepted" ? "Shift accepted!" : "Shift declined");
  };

  const filtered = shifts.filter((s) => {
    if (filter === "all") return true;
    if (filter === "offers") return s.status === "offer";
    if (filter === "upcoming") return s.status === "accepted" || s.status === "in_progress";
    if (filter === "completed") return s.status === "completed";
    return true;
  });

  const offerCount = shifts.filter((s) => s.status === "offer").length;

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-4xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate("/nurse")}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="mb-6">
          <h1 className="text-2xl font-heading font-bold text-foreground">My Shifts</h1>
          <p className="text-sm text-muted-foreground">View shift offers and manage your schedule</p>
        </div>

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {([
            { key: "all" as FilterTab, label: "All", count: shifts.length },
            { key: "offers" as FilterTab, label: "Offers", count: offerCount },
            { key: "upcoming" as FilterTab, label: "Upcoming", count: shifts.filter((s) => s.status === "accepted" || s.status === "in_progress").length },
            { key: "completed" as FilterTab, label: "Completed", count: shifts.filter((s) => s.status === "completed").length },
          ]).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                filter === tab.key
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:border-primary/40"
              )}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Shift cards */}
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <CalendarDays className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground">No shifts found for this filter.</p>
            </div>
          ) : (
            filtered.map((shift) => {
              const sc = statusConfig[shift.status];
              return (
                <Card key={shift.id} className={cn(
                  "shadow-card border-border/50",
                  shift.status === "offer" && "ring-1 ring-warning/30"
                )}>
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-heading font-semibold text-foreground">{shift.patient}</span>
                          <Badge variant="outline" className={sc.className}>
                            <sc.icon className="h-3 w-3 mr-1" />{sc.label}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">{shift.type}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{shift.condition} · Age {shift.patientAge}</p>
                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><CalendarDays className="h-3 w-3" />{shift.date}</span>
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{shift.time}</span>
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{shift.location}</span>
                          <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3" />{shift.payout}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">Agency: {shift.agency}</p>
                      </div>

                      {shift.status === "offer" && (
                        <div className="flex gap-2 shrink-0">
                          <Button variant="outline" size="sm" onClick={() => handleAction(shift.id, "declined")}>
                            <XCircle className="h-4 w-4 mr-1" /> Decline
                          </Button>
                          <Button size="sm" className="gradient-success border-0 text-success-foreground" onClick={() => handleAction(shift.id, "accepted")}>
                            <CheckCircle2 className="h-4 w-4 mr-1" /> Accept
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
