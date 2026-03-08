import { useState } from "react";
import { CheckCircle2, XCircle, Clock, FileText, MapPin, Eye, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAgencies, useUpdateAgencyStatus } from "@/hooks/useSupabaseData";
import AdminLayout from "@/components/AdminLayout";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";

const statusConfig = {
  pending: { label: "Pending Review", className: "bg-warning/10 text-warning border-warning/20" },
  approved: { label: "Approved", className: "bg-success/10 text-success border-success/20" },
  rejected: { label: "Rejected", className: "bg-destructive/10 text-destructive border-destructive/20" },
};

export default function AgencyVetting() {
  const { data: agencies, isLoading } = useAgencies();
  const updateStatus = useUpdateAgencyStatus();
  const [selectedAgency, setSelectedAgency] = useState<any>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  const agencyList = agencies || [];
  const filtered = filter === "all" ? agencyList : agencyList.filter((a) => a.status === filter);
  const pendingCount = agencyList.filter((a) => a.status === "pending").length;

  const handleStatusUpdate = (id: string, status: "approved" | "rejected") => {
    updateStatus.mutate({ id, status });
    setSelectedAgency(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">Agency Vetting</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Review and approve agency applications · <span className="font-medium text-warning">{pendingCount} pending</span>
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          {(["all", "pending", "approved", "rejected"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-accent border border-border"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              {f === "pending" && pendingCount > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center h-5 w-5 rounded-full bg-warning text-warning-foreground text-xs">
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No agencies found. Agencies will appear here when they register.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filtered.map((agency) => {
              const sc = statusConfig[agency.status as keyof typeof statusConfig] || statusConfig.pending;
              const serviceArea = Array.isArray(agency.service_area) ? agency.service_area as string[] : [];
              return (
                <Card key={agency.id} className="shadow-card border-border/50 hover:shadow-elevated transition-shadow">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0 space-y-3">
                        <div className="flex items-center gap-3">
                          <h3 className="font-heading font-semibold text-foreground">{agency.legal_business_name}</h3>
                          <Badge variant="outline" className={sc.className}>{sc.label}</Badge>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                          <div>
                            <p className="text-muted-foreground">Contact</p>
                            <p className="font-medium text-foreground">{agency.contact_person}</p>
                            <p className="text-muted-foreground text-xs">{agency.email}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Service Area</p>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {serviceArea.slice(0, 3).map((area) => (
                                <span key={String(area)} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent text-accent-foreground text-xs">
                                  <MapPin className="h-3 w-3" />{String(area)}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Documents</p>
                            <div className="flex items-center gap-2 mt-1">
                              <FileText className="h-4 w-4 text-muted-foreground" />
                              <span className={`font-medium ${(agency.documents_uploaded || 0) === (agency.total_documents || 5) ? "text-success" : "text-warning"}`}>
                                {agency.documents_uploaded || 0}/{agency.total_documents || 5} uploaded
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button variant="outline" size="sm" onClick={() => setSelectedAgency(agency)}>
                          <Eye className="h-4 w-4 mr-1" />Review
                        </Button>
                        {agency.status === "pending" && (
                          <>
                            <Button size="sm" className="gradient-success border-0 text-success-foreground" onClick={() => handleStatusUpdate(agency.id, "approved")}>
                              <CheckCircle2 className="h-4 w-4 mr-1" />Approve
                            </Button>
                            <Button variant="destructive" size="sm" onClick={() => handleStatusUpdate(agency.id, "rejected")}>
                              <XCircle className="h-4 w-4 mr-1" />Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <Dialog open={!!selectedAgency} onOpenChange={() => setSelectedAgency(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading">{selectedAgency?.legal_business_name}</DialogTitle>
              <DialogDescription>Agency ID: {selectedAgency?.id?.slice(0, 8)}</DialogDescription>
            </DialogHeader>
            {selectedAgency && (
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div><p className="text-muted-foreground">Contact</p><p className="font-medium">{selectedAgency.contact_person}</p></div>
                  <div><p className="text-muted-foreground">Email</p><p className="font-medium">{selectedAgency.email}</p></div>
                  <div><p className="text-muted-foreground">Phone</p><p className="font-medium">{selectedAgency.phone}</p></div>
                  <div><p className="text-muted-foreground">Registered</p><p className="font-medium">{new Date(selectedAgency.created_at).toLocaleDateString("en-IN")}</p></div>
                </div>
                <div>
                  <p className="text-muted-foreground mb-2">Service Areas</p>
                  <div className="flex flex-wrap gap-2">
                    {(Array.isArray(selectedAgency.service_area) ? selectedAgency.service_area : []).map((area: any) => (
                      <Badge key={String(area)} variant="secondary">{String(area)}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {selectedAgency?.status === "pending" && (
              <DialogFooter>
                <Button variant="destructive" onClick={() => handleStatusUpdate(selectedAgency.id, "rejected")}>Reject</Button>
                <Button className="gradient-success border-0 text-success-foreground" onClick={() => handleStatusUpdate(selectedAgency.id, "approved")}>Approve</Button>
              </DialogFooter>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
