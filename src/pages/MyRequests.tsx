import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock, CheckCircle2, AlertCircle, Users, ArrowLeft, Plus, ClipboardList,
  ChevronDown, ChevronUp, MapPin, Calendar, Stethoscope, Phone
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import UserHeader from "@/components/UserHeader";

interface TimelineEvent {
  date: string;
  time: string;
  title: string;
  description: string;
  status: "completed" | "current" | "upcoming";
}

interface CareRequest {
  id: string;
  serviceType: string;
  shift: string;
  startDate: string;
  endDate: string | null;
  patientName: string;
  patientAge: number;
  location: string;
  status: "submitted" | "matching" | "confirmed" | "active" | "completed" | "cancelled";
  createdAt: string;
  caregiver: string | null;
  agency: string | null;
  timeline: TimelineEvent[];
}

const statusConfig: Record<string, { label: string; icon: typeof Clock; className: string }> = {
  submitted: { label: "Submitted", icon: Clock, className: "bg-info/10 text-info border-info/20" },
  matching: { label: "Matching", icon: Users, className: "bg-warning/10 text-warning border-warning/20" },
  confirmed: { label: "Confirmed", icon: CheckCircle2, className: "bg-success/10 text-success border-success/20" },
  active: { label: "Active", icon: CheckCircle2, className: "bg-primary/10 text-primary border-primary/20" },
  completed: { label: "Completed", icon: CheckCircle2, className: "bg-muted text-muted-foreground border-border" },
  cancelled: { label: "Cancelled", icon: AlertCircle, className: "bg-destructive/10 text-destructive border-destructive/20" },
};

const mockRequests: CareRequest[] = [
  {
    id: "CR001",
    serviceType: "Elderly Care",
    shift: "Morning (7 AM – 2 PM)",
    startDate: "15 Mar 2026",
    endDate: null,
    patientName: "Ramesh Rane",
    patientAge: 72,
    location: "Kothrud, Pune",
    status: "matching",
    createdAt: "8 Mar 2026, 10:15 AM",
    caregiver: null,
    agency: null,
    timeline: [
      { date: "8 Mar", time: "10:15 AM", title: "Request Submitted", description: "Care request created for Elderly Care service.", status: "completed" },
      { date: "8 Mar", time: "10:20 AM", title: "Under Review", description: "Our team is reviewing your requirements.", status: "completed" },
      { date: "8 Mar", time: "11:00 AM", title: "Matching Caregivers", description: "Finding the best caregiver match based on your needs.", status: "current" },
      { date: "—", time: "", title: "Caregiver Assigned", description: "A matched caregiver will be confirmed.", status: "upcoming" },
      { date: "15 Mar", time: "", title: "Service Begins", description: "First shift starts as scheduled.", status: "upcoming" },
    ],
  },
  {
    id: "CR002",
    serviceType: "Post-Surgery Care",
    shift: "Full Day (12 hours)",
    startDate: "10 Mar 2026",
    endDate: "24 Mar 2026",
    patientName: "Sunita Rane",
    patientAge: 65,
    location: "Karve Nagar, Pune",
    status: "confirmed",
    createdAt: "5 Mar 2026, 2:30 PM",
    caregiver: "Priya Nair",
    agency: "Sahyadri Nursing",
    timeline: [
      { date: "5 Mar", time: "2:30 PM", title: "Request Submitted", description: "Care request created for Post-Surgery Care.", status: "completed" },
      { date: "5 Mar", time: "3:00 PM", title: "Under Review", description: "Requirements reviewed by our team.", status: "completed" },
      { date: "6 Mar", time: "9:15 AM", title: "Caregiver Matched", description: "Priya Nair from Sahyadri Nursing matched.", status: "completed" },
      { date: "7 Mar", time: "11:00 AM", title: "Booking Confirmed", description: "Caregiver confirmed and scheduled.", status: "completed" },
      { date: "10 Mar", time: "7:00 AM", title: "Service Begins", description: "First shift starts as scheduled.", status: "current" },
    ],
  },
  {
    id: "CR003",
    serviceType: "Chronic Illness",
    shift: "Night (10 PM – 7 AM)",
    startDate: "1 Feb 2026",
    endDate: "28 Feb 2026",
    patientName: "Ramesh Rane",
    patientAge: 72,
    location: "Kothrud, Pune",
    status: "completed",
    createdAt: "28 Jan 2026, 4:00 PM",
    caregiver: "Anita Devi",
    agency: "MedConnect",
    timeline: [
      { date: "28 Jan", time: "4:00 PM", title: "Request Submitted", description: "Care request created.", status: "completed" },
      { date: "29 Jan", time: "10:00 AM", title: "Caregiver Matched", description: "Anita Devi from MedConnect matched.", status: "completed" },
      { date: "30 Jan", time: "2:00 PM", title: "Booking Confirmed", description: "Confirmed for 1 Feb – 28 Feb.", status: "completed" },
      { date: "1 Feb", time: "10:00 PM", title: "Service Started", description: "First night shift completed.", status: "completed" },
      { date: "28 Feb", time: "7:00 AM", title: "Service Completed", description: "All scheduled shifts completed successfully.", status: "completed" },
    ],
  },
];

