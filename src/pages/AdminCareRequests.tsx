import { useState } from "react";
import { Search, Bot, UserCheck, XCircle, Filter } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import AdminLayout from "@/components/AdminLayout";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface CareRequest {
  id: string;
  familyName: string;
  patientName: string;
  serviceType: string;
  shiftType: string;
  startDate: string;
  location: string;
  status: "pending" | "matched" | "confirmed" | "completed" | "cancelled";
  aiTags: string[];
  matchedAgency: string;
  createdAt: string;
  specialRequirements: string;
}

const mockRequests: CareRequest[] = [
  { id: "CR001", familyName: "Suresh Rane", patientName: "Kamala Rane", serviceType: "Elderly Care", shiftType: "Morning", startDate: "2026-03-10", location: "Kothrud, Pune", status: "pending", aiTags: ["mobility-support", "diabetes-management", "hindi-speaking"], matchedAgency: "", createdAt: "2026-03-07T10:00:00", specialRequirements: "Patient needs help with daily walks and insulin monitoring" },
  { id: "CR002", familyName: "Sneha Deshpande", patientName: "Arvind Deshpande", serviceType: "Post-Surgery Care", shiftType: "Full Day", startDate: "2026-03-09", location: "Koregaon Park, Pune", status: "matched", aiTags: ["wound-care", "physiotherapy", "post-hip-replacement"], matchedAgency: "AG004", createdAt: "2026-03-06T14:00:00", specialRequirements: "Post hip replacement, needs physio support" },
  { id: "CR003", familyName: "Ashok Phadke", patientName: "Leela Phadke", serviceType: "Chronic Illness", shiftType: "Night", startDate: "2026-03-08", location: "Hadapsar, Pune", status: "confirmed", aiTags: ["cardiac-monitoring", "oxygen-therapy", "night-watch"], matchedAgency: "AG005", createdAt: "2026-03-05T09:00:00", specialRequirements: "Heart patient, needs oxygen monitoring at night" },
  { id: "CR004", familyName: "Meena Joshi", patientName: "Prakash Joshi", serviceType: "Palliative Care", shiftType: "Live-in", startDate: "2026-03-12", location: "Baner, Pune", status: "pending", aiTags: ["palliative", "pain-management", "emotional-support"], matchedAgency: "", createdAt: "2026-03-08T06:00:00", specialRequirements: "Terminal illness, family needs compassionate caregiver" },
  { id: "CR005", familyName: "Priya Patil", patientName: "Baby Patil", serviceType: "Mother & Baby Care", shiftType: "Morning", startDate: "2026-03-15", location: "Viman Nagar, Pune", status: "completed", aiTags: ["postnatal", "newborn-care", "breastfeeding-support"], matchedAgency: "AG002", createdAt: "2026-02-20T11:00:00", specialRequirements: "First-time mother, needs newborn care guidance" },
  { id: "CR006", familyName: "Rajesh Kumar", patientName: "Savita Kumar", serviceType: "Elderly Care", shiftType: "Afternoon", startDate: "2026-03-11", location: "Wakad, Pune", status: "cancelled", aiTags: ["dementia-care", "medication-management"], matchedAgency: "", createdAt: "2026-03-04T08:00:00", specialRequirements: "Early stage dementia, cancelled by family" },
];

const approvedAgencies = [
  { id: "AG002", name: "Pune HomeCare Solutions" },
  { id: "AG004", name: "Sahyadri Nursing Bureau" },
  { id: "AG005", name: "MedConnect Services" },
];

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-warning/10 text-warning border-warning/20" },
  matched: { label: "Matched", className: "bg-info/10 text-info border-info/20" },
  confirmed: { label: "Confirmed", className: "bg-success/10 text-success border-success/20" },
  completed: { label: "Completed", className: "bg-muted text-muted-foreground border-border" },
  cancelled: { label: "Cancelled", className: "bg-destructive/10 text-destructive border-destructive/20" },
};

type StatusFilter = "all" | "pending" | "matched" | "confirmed" | "completed" | "cancelled";

