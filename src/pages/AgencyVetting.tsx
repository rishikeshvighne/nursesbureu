import { useState } from "react";
import { CheckCircle2, XCircle, Clock, FileText, MapPin, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { agencies, Agency } from "@/data/mockData";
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
  const [agencyList, setAgencyList] = useState<Agency[]>(agencies);
  const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  const filtered = filter === "all" ? agencyList : agencyList.filter((a) => a.status === filter);

  const updateStatus = (id: string, status: "approved" | "rejected") => {
    setAgencyList((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    setSelectedAgency(null);
  };

  const pendingCount = agencyList.filter((a) => a.status === "pending").length;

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

        {/* Filter tabs */}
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

        {/* Agency Cards */}
        <div className="grid gap-4">
          {filtered.map((agency) => {
            const sc = statusConfig[agency.status];
            return (
              <Card key={agency.id} className="shadow-card border-border/50 hover:shadow-elevated transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="flex items-center gap-3">
                        <h3 className="font-heading font-semibold text-foreground">{agency.name}</h3>
                        <Badge variant="outline" className={sc.className}>{sc.label}</Badge>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                        <div>
                          <p className="text-muted-foreground">Contact</p>
                          <p className="font-medium text-foreground">{agency.contactPerson}</p>
                          <p className="text-muted-foreground text-xs">{agency.email}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Service Area</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {agency.serviceArea.slice(0, 3).map((area) => (
                              <span key={area} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent text-accent-foreground text-xs">
                                <MapPin className="h-3 w-3" />{area}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Documents</p>
                          <div className="flex items-center gap-2 mt-1">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <span className={`font-medium ${agency.documentsUploaded === agency.totalDocuments ? "text-success" : "text-warning"}`}>
                              {agency.documentsUploaded}/{agency.totalDocuments} uploaded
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
                          <Button size="sm" className="gradient-success border-0 text-success-foreground" onClick={() => updateStatus(agency.id, "approved")}>
                            <CheckCircle2 className="h-4 w-4 mr-1" />Approve
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => updateStatus(agency.id, "rejected")}>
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

        {/* Detail Dialog */}
        <Dialog open={!!selectedAgency} onOpenChange={() => setSelectedAgency(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading">{selectedAgency?.name}</DialogTitle>
              <DialogDescription>Application ID: {selectedAgency?.id}</DialogDescription>
            </DialogHeader>
            {selectedAgency && (
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div><p className="text-muted-foreground">Contact</p><p className="font-medium">{selectedAgency.contactPerson}</p></div>
                  <div><p className="text-muted-foreground">Email</p><p className="font-medium">{selectedAgency.email}</p></div>
                  <div><p className="text-muted-foreground">Phone</p><p className="font-medium">{selectedAgency.phone}</p></div>
                  <div><p className="text-muted-foreground">Registered</p><p className="font-medium">{selectedAgency.registrationDate}</p></div>
                </div>
                <div>
                  <p className="text-muted-foreground mb-2">Service Areas</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedAgency.serviceArea.map((area) => (
                      <Badge key={area} variant="secondary">{area}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground mb-2">Documents ({selectedAgency.documentsUploaded}/{selectedAgency.totalDocuments})</p>
                  <div className="space-y-2">
                    {["Business Registration", "Nursing License", "Insurance Certificate", "Tax Certificate", "Background Check Report"].map((doc, i) => (
                      <div key={doc} className="flex items-center justify-between p-2 rounded-md bg-accent/50">
                        <span className="text-foreground">{doc}</span>
                        {i < selectedAgency.documentsUploaded ? (
                          <CheckCircle2 className="h-4 w-4 text-success" />
                        ) : (
                          <Clock className="h-4 w-4 text-warning" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {selectedAgency?.status === "pending" && (
              <DialogFooter>
                <Button variant="destructive" onClick={() => updateStatus(selectedAgency.id, "rejected")}>Reject</Button>
                <Button className="gradient-success border-0 text-success-foreground" onClick={() => updateStatus(selectedAgency.id, "approved")}>Approve</Button>
              </DialogFooter>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
