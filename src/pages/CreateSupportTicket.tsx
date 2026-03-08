import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Send, Upload, AlertCircle,
  TicketCheck, MessageSquare, Loader2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import UserHeader from "@/components/UserHeader";
import { useCreateSupportTicket, useSupportTickets, useBookings, useTicketMessages, useCreateTicketMessage } from "@/hooks/useSupabaseData";

const ticketStatusConfig: Record<string, { label: string; className: string }> = {
  open: { label: "Open", className: "bg-warning/10 text-warning border-warning/20" },
  in_progress: { label: "In Progress", className: "bg-info/10 text-info border-info/20" },
  resolved: { label: "Resolved", className: "bg-success/10 text-success border-success/20" },
  closed: { label: "Closed", className: "bg-muted text-muted-foreground border-border" },
};

const categories = [
  { value: "billing", label: "Billing & Payments" },
  { value: "service_quality", label: "Service Quality" },
  { value: "scheduling", label: "Scheduling & Availability" },
  { value: "technical", label: "Technical / App Issue" },
  { value: "general", label: "General Inquiry" },
];

const priorityOptions = [
  { value: "low", label: "Low — General question" },
  { value: "medium", label: "Medium — Issue affecting service" },
  { value: "high", label: "High — Urgent issue" },
  { value: "urgent", label: "Urgent — Critical / Safety concern" },
];

