import { useState, useMemo } from "react";
import { AlertTriangle, MessageSquare, Filter, Clock, User, Send, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { supportTickets, SupportTicket } from "@/data/mockData";
import AdminLayout from "@/components/AdminLayout";
import { toast } from "@/hooks/use-toast";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface TicketMessage {
  id: string;
  sender: string;
  senderRole: "user" | "admin";
  message: string;
  timestamp: string;
}

interface EnhancedTicket extends SupportTicket {
  assignedTo: string;
  slaDeadline: string;
  messages: TicketMessage[];
}

const adminUsers = [
  { id: "admin1", name: "Admin User" },
  { id: "admin2", name: "Ritu Sharma" },
  { id: "admin3", name: "Vikram Joshi" },
];

const priorityConfig = {
  urgent: { label: "Urgent", className: "bg-destructive/10 text-destructive border-destructive/20" },
  high: { label: "High", className: "bg-warning/10 text-warning border-warning/20" },
  medium: { label: "Medium", className: "bg-info/10 text-info border-info/20" },
  low: { label: "Low", className: "bg-muted text-muted-foreground border-border" },
};

const statusConfig: Record<string, { label: string; className: string }> = {
  open: { label: "Open", className: "bg-destructive/10 text-destructive border-destructive/20" },
  in_progress: { label: "In Progress", className: "bg-warning/10 text-warning border-warning/20" },
  on_hold: { label: "On Hold", className: "bg-info/10 text-info border-info/20" },
  resolved: { label: "Resolved", className: "bg-success/10 text-success border-success/20" },
  closed: { label: "Closed", className: "bg-muted text-muted-foreground border-border" },
};

const categoryLabels: Record<string, string> = {
  billing: "Billing", service_quality: "Service Quality", scheduling: "Scheduling",
  technical: "Technical", general: "General",
};

const statusOptions = ["open", "in_progress", "on_hold", "resolved", "closed"];

type FilterType = "all" | "urgent" | "billing" | "open" | "my_assigned";

function getSLAStatus(ticket: EnhancedTicket): { label: string; color: string } {
  const created = new Date(ticket.createdAt).getTime();
  const now = Date.now();
  const hoursElapsed = (now - created) / (1000 * 60 * 60);

  if (ticket.status === "resolved" || ticket.status === "closed") {
    return { label: "Resolved", color: "text-success" };
  }

  const slaHours = ticket.priority === "urgent" ? 1 : ticket.priority === "high" ? 4 : ticket.priority === "medium" ? 12 : 48;

  if (hoursElapsed > slaHours) {
    return { label: `Breached (${Math.floor(hoursElapsed - slaHours)}h over)`, color: "text-destructive" };
  }
  const remaining = slaHours - hoursElapsed;
  if (remaining < slaHours * 0.25) {
    return { label: `${remaining.toFixed(1)}h left`, color: "text-warning" };
  }
  return { label: `${remaining.toFixed(1)}h left`, color: "text-success" };
}

function buildEnhancedTickets(raw: SupportTicket[]): EnhancedTicket[] {
  return raw.map((t, i) => ({
    ...t,
    assignedTo: i % 3 === 0 ? "admin1" : i % 3 === 1 ? "" : "admin2",
    slaDeadline: new Date(new Date(t.createdAt).getTime() + (t.priority === "urgent" ? 1 : t.priority === "high" ? 4 : 12) * 3600000).toISOString(),
    messages: [
      { id: `${t.id}-m1`, sender: t.submittedBy, senderRole: "user" as const, message: "Initial ticket submission with details about the issue.", timestamp: t.createdAt },
      ...(t.status !== "open" ? [{ id: `${t.id}-m2`, sender: "Admin User", senderRole: "admin" as const, message: "Thank you for reaching out. We are looking into this and will update you shortly.", timestamp: t.lastUpdated }] : []),
    ],
  }));
}

export default function HelpDesk() {
  const [tickets, setTickets] = useState<EnhancedTicket[]>(buildEnhancedTickets(supportTickets));
  const [selectedTicket, setSelectedTicket] = useState<EnhancedTicket | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [replyText, setReplyText] = useState("");

  const filteredTickets = useMemo(() => {
    let result = tickets;
    if (filter === "urgent") result = result.filter((t) => t.priority === "urgent" && t.status === "open");
    else if (filter === "billing") result = result.filter((t) => t.category === "billing");
    else if (filter === "open") result = result.filter((t) => t.status === "open");
    else if (filter === "my_assigned") result = result.filter((t) => t.assignedTo === "admin1");

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((t) => t.subject.toLowerCase().includes(q) || t.id.toLowerCase().includes(q) || t.submittedBy.toLowerCase().includes(q));
    }
    return result;
  }, [tickets, filter, searchQuery]);

  const urgentCount = tickets.filter((t) => t.priority === "urgent" && t.status === "open").length;

  const handleStatusChange = (ticketId: string, newStatus: string) => {
    setTickets((prev) => prev.map((t) => t.id === ticketId ? { ...t, status: newStatus as any, lastUpdated: new Date().toISOString() } : t));
    if (selectedTicket?.id === ticketId) {
      setSelectedTicket((prev) => prev ? { ...prev, status: newStatus as any } : null);
    }
    toast({ title: "Status updated", description: `Ticket ${ticketId} → ${statusConfig[newStatus]?.label}` });
  };

  const handleAssign = (ticketId: string, adminId: string) => {
    const adminName = adminUsers.find((a) => a.id === adminId)?.name || "Unassigned";
    setTickets((prev) => prev.map((t) => t.id === ticketId ? { ...t, assignedTo: adminId, lastUpdated: new Date().toISOString() } : t));
    if (selectedTicket?.id === ticketId) {
      setSelectedTicket((prev) => prev ? { ...prev, assignedTo: adminId } : null);
    }
    toast({ title: "Ticket assigned", description: `${ticketId} assigned to ${adminName}` });
  };

  const handleReply = () => {
    if (!replyText.trim() || !selectedTicket) return;
    const newMsg: TicketMessage = {
      id: `${selectedTicket.id}-m${selectedTicket.messages.length + 1}`,
      sender: "Admin User",
      senderRole: "admin",
      message: replyText.trim(),
      timestamp: new Date().toISOString(),
    };
    const updated = { ...selectedTicket, messages: [...selectedTicket.messages, newMsg], lastUpdated: new Date().toISOString() };
    setSelectedTicket(updated);
    setTickets((prev) => prev.map((t) => t.id === updated.id ? updated : t));
    setReplyText("");
    toast({ title: "Reply sent" });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Help Desk</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage support tickets · <span className="font-medium text-destructive">{urgentCount} urgent & unassigned</span>
          </p>
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search tickets…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9" />
        </div>

        {/* Quick Filters */}
        <div className="flex gap-2 flex-wrap">
          {([
            { key: "all", label: "All Tickets" },
            { key: "urgent", label: "Urgent & Open", icon: AlertTriangle },
            { key: "my_assigned", label: "My Assigned" },
            { key: "billing", label: "Billing" },
            { key: "open", label: "Open" },
          ] as const).map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5",
                filter === f.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-accent border border-border"
              )}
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
            const sc = statusConfig[ticket.status] || statusConfig.open;
            const sla = getSLAStatus(ticket);
            const assignee = adminUsers.find((a) => a.id === ticket.assignedTo)?.name;
            return (
              <Card
                key={ticket.id}
                className="shadow-card border-border/50 hover:shadow-elevated transition-shadow cursor-pointer"
                onClick={() => { setSelectedTicket(ticket); setReplyText(""); }}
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
                      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                        <span>By: {ticket.submittedBy}</span>
                        {assignee && <span className="flex items-center gap-1"><User className="h-3 w-3" /> {assignee}</span>}
                        <span className={cn("flex items-center gap-1", sla.color)}><Clock className="h-3 w-3" /> SLA: {sla.label}</span>
                        {ticket.bookingId && <span>Booking: {ticket.bookingId}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <Select value={ticket.status} onValueChange={(v) => handleStatusChange(ticket.id, v)}>
                        <SelectTrigger className="h-8 w-[130px] text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {statusOptions.map((s) => (
                            <SelectItem key={s} value={s}>{statusConfig[s]?.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {filteredTickets.length === 0 && (
            <p className="text-center py-12 text-muted-foreground">No tickets match your filters.</p>
          )}
        </div>

        {/* Detail Dialog */}
        <Dialog open={!!selectedTicket} onOpenChange={() => setSelectedTicket(null)}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-heading">{selectedTicket?.subject}</DialogTitle>
              <DialogDescription>Ticket {selectedTicket?.id}</DialogDescription>
            </DialogHeader>
            {selectedTicket && (
              <div className="space-y-5 text-sm">
                {/* Info Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div><p className="text-muted-foreground">Submitted By</p><p className="font-medium">{selectedTicket.submittedBy}</p></div>
                  <div><p className="text-muted-foreground">Role</p><p className="font-medium">{selectedTicket.userRole === "b2c_family" ? "Patient Family" : "Agency Manager"}</p></div>
                  <div><p className="text-muted-foreground">Priority</p><Badge variant="outline" className={priorityConfig[selectedTicket.priority].className}>{priorityConfig[selectedTicket.priority].label}</Badge></div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <Select value={selectedTicket.status} onValueChange={(v) => handleStatusChange(selectedTicket.id, v)}>
                      <SelectTrigger className="h-8 w-full text-xs mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {statusOptions.map((s) => <SelectItem key={s} value={s}>{statusConfig[s]?.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Assigned To</p>
                    <Select value={selectedTicket.assignedTo || "unassigned"} onValueChange={(v) => handleAssign(selectedTicket.id, v === "unassigned" ? "" : v)}>
                      <SelectTrigger className="h-8 w-full text-xs mt-1"><SelectValue placeholder="Unassigned" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unassigned">Unassigned</SelectItem>
                        {adminUsers.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <p className="text-muted-foreground">SLA</p>
                    {(() => { const sla = getSLAStatus(selectedTicket); return <p className={cn("font-medium", sla.color)}>{sla.label}</p>; })()}
                  </div>
                  <div><p className="text-muted-foreground">Category</p><p className="font-medium">{categoryLabels[selectedTicket.category]}</p></div>
                  {selectedTicket.bookingId && <div><p className="text-muted-foreground">Linked Booking</p><p className="font-medium">{selectedTicket.bookingId}</p></div>}
                  {selectedTicket.agencyId && <div><p className="text-muted-foreground">Linked Agency</p><p className="font-medium">{selectedTicket.agencyId}</p></div>}
                  <div><p className="text-muted-foreground">Created</p><p className="font-medium">{new Date(selectedTicket.createdAt).toLocaleString("en-IN")}</p></div>
                </div>

                <Separator />

                {/* Communication Thread */}
                <div>
                  <p className="font-heading font-semibold text-foreground mb-3">Communication Thread</p>
                  <div className="space-y-3 max-h-[250px] overflow-y-auto p-3 rounded-lg bg-accent/30 border border-border/50">
                    {selectedTicket.messages.map((msg) => (
                      <div key={msg.id} className={cn("p-3 rounded-lg", msg.senderRole === "admin" ? "bg-primary/5 ml-4" : "bg-card mr-4")}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium text-foreground text-xs flex items-center gap-1.5">
                            {msg.sender}
                            {msg.senderRole === "admin" && <Badge variant="secondary" className="text-[9px] px-1.5 py-0">Admin</Badge>}
                          </p>
                          <p className="text-[10px] text-muted-foreground">{new Date(msg.timestamp).toLocaleString("en-IN")}</p>
                        </div>
                        <p className="text-muted-foreground">{msg.message}</p>
                      </div>
                    ))}
                  </div>

                  {/* Reply Input */}
                  <div className="flex gap-2 mt-3">
                    <Input
                      placeholder="Type a reply…"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleReply()}
                      className="flex-1"
                    />
                    <Button size="sm" onClick={handleReply} disabled={!replyText.trim()} className="gradient-primary border-0 text-primary-foreground">
                      <Send className="h-4 w-4" />
                    </Button>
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
