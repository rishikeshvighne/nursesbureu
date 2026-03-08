import { useState } from "react";
import { Search, Bot, UserCheck, XCircle, Filter, Loader2, Sparkles } from "lucide-react";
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
import { useCareRequests, useAgencies, useUpdateCareRequest } from "@/hooks/useSupabaseData";
import { supabase } from "@/integrations/supabase/client";

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-warning/10 text-warning border-warning/20" },
  matched: { label: "Matched", className: "bg-info/10 text-info border-info/20" },
  confirmed: { label: "Confirmed", className: "bg-success/10 text-success border-success/20" },
  completed: { label: "Completed", className: "bg-muted text-muted-foreground border-border" },
  cancelled: { label: "Cancelled", className: "bg-destructive/10 text-destructive border-destructive/20" },
};

type StatusFilter = "all" | "pending" | "matched" | "confirmed" | "completed" | "cancelled";

export default function AdminCareRequests() {
  const { data: requests, isLoading, refetch } = useCareRequests();
  const { data: agencies } = useAgencies();
  const updateRequest = useUpdateCareRequest();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matchAgency, setMatchAgency] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [showCancelDialog, setShowCancelDialog] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const safeRequests = requests || [];
  const approvedAgencies = (agencies || []).filter(a => a.status === "approved");
  const selected = safeRequests.find(r => r.id === selectedId) || null;

  const filtered = safeRequests.filter((r) => {
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return r.id.toLowerCase().includes(q) || r.contact_name.toLowerCase().includes(q) || r.service_category.toLowerCase().includes(q);
    }
    return true;
  });

  const handleMatch = (requestId: string) => {
    if (!matchAgency) return;
    updateRequest.mutate({ id: requestId, updates: { status: "matched" } });
    setSelectedId(null);
    setMatchAgency("");
  };

  const handleCancel = () => {
    if (!showCancelDialog) return;
    updateRequest.mutate({ id: showCancelDialog, updates: { status: "cancelled" } });
    setShowCancelDialog(null);
    setCancelReason("");
    setSelectedId(null);
  };

  const handleAnalyze = async (req: any) => {
    setAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-care-request", {
        body: {
          qualitative_needs: req.qualitative_needs,
          service_category: req.service_category,
          patient_age: req.patient_age,
          patient_gender: req.patient_gender,
          care_duration: req.care_duration,
          frequency: req.frequency,
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      // Save the AI analysis to the care request
      await supabase
        .from("care_requests")
        .update({ gemini_tags: data })
        .eq("id", req.id);

      refetch();
      toast({ title: "AI Analysis Complete", description: `Generated ${data.tags?.length || 0} tags with ${data.urgency} urgency.` });
    } catch (err: any) {
      console.error("AI analysis failed:", err);
      toast({ title: "Analysis Failed", description: err.message || "Could not analyze this request.", variant: "destructive" });
    } finally {
      setAnalyzing(false);
    }
  };

  const counts = {
    pending: safeRequests.filter((r) => r.status === "pending").length,
    matched: safeRequests.filter((r) => r.status === "matched").length,
    confirmed: safeRequests.filter((r) => r.status === "confirmed").length,
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  const aiTags = (r: any): string[] => {
    const tags = r.gemini_tags;
    if (!tags) return [];
    if (Array.isArray(tags)) return tags;
    if (typeof tags === "object" && tags.tags && Array.isArray(tags.tags)) return tags.tags;
    if (typeof tags === "object") return Object.keys(tags).filter(k => tags[k]);
    return [];
  };

  const aiAnalysis = (r: any) => {
    const tags = r.gemini_tags;
    if (!tags || typeof tags !== "object" || Array.isArray(tags)) return null;
    return tags as { tags?: string[]; urgency?: string; summary?: string; recommended_skills?: string[] };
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

        <div className="space-y-3">
          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground py-8">No care requests found</p>
          )}
          {filtered.map((req) => {
            const sc = statusConfig[req.status] || statusConfig.pending;
            const tags = aiTags(req);
            const analysis = aiAnalysis(req);
            return (
              <Card key={req.id} className="shadow-card border-border/50 hover:shadow-elevated transition-shadow cursor-pointer" onClick={() => { setSelectedId(req.id); setMatchAgency(""); }}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono text-muted-foreground">{req.id.slice(0, 8)}</span>
                        <Badge variant="outline" className={sc.className}>{sc.label}</Badge>
                        <Badge variant="secondary" className="text-xs">{req.service_category}</Badge>
                        {analysis?.urgency && (
                          <Badge variant="outline" className={cn("text-[10px]", {
                            "bg-success/10 text-success border-success/20": analysis.urgency === "low",
                            "bg-warning/10 text-warning border-warning/20": analysis.urgency === "medium",
                            "bg-destructive/10 text-destructive border-destructive/20": analysis.urgency === "high" || analysis.urgency === "critical",
                          })}>
                            {analysis.urgency} urgency
                          </Badge>
                        )}
                      </div>
                      <h3 className="font-medium text-foreground">{req.contact_name}</h3>
                      {tags.length > 0 && (
                        <div className="flex items-center gap-2 flex-wrap">
                          {tags.map((tag) => (
                            <span key={tag} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                              <Bot className="h-2.5 w-2.5" /> {tag}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{req.frequency} · {req.care_duration}</span>
                        <span>Start: {new Date(req.start_date).toLocaleDateString("en-IN")}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Detail Dialog */}
        <Dialog open={!!selected} onOpenChange={() => setSelectedId(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading">Request {selected?.id.slice(0, 8)}</DialogTitle>
              <DialogDescription>{selected?.contact_name} — {selected?.service_category}</DialogDescription>
            </DialogHeader>
            {selected && (
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-muted-foreground">Contact</p><p className="font-medium">{selected.contact_name}</p></div>
                  <div><p className="text-muted-foreground">Service</p><p className="font-medium">{selected.service_category}</p></div>
                  <div><p className="text-muted-foreground">Duration</p><p className="font-medium">{selected.care_duration}</p></div>
                  <div><p className="text-muted-foreground">Frequency</p><p className="font-medium">{selected.frequency}</p></div>
                  <div><p className="text-muted-foreground">Start Date</p><p className="font-medium">{new Date(selected.start_date).toLocaleDateString("en-IN")}</p></div>
                  <div><p className="text-muted-foreground">Status</p><Badge variant="outline" className={(statusConfig[selected.status] || statusConfig.pending).className}>{(statusConfig[selected.status] || statusConfig.pending).label}</Badge></div>
                </div>

                {selected.qualitative_needs && (
                  <div>
                    <p className="text-muted-foreground mb-1">Special Requirements</p>
                    <p className="font-medium">{selected.qualitative_needs}</p>
                  </div>
                )}

                {/* AI Analysis Section */}
                {(() => {
                  const analysis = aiAnalysis(selected);
                  if (analysis) {
                    return (
                      <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-primary" />
                          <span className="text-xs font-semibold text-primary">AI Analysis</span>
                          {analysis.urgency && (
                            <Badge variant="outline" className={cn("text-[10px] ml-auto", {
                              "bg-success/10 text-success border-success/20": analysis.urgency === "low",
                              "bg-warning/10 text-warning border-warning/20": analysis.urgency === "medium",
                              "bg-destructive/10 text-destructive border-destructive/20": analysis.urgency === "high" || analysis.urgency === "critical",
                            })}>
                              {analysis.urgency} urgency
                            </Badge>
                          )}
                        </div>
                        {analysis.summary && <p className="text-xs text-foreground">{analysis.summary}</p>}
                        {analysis.tags && analysis.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {analysis.tags.map((t) => (
                              <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">{t}</span>
                            ))}
                          </div>
                        )}
                        {analysis.recommended_skills && analysis.recommended_skills.length > 0 && (
                          <div>
                            <p className="text-[10px] text-muted-foreground mb-1">Recommended Skills</p>
                            <div className="flex flex-wrap gap-1">
                              {analysis.recommended_skills.map((s) => (
                                <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">{s}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                })()}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAnalyze(selected)}
                  disabled={analyzing}
                  className="w-full border-primary/30 text-primary hover:bg-primary/10"
                >
                  {analyzing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
                  {analyzing ? "Analyzing…" : aiAnalysis(selected) ? "Re-analyze with AI" : "Analyze with AI"}
                </Button>

                <Separator />

                {selected.status === "pending" && (
                  <div className="space-y-3">
                    <p className="font-heading font-semibold text-foreground">Manual Matching</p>
                    <div className="flex gap-2">
                      <Select value={matchAgency} onValueChange={setMatchAgency}>
                        <SelectTrigger className="flex-1"><SelectValue placeholder="Select approved agency" /></SelectTrigger>
                        <SelectContent>
                          {approvedAgencies.map((a) => <SelectItem key={a.id} value={a.id}>{a.legal_business_name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Button onClick={() => handleMatch(selected.id)} disabled={!matchAgency || updateRequest.isPending} className="gradient-primary border-0 text-primary-foreground">
                        <UserCheck className="h-4 w-4 mr-1" /> Match
                      </Button>
                    </div>
                  </div>
                )}

                {(selected.status === "pending" || selected.status === "matched") && (
                  <Button variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => setShowCancelDialog(selected.id)}>
                    <XCircle className="h-4 w-4 mr-1" /> Cancel Request
                  </Button>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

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
