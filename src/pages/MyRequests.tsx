import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock, CheckCircle2, AlertCircle, Users, ArrowLeft, Plus, ClipboardList,
  ChevronDown, ChevronUp, MapPin, Calendar, Stethoscope, Loader2
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import UserHeader from "@/components/UserHeader";
import { useCareRequests } from "@/hooks/useSupabaseData";

const statusConfig: Record<string, { label: string; icon: typeof Clock; className: string }> = {
  pending: { label: "Pending", icon: Clock, className: "bg-info/10 text-info border-info/20" },
  matched: { label: "Matching", icon: Users, className: "bg-warning/10 text-warning border-warning/20" },
  confirmed: { label: "Confirmed", icon: CheckCircle2, className: "bg-success/10 text-success border-success/20" },
  in_progress: { label: "Active", icon: CheckCircle2, className: "bg-primary/10 text-primary border-primary/20" },
  completed: { label: "Completed", icon: CheckCircle2, className: "bg-muted text-muted-foreground border-border" },
  cancelled: { label: "Cancelled", icon: AlertCircle, className: "bg-destructive/10 text-destructive border-destructive/20" },
};

type FilterTab = "all" | "active" | "completed" | "cancelled";
const ACTIVE_STATUSES = ["pending", "matched", "confirmed", "in_progress"];

export default function MyRequests() {
  const navigate = useNavigate();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterTab>("all");
  const { data: requests, isLoading } = useCareRequests();

  const toggle = (id: string) => setExpandedId((prev) => (prev === id ? null : id));

  const filtered = (requests || []).filter((r) => {
    if (filter === "all") return true;
    if (filter === "active") return ACTIVE_STATUSES.includes(r.status);
    return r.status === filter;
  });

  const allCount = requests?.length || 0;
  const activeCount = requests?.filter(r => ACTIVE_STATUSES.includes(r.status)).length || 0;
  const completedCount = requests?.filter(r => r.status === "completed").length || 0;
  const cancelledCount = requests?.filter(r => r.status === "cancelled").length || 0;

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
            { key: "all" as FilterTab, label: "All", count: allCount },
            { key: "active" as FilterTab, label: "Active", count: activeCount },
            { key: "completed" as FilterTab, label: "Completed", count: completedCount },
            { key: "cancelled" as FilterTab, label: "Cancelled", count: cancelledCount },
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

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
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
        ) : (
          <div className="space-y-4">
            {filtered.map((req) => {
              const sc = statusConfig[req.status] || statusConfig.pending;
              const isOpen = expandedId === req.id;
              const location = req.care_location as any;
              const locationStr = location?.city ? `${location.address_line_1 || ""}, ${location.city}` : "—";

              return (
                <Card key={req.id} className="shadow-card border-border/50 overflow-hidden">
                  <button
                    className="w-full text-left p-4 md:p-5 focus:outline-none"
                    onClick={() => toggle(req.id)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-heading font-semibold text-foreground">{req.service_category}</span>
                          <Badge variant="outline" className={sc.className}>
                            <sc.icon className="h-3 w-3 mr-1" />{sc.label}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Stethoscope className="h-3 w-3" />{req.contact_name}{req.patient_age ? `, ${req.patient_age}y` : ""}</span>
                          <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{new Date(req.start_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                          {locationStr !== "—" && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{locationStr}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-mono text-muted-foreground hidden sm:block">{req.id.slice(0, 8)}</span>
                        {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                      </div>
                    </div>
                  </button>

                  {isOpen && (
                    <CardContent className="pt-0 px-4 md:px-5 pb-5 border-t border-border">
                      <div className="space-y-3 mt-4">
                        <h3 className="text-sm font-heading font-semibold text-foreground">Details</h3>
                        <div className="space-y-2 text-sm">
                          {[
                            ["Service", req.service_category],
                            ["Duration", req.care_duration],
                            ["Frequency", req.frequency],
                            ["Start", new Date(req.start_date).toLocaleDateString("en-IN")],
                            ["Patient", `${req.contact_name}${req.patient_age ? `, ${req.patient_age}y` : ""}${req.patient_gender ? ` (${req.patient_gender})` : ""}`],
                            ["Contact", req.contact_phone || req.contact_email],
                            ["Time Preference", req.time_preference || "—"],
                            ["Submitted", new Date(req.created_at).toLocaleString("en-IN")],
                          ].map(([label, value]) => (
                            <div key={label} className="flex justify-between">
                              <span className="text-muted-foreground">{label}</span>
                              <span className="text-foreground font-medium text-right">{value}</span>
                            </div>
                          ))}
                          {req.qualitative_needs && (
                            <div>
                              <span className="text-muted-foreground">Notes</span>
                              <p className="text-foreground text-sm mt-1">{req.qualitative_needs}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