export default function CreateSupportTicket() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isFamily = user?.role === "b2c_family";
  const backPath = isFamily ? "/family" : "/agency";

  const createTicket = useCreateSupportTicket();
  const { data: existingTickets, isLoading: loadingTickets } = useSupportTickets();
  const { data: bookings } = useBookings();

  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [linkedBooking, setLinkedBooking] = useState("none");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [viewingTicketId, setViewingTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const { data: messages } = useTicketMessages(viewingTicketId || undefined);
  const createMessage = useCreateTicketMessage();
  const viewingTicket = existingTickets?.find(t => t.id === viewingTicketId);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!subject.trim()) errs.subject = "Subject is required";
    else if (subject.trim().length < 5) errs.subject = "Subject must be at least 5 characters";
    if (!category) errs.category = "Please select a category";
    if (!priority) errs.priority = "Please select a priority";
    if (!description.trim()) errs.description = "Please describe your issue";
    else if (description.trim().length < 20) errs.description = "Please provide more detail (at least 20 characters)";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    await createTicket.mutateAsync({
      subject: subject.trim(),
      description: description.trim(),
      category,
      priority,
      booking_id: linkedBooking !== "none" ? linkedBooking : undefined,
    });
    setSubject("");
    setCategory("");
    setPriority("");
    setLinkedBooking("none");
    setDescription("");
    setErrors({});
  };

  const handleReply = async () => {
    if (!replyText.trim() || !viewingTicketId) return;
    await createMessage.mutateAsync({ ticketId: viewingTicketId, message: replyText.trim() });
    setReplyText("");
  };

  return (
    <div className="min-h-screen bg-background">
      <UserHeader />
      <div className="max-w-3xl mx-auto p-4 md:p-8">
        <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground" onClick={() => navigate(backPath)}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Button>

        <div className="mb-6">
          <h1 className="text-2xl font-heading font-bold text-foreground flex items-center gap-2">
            <TicketCheck className="h-6 w-6 text-primary" /> Create Support Ticket
          </h1>
          <p className="text-sm text-muted-foreground">Describe your issue and our team will get back to you</p>
        </div>

        <div className="space-y-6">
          <Card className="shadow-card border-border/50">
            <CardContent className="p-5 md:p-6 space-y-5">
              <div>
                <label className="text-sm font-medium text-foreground">Subject *</label>
                <Input placeholder="Brief description of your issue" value={subject} onChange={e => { setSubject(e.target.value); if (errors.subject) setErrors(prev => ({ ...prev, subject: "" })); }} className={cn("mt-1.5", errors.subject && "border-destructive")} maxLength={200} />
                {errors.subject && <p className="text-xs text-destructive mt-1">{errors.subject}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground">Category *</label>
                  <Select value={category} onValueChange={v => { setCategory(v); if (errors.category) setErrors(prev => ({ ...prev, category: "" })); }}>
                    <SelectTrigger className={cn("mt-1.5", errors.category && "border-destructive")}><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>{categories.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                  </Select>
                  {errors.category && <p className="text-xs text-destructive mt-1">{errors.category}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Priority *</label>
                  <Select value={priority} onValueChange={v => { setPriority(v); if (errors.priority) setErrors(prev => ({ ...prev, priority: "" })); }}>
                    <SelectTrigger className={cn("mt-1.5", errors.priority && "border-destructive")}><SelectValue placeholder="Select priority" /></SelectTrigger>
                    <SelectContent>{priorityOptions.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}</SelectContent>
                  </Select>
                  {errors.priority && <p className="text-xs text-destructive mt-1">{errors.priority}</p>}
                </div>
              </div>

              {bookings && bookings.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-foreground">Link to Booking (optional)</label>
                  <Select value={linkedBooking} onValueChange={setLinkedBooking}>
                    <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select a booking" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No linked booking</SelectItem>
                      {bookings.map(b => <SelectItem key={b.id} value={b.id}>{b.id.slice(0, 8)} — {b.status}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-foreground">Description *</label>
                <textarea className={cn("mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-[120px] resize-none", errors.description ? "border-destructive" : "border-input")} placeholder="Please describe your issue in detail…" value={description} onChange={e => { setDescription(e.target.value); if (errors.description) setErrors(prev => ({ ...prev, description: "" })); }} maxLength={2000} />
                {errors.description && <p className="text-xs text-destructive mt-1">{errors.description}</p>}
                <p className="text-xs text-muted-foreground text-right mt-0.5">{description.length}/2000</p>
              </div>

              <Separator />

              <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
                <Button variant="outline" onClick={() => navigate(backPath)}>Cancel</Button>
                <Button className="gradient-primary border-0 text-primary-foreground" onClick={handleSubmit} disabled={createTicket.isPending}>
                  {createTicket.isPending ? "Submitting…" : <><Send className="h-4 w-4 mr-2" /> Submit Ticket</>}
                </Button>
              </div>
            </CardContent>
          </Card>

          {loadingTickets ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : existingTickets && existingTickets.length > 0 && (
            <Card className="shadow-card border-border/50">
              <CardHeader>
                <CardTitle className="text-base font-heading font-semibold flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-primary" /> Your Recent Tickets
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {existingTickets.map(ticket => {
                  const sc = ticketStatusConfig[ticket.status] || ticketStatusConfig.open;
                  return (
                    <div key={ticket.id} className="flex items-center justify-between p-3 rounded-lg bg-accent/30 border border-border/50 cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => { setViewingTicketId(ticket.id); setReplyText(""); }}>
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono text-muted-foreground">{ticket.id.slice(0, 8)}</span>
                          <Badge variant="outline" className={cn("text-[10px]", sc.className)}>{sc.label}</Badge>
                        </div>
                        <p className="text-sm font-medium text-foreground truncate">{ticket.subject}</p>
                        <p className="text-xs text-muted-foreground">{new Date(ticket.created_at).toLocaleDateString("en-IN")}</p>
                      </div>
                      <MessageSquare className="h-4 w-4 text-muted-foreground shrink-0" />
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          <Dialog open={!!viewingTicket} onOpenChange={() => setViewingTicketId(null)}>
            <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="font-heading">{viewingTicket?.subject}</DialogTitle>
                <DialogDescription>{viewingTicket?.id.slice(0, 8)} · {viewingTicket?.category}</DialogDescription>
              </DialogHeader>
              {viewingTicket && (
                <div className="space-y-4">
                  {viewingTicket.description && <p className="text-sm text-muted-foreground">{viewingTicket.description}</p>}
                  <Separator />
                  <div className="space-y-3 max-h-[250px] overflow-y-auto p-3 rounded-lg bg-accent/30 border border-border/50">
                    {messages?.length ? messages.map(msg => (
                      <div key={msg.id} className="p-3 rounded-lg bg-card">
                        <p className="text-[10px] text-muted-foreground">{new Date(msg.created_at).toLocaleString("en-IN")}</p>
                        <p className="text-sm text-foreground mt-1">{msg.message}</p>
                      </div>
                    )) : <p className="text-muted-foreground text-center py-4 text-sm">No messages yet.</p>}
                  </div>
                  <div className="flex gap-2">
                    <Input placeholder="Type a reply…" value={replyText} onChange={(e) => setReplyText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleReply()} className="flex-1" />
                    <Button size="sm" onClick={handleReply} disabled={!replyText.trim() || createMessage.isPending} className="gradient-primary border-0 text-primary-foreground"><Send className="h-4 w-4" /></Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
