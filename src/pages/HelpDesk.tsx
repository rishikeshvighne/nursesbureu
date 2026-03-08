import { useState, useMemo } from "react";
import { AlertTriangle, Clock, User, Send, Search, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import AdminLayout from "@/components/AdminLayout";
import { toast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useSupportTickets, useUpdateTicketStatus, useTicketMessages, useCreateTicketMessage } from "@/hooks/useSupabaseData";

const priorityConfig: Record<string, { label: string; className: string }> = {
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

const statusOptions = ["open", "in_progress", "on_hold", "resolved", "closed"];
type FilterType = "all" | "urgent" | "open";

export default function HelpDesk() {
  const { data: tickets, isLoading } = useSupportTickets();
  const updateStatus = useUpdateTicketStatus();
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [replyText, setReplyText] = useState("");

  const { data: messages } = useTicketMessages(selectedTicketId || undefined);
  const createMessage = useCreateTicketMessage();

  const selectedTicket = tickets?.find(t => t.id === selectedTicketId);

  const filteredTickets = useMemo(() => {
    let result = tickets || [];
    if (filter === "urgent") result = result.filter((t) => t.priority === "urgent" && t.status === "open");
    else if (filter === "open") result = result.filter((t) => t.status === "open");

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((t) => t.subject.toLowerCase().includes(q) || t.id.toLowerCase().includes(q));
    }
    return result;
  }, [tickets, filter, searchQuery]);

  const urgentCount = tickets?.filter((t) => t.priority === "urgent" && t.status === "open").length || 0;

  const handleStatusChange = (ticketId: string, newStatus: string) => {
    updateStatus.mutate({ id: ticketId, status: newStatus });
  };

  const handleReply = async () => {
    if (!replyText.trim() || !selectedTicketId) return;
    await createMessage.mutateAsync({ ticketId: selectedTicketId, message: replyText.trim() });
    setReplyText("");
    toast({ title: "Reply sent" });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Help Desk</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage support tickets · <span className="font-medium text-destructive">{urgentCount} urgent & open</span>
          </p>
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search tickets…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9" />
        </div>

        <div className="flex gap-2 flex-wrap">
          {([
            { key: "all" as FilterType, label: "All Tickets" },
            { key: "urgent" as FilterType, label: "Urgent & Open", icon: AlertTriangle },
            { key: "open" as FilterType, label: "Open" },
          ]).map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5",
                filter === f.key ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:bg-accent border border-border"
              )}
            >
              {f.key === "urgent" && <AlertTriangle className="h-3.5 w-3.5" />}
              {f.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTickets.map((ticket) => {
              const pc = priorityConfig[ticket.priority] || priorityConfig.medium;
              const sc = statusConfig[ticket.status] || statusConfig.open;
              return (
                <Card
                  key={ticket.id}
                  className="shadow-card border-border/50 hover:shadow-elevated transition-shadow cursor-pointer"
                  onClick={() => { setSelectedTicketId(ticket.id); setReplyText(""); }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-muted-foreground font-mono">{ticket.id.slice(0, 8)}</span>
                          <Badge variant="outline" className={pc.className}>{pc.label}</Badge>
                          <Badge variant="outline" className={sc.className}>{sc.label}</Badge>
                          <Badge variant="secondary" className="text-xs">{ticket.category}</Badge>
                        </div>
                        <h3 className="font-medium text-foreground">{ticket.subject}</h3>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                          <span>{new Date(ticket.created_at).toLocaleDateString("en-IN")}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <Select value={ticket.status} onValueChange={(v) => handleStatusChange(ticket.id, v)}>
                          <SelectTrigger className="h-8 w-[130px] text-xs"><SelectValue /></SelectTrigger>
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
        )}

        {/* Detail Dialog */}
        <Dialog open={!!selectedTicket} onOpenChange={() => setSelectedTicketId(null)}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-heading">{selectedTicket?.subject}</DialogTitle>
              <DialogDescription>Ticket {selectedTicket?.id.slice(0, 8)}</DialogDescription>
            </DialogHeader>
            {selectedTicket && (
              <div className="space-y-5 text-sm">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div><p className="text-muted-foreground">Priority</p><Badge variant="outline" className={priorityConfig[selectedTicket.priority]?.className}>{priorityConfig[selectedTicket.priority]?.label}</Badge></div>
                  <div><p className="text-muted-foreground">Category</p><p className="font-medium">{selectedTicket.category}</p></div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <Select value={selectedTicket.status} onValueChange={(v) => handleStatusChange(selectedTicket.id, v)}>
                      <SelectTrigger className="h-8 w-full text-xs mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {statusOptions.map((s) => <SelectItem key={s} value={s}>{statusConfig[s]?.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div><p className="text-muted-foreground">Created</p><p className="font-medium">{new Date(selectedTicket.created_at).toLocaleString("en-IN")}</p></div>
                  {selectedTicket.description && <div className="col-span-full"><p className="text-muted-foreground">Description</p><p className="font-medium">{selectedTicket.description}</p></div>}
                </div>

                <Separator />

                <div>
                  <p className="font-heading font-semibold text-foreground mb-3">Messages</p>
                  <div className="space-y-3 max-h-[250px] overflow-y-auto p-3 rounded-lg bg-accent/30 border border-border/50">
                    {messages?.length ? messages.map((msg) => (
                      <div key={msg.id} className="p-3 rounded-lg bg-card">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium text-foreground text-xs">{msg.sender_user_id.slice(0, 8)}</p>
                          <p className="text-[10px] text-muted-foreground">{new Date(msg.created_at).toLocaleString("en-IN")}</p>
                        </div>
                        <p className="text-muted-foreground">{msg.message}</p>
                      </div>
                    )) : (
                      <p className="text-muted-foreground text-center py-4">No messages yet.</p>
                    )}
                  </div>

                  <div className="flex gap-2 mt-3">
                    <Input placeholder="Type a reply…" value={replyText} onChange={(e) => setReplyText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleReply()} className="flex-1" />
                    <Button size="sm" onClick={handleReply} disabled={!replyText.trim() || createMessage.isPending} className="gradient-primary border-0 text-primary-foreground">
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