export default function AdminCareRequests() {
  const [requests, setRequests] = useState<CareRequest[]>(mockRequests);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<CareRequest | null>(null);
  const [matchAgency, setMatchAgency] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [showCancelDialog, setShowCancelDialog] = useState<string | null>(null);

  const filtered = requests.filter((r) => {
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return r.id.toLowerCase().includes(q) || r.familyName.toLowerCase().includes(q) || r.patientName.toLowerCase().includes(q);
    }
    return true;
  });

  const handleMatch = (requestId: string) => {
    if (!matchAgency) return;
    const agencyName = approvedAgencies.find((a) => a.id === matchAgency)?.name;
    setRequests((prev) => prev.map((r) => r.id === requestId ? { ...r, status: "matched" as const, matchedAgency: matchAgency } : r));
    setSelected(null);
    setMatchAgency("");
    toast({ title: "Request matched", description: `${requestId} → ${agencyName}` });
  };

  const handleCancel = () => {
    if (!showCancelDialog || !cancelReason.trim()) return;
    setRequests((prev) => prev.map((r) => r.id === showCancelDialog ? { ...r, status: "cancelled" as const } : r));
    toast({ title: "Request cancelled", description: `${showCancelDialog}: ${cancelReason}` });
    setShowCancelDialog(null);
    setCancelReason("");
    setSelected(null);
  };

  const counts = {
    pending: requests.filter((r) => r.status === "pending").length,
    matched: requests.filter((r) => r.status === "matched").length,
    confirmed: requests.filter((r) => r.status === "confirmed").length,
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Care Request Management</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor, match, and manage all B2C care requests · <span className="font-medium text-warning">{counts.pending} pending</span>
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Pending", value: counts.pending, color: "text-warning" },
            { label: "Matched", value: counts.matched, color: "text-info" },
            { label: "Confirmed", value: counts.confirmed, color: "text-success" },
          ].map((s) => (
            <Card key={s.label} className="shadow-card border-border/50">
              <CardContent className="p-4 text-center">
                <p className={cn("text-2xl font-bold font-heading", s.color)}>{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search requests…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
            <SelectTrigger className="w-[160px]"><Filter className="h-4 w-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {Object.entries(statusConfig).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Request List */}
        <div className="space-y-3">
          {filtered.map((req) => {
            const sc = statusConfig[req.status];
            return (
              <Card key={req.id} className="shadow-card border-border/50 hover:shadow-elevated transition-shadow cursor-pointer" onClick={() => { setSelected(req); setMatchAgency(""); }}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono text-muted-foreground">{req.id}</span>
                        <Badge variant="outline" className={sc.className}>{sc.label}</Badge>
                        <Badge variant="secondary" className="text-xs">{req.serviceType}</Badge>
                      </div>
                      <h3 className="font-medium text-foreground">{req.patientName} <span className="text-muted-foreground font-normal">({req.familyName})</span></h3>
                      <div className="flex items-center gap-3 flex-wrap">
                        {req.aiTags.map((tag) => (
                          <span key={tag} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                            <Bot className="h-2.5 w-2.5" /> {tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{req.shiftType} · {req.location}</span>
                        <span>Start: {new Date(req.startDate).toLocaleDateString("en-IN")}</span>
                        {req.matchedAgency && <span className="text-success">Matched: {approvedAgencies.find((a) => a.id === req.matchedAgency)?.name}</span>}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Detail Dialog */}
        <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading">Request {selected?.id}</DialogTitle>
              <DialogDescription>{selected?.patientName} — {selected?.serviceType}</DialogDescription>
            </DialogHeader>
            {selected && (
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-muted-foreground">Family</p><p className="font-medium">{selected.familyName}</p></div>
                  <div><p className="text-muted-foreground">Patient</p><p className="font-medium">{selected.patientName}</p></div>
                  <div><p className="text-muted-foreground">Service</p><p className="font-medium">{selected.serviceType}</p></div>
                  <div><p className="text-muted-foreground">Shift</p><p className="font-medium">{selected.shiftType}</p></div>
                  <div><p className="text-muted-foreground">Location</p><p className="font-medium">{selected.location}</p></div>
                  <div><p className="text-muted-foreground">Start Date</p><p className="font-medium">{new Date(selected.startDate).toLocaleDateString("en-IN")}</p></div>
                  <div><p className="text-muted-foreground">Status</p><Badge variant="outline" className={statusConfig[selected.status].className}>{statusConfig[selected.status].label}</Badge></div>
                  <div><p className="text-muted-foreground">Created</p><p className="font-medium">{new Date(selected.createdAt).toLocaleString("en-IN")}</p></div>
                </div>

                <div>
                  <p className="text-muted-foreground mb-1">Special Requirements</p>
                  <p className="font-medium">{selected.specialRequirements}</p>
                </div>

                <div>
                  <p className="text-muted-foreground mb-1">AI Tags</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {selected.aiTags.map((tag) => (
                      <span key={tag} className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                        <Bot className="h-3 w-3" /> {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Manual Matching */}
                {selected.status === "pending" && (
                  <div className="space-y-3">
                    <p className="font-heading font-semibold text-foreground">Manual Matching</p>
                    <div className="flex gap-2">
                      <Select value={matchAgency} onValueChange={setMatchAgency}>
                        <SelectTrigger className="flex-1"><SelectValue placeholder="Select approved agency" /></SelectTrigger>
                        <SelectContent>
                          {approvedAgencies.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Button onClick={() => handleMatch(selected.id)} disabled={!matchAgency} className="gradient-primary border-0 text-primary-foreground">
                        <UserCheck className="h-4 w-4 mr-1" /> Match
                      </Button>
                    </div>
                  </div>
                )}

                {/* Cancel */}
                {(selected.status === "pending" || selected.status === "matched") && (
                  <Button variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => setShowCancelDialog(selected.id)}>
                    <XCircle className="h-4 w-4 mr-1" /> Cancel Request
                  </Button>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Cancel Reason Dialog */}
        <Dialog open={!!showCancelDialog} onOpenChange={() => setShowCancelDialog(null)}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="font-heading">Cancel Request</DialogTitle>
              <DialogDescription>Provide a reason for cancellation</DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Cancellation reason…" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} />
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowCancelDialog(null)}>Back</Button>
                <Button variant="destructive" onClick={handleCancel} disabled={!cancelReason.trim()}>Confirm Cancel</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