function TimelineStepper({ events }: { events: TimelineEvent[] }) {
  return (
    <div className="relative pl-6 space-y-4 py-2">
      {events.map((event, i) => {
        const isLast = i === events.length - 1;
        return (
          <div key={i} className="relative">
            {/* Vertical line */}
            {!isLast && (
              <div className={cn(
                "absolute left-[-18px] top-6 w-0.5 h-[calc(100%+8px)]",
                event.status === "completed" ? "bg-primary" : "bg-border"
              )} />
            )}
            {/* Dot */}
            <div className={cn(
              "absolute left-[-22px] top-1.5 h-2.5 w-2.5 rounded-full border-2",
              event.status === "completed" && "bg-primary border-primary",
              event.status === "current" && "bg-primary border-primary ring-4 ring-primary/20",
              event.status === "upcoming" && "bg-background border-border",
            )} />
            <div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{event.date}</span>
                {event.time && <span>· {event.time}</span>}
              </div>
              <p className={cn(
                "text-sm font-medium",
                event.status === "upcoming" ? "text-muted-foreground" : "text-foreground"
              )}>{event.title}</p>
              <p className="text-xs text-muted-foreground">{event.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

type FilterTab = "all" | "active" | "completed" | "cancelled";

const ACTIVE_STATUSES = ["submitted", "matching", "confirmed", "active"];

export default function MyRequests() {
  const navigate = useNavigate();
  const [expandedId, setExpandedId] = useState<string | null>("CR001");
  const [filter, setFilter] = useState<FilterTab>("all");

  const toggle = (id: string) => setExpandedId((prev) => (prev === id ? null : id));

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />

      <div className="max-w-3xl mx-auto p-4 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <Button variant="ghost" size="sm" className="mb-2 text-muted-foreground -ml-3" onClick={() => navigate("/family")}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
            </Button>
            <h1 className="text-2xl font-heading font-bold text-foreground">My Requests</h1>
            <p className="text-sm text-muted-foreground">Track your care requests and their progress</p>
          </div>
          <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => navigate("/family/new-request")}>
            <Plus className="h-4 w-4 mr-2" /> New Request
          </Button>
        </div>

        {/* Summary pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {([
            { key: "all" as FilterTab, label: "All", count: mockRequests.length },
            { key: "active" as FilterTab, label: "Active", count: mockRequests.filter((r) => ACTIVE_STATUSES.includes(r.status)).length },
            { key: "completed" as FilterTab, label: "Completed", count: mockRequests.filter((r) => r.status === "completed").length },
            { key: "cancelled" as FilterTab, label: "Cancelled", count: mockRequests.filter((r) => r.status === "cancelled").length },
          ]).map((pill) => (
            <button
              key={pill.key}
              onClick={() => { setFilter(pill.key); setExpandedId(null); }}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                filter === pill.key
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:border-primary/40"
              )}
            >
              {pill.label} ({pill.count})
            </button>
          ))}
        </div>

        {/* Request cards */}
        {(() => {
          const filtered = mockRequests.filter((r) => {
            if (filter === "all") return true;
            if (filter === "active") return ACTIVE_STATUSES.includes(r.status);
            return r.status === filter;
          });

          if (filtered.length === 0) {
            return (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-4">
                  <ClipboardList className="h-10 w-10 text-muted-foreground/50" />
                </div>
                <h3 className="text-lg font-heading font-semibold text-foreground mb-1">No requests found</h3>
                <p className="text-sm text-muted-foreground max-w-xs mb-4">
                  {filter === "cancelled" && "You haven't cancelled any care requests."}
                  {filter === "completed" && "No completed requests yet."}
                  {filter === "active" && "You don't have any active requests right now."}
                  {filter === "all" && "You haven't submitted any care requests yet."}
                </p>
                <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => navigate("/family/new-request")}>
                  <Plus className="h-4 w-4 mr-2" /> New Care Request
                </Button>
              </div>
            );
          }

          return (
            <div className="space-y-4">
              {filtered.map((req) => {
            const sc = statusConfig[req.status];
            const isOpen = expandedId === req.id;
            return (
              <Card key={req.id} className="shadow-card border-border/50 overflow-hidden">
                <button
                  className="w-full text-left p-4 md:p-5 focus:outline-none"
                  onClick={() => toggle(req.id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-heading font-semibold text-foreground">{req.serviceType}</span>
                        <Badge variant="outline" className={sc.className}>
                          <sc.icon className="h-3 w-3 mr-1" />{sc.label}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Stethoscope className="h-3 w-3" />{req.patientName}, {req.patientAge}y</span>
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{req.startDate}{req.endDate ? ` – ${req.endDate}` : ""}</span>
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{req.location}</span>
                      </div>
                      {req.caregiver && (
                        <p className="text-xs text-muted-foreground">
                          Caregiver: <span className="text-foreground font-medium">{req.caregiver}</span> · {req.agency}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono text-muted-foreground hidden sm:block">{req.id}</span>
                      {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                    </div>
                  </div>
                </button>

                {isOpen && (
                  <CardContent className="pt-0 px-4 md:px-5 pb-5 border-t border-border">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-4">
                      {/* Details */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-heading font-semibold text-foreground">Details</h3>
                        <div className="space-y-2 text-sm">
                          {[
                            ["Service", req.serviceType],
                            ["Shift", req.shift],
                            ["Start", req.startDate],
                            ["End", req.endDate || "Open-ended"],
                            ["Patient", `${req.patientName}, ${req.patientAge}y`],
                            ["Location", req.location],
                            ["Submitted", req.createdAt],
                          ].map(([label, value]) => (
                            <div key={label} className="flex justify-between">
                              <span className="text-muted-foreground">{label}</span>
                              <span className="text-foreground font-medium text-right">{value}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Timeline */}
                      <div className="space-y-3">
                        <h3 className="text-sm font-heading font-semibold text-foreground">Timeline</h3>
                        <TimelineStepper events={req.timeline} />
                      </div>
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
