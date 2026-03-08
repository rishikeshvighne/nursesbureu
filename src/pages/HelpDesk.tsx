import { useState } from "react";
import { AlertTriangle, MessageSquare, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supportTickets, SupportTicket } from "@/data/mockData";
import AdminLayout from "@/components/AdminLayout";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";

const priorityConfig = {
  urgent: { label: "Urgent", className: "bg-destructive/10 text-destructive border-destructive/20" },
  high: { label: "High", className: "bg-warning/10 text-warning border-warning/20" },
  medium: { label: "Medium", className: "bg-info/10 text-info border-info/20" },
  low: { label: "Low", className: "bg-muted text-muted-foreground border-border" },
};

const statusConfig = {
  open: { label: "Open", className: "bg-destructive/10 text-destructive border-destructive/20" },
  in_progress: { label: "In Progress", className: "bg-warning/10 text-warning border-warning/20" },
  resolved: { label: "Resolved", className: "bg-success/10 text-success border-success/20" },
  closed: { label: "Closed", className: "bg-muted text-muted-foreground border-border" },
};

const categoryLabels: Record<string, string> = {
  billing: "Billing", service_quality: "Service Quality", scheduling: "Scheduling",
  technical: "Technical", general: "General",
};

type FilterType = "all" | "urgent" | "billing" | "open";

export default function HelpDesk() {
  const [tickets] = useState<SupportTicket[]>(supportTickets);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");

  const filteredTickets = tickets.filter((t) => {
    if (filter === "all") return true;
    if (filter === "urgent") return t.priority === "urgent" && t.status === "open";
    if (filter === "billing") return t.category === "billing";
    if (filter === "open") return t.status === "open";
    return true;
  });

  const urgentCount = tickets.filter((t) => t.priority === "urgent" && t.status === "open").length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Help Desk</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage support tickets · <span className="font-medium text-destructive">{urgentCount} urgent & unassigned</span>
          </p>
        </div>

        {/* Quick Filters */}
        <div className="flex gap-2 flex-wrap">
          {([
            { key: "all", label: "All Tickets" },
            { key: "urgent", label: "Urgent & Unassigned", icon: AlertTriangle },
            { key: "billing", label: "Billing Disputes" },
            { key: "open", label: "Open" },
          ] as const).map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                filter === f.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-accent border border-border"
              }`}
            >
              {f.key === "urgent" && <AlertTriangle className="h-3.5 w-3.5" />}
              {f.label}
              {f.key === "urgent" && urgentCount > 0 && (
                <span className="ml-1 inline-flex items-center justify-center h-5 min-w-[20px] rounded-full bg-destructive text-destructive-foreground text-xs px-1">
                  {urgentCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Ticket List */}
        <div className="space-y-3">
          {filteredTickets.map((ticket) => {
            const pc = priorityConfig[ticket.priority];
            const sc = statusConfig[ticket.status];
            return (
              <Card
                key={ticket.id}
                className="shadow-card border-border/50 hover:shadow-elevated transition-shadow cursor-pointer"
                onClick={() => setSelectedTicket(ticket)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-muted-foreground font-mono">{ticket.id}</span>
                        <Badge variant="outline" className={pc.className}>{pc.label}</Badge>
                        <Badge variant="outline" className={sc.className}>{sc.label}</Badge>
                        <Badge variant="secondary" className="text-xs">{categoryLabels[ticket.category]}</Badge>
                      </div>
                      <h3 className="font-medium text-foreground">{ticket.subject}</h3>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>By: {ticket.submittedBy}</span>
                        {ticket.bookingId && <span>Booking: {ticket.bookingId}</span>}
                        <span>Updated: {new Date(ticket.lastUpdated).toLocaleDateString("en-IN")}</span>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <MessageSquare className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Detail Dialog */}
        <Dialog open={!!selectedTicket} onOpenChange={() => setSelectedTicket(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading">{selectedTicket?.subject}</DialogTitle>
              <DialogDescription>Ticket {selectedTicket?.id}</DialogDescription>
            </DialogHeader>
            {selectedTicket && (
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-muted-foreground">Submitted By</p><p className="font-medium">{selectedTicket.submittedBy}</p></div>
                  <div><p className="text-muted-foreground">Role</p><p className="font-medium">{selectedTicket.userRole === "b2c_family" ? "Patient Family" : "Agency Manager"}</p></div>
                  <div><p className="text-muted-foreground">Priority</p><Badge variant="outline" className={priorityConfig[selectedTicket.priority].className}>{priorityConfig[selectedTicket.priority].label}</Badge></div>
                  <div><p className="text-muted-foreground">Status</p><Badge variant="outline" className={statusConfig[selectedTicket.status].className}>{statusConfig[selectedTicket.status].label}</Badge></div>
                  <div><p className="text-muted-foreground">Category</p><p className="font-medium">{categoryLabels[selectedTicket.category]}</p></div>
                  {selectedTicket.bookingId && <div><p className="text-muted-foreground">Linked Booking</p><p className="font-medium">{selectedTicket.bookingId}</p></div>}
                  {selectedTicket.agencyId && <div><p className="text-muted-foreground">Linked Agency</p><p className="font-medium">{selectedTicket.agencyId}</p></div>}
                  <div><p className="text-muted-foreground">Created</p><p className="font-medium">{new Date(selectedTicket.createdAt).toLocaleString("en-IN")}</p></div>
                </div>

                {/* Mock communication log */}
                <div>
                  <p className="text-muted-foreground mb-2 font-medium">Communication Log</p>
                  <div className="space-y-3 p-3 rounded-lg bg-accent/50">
                    <div className="text-xs">
                      <p className="font-medium text-foreground">{selectedTicket.submittedBy}</p>
                      <p className="text-muted-foreground mt-1">Initial ticket submission with details about the issue.</p>
                      <p className="text-muted-foreground mt-1 text-[10px]">{new Date(selectedTicket.createdAt).toLocaleString("en-IN")}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
